"""API demo evaluasi cakupan dan kedalaman course O*NET.

Data kompetensi dibaca dari ``src/data/index.json`` yang dibangun oleh
``src/build_index.py``. Hasil SWRL contoh dibaca dari ``swrl/inferred.ttl``.
"""

from __future__ import annotations

import json
from contextlib import asynccontextmanager
from math import fsum
from pathlib import Path
from typing import Annotated, Literal

from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from rdflib import Graph, Namespace, RDF, RDFS

from .sparql_client import SparqlClient, SparqlError

SRC = Path(__file__).resolve().parent
ROOT = SRC.parent
INDEX = SRC / "data" / "index.json"
SAMPLE_ONTOLOGY = ROOT / "onet_elearning_ontology.ttl"
SWRL_RULES = ROOT / "swrl" / "onet_elearning_rules.ttl"
SWRL_INFERRED = ROOT / "swrl" / "inferred.ttl"

ONET = Namespace("http://example.org/onet-elearning#")
SWRL = Namespace("http://www.w3.org/2003/11/swrl#")
DEFAULT_OCCUPATION = "15-2051.00"
CRITICAL_IMPORTANCE = 4.0


class Evaluation(BaseModel):
    occupation: str = DEFAULT_OCCUPATION
    selected_ids: list[str] = Field(default_factory=list)
    curriculum_levels: dict[
        str, Annotated[float, Field(strict=True, ge=0, le=7, multiple_of=0.01)]
    ] = Field(default_factory=dict)
    covered_ids: list[str] = Field(default_factory=list)
    review_complete: Literal[True]


def load_swrl_sample() -> dict:
    """Baca hasil inferensi SWRL dan labelnya dari ontologi contoh."""
    if not SWRL_INFERRED.is_file():
        return {"available": False, "reason": "Jalankan python swrl/run_swrl.py lebih dulu."}

    ontology = Graph().parse(SAMPLE_ONTOLOGY, format="turtle")
    rules_graph = Graph().parse(SWRL_RULES, format="turtle")
    inferred = Graph().parse(SWRL_INFERRED, format="turtle")

    rules = []
    for rule in rules_graph.subjects(RDF.type, SWRL.Imp):
        rules.append({
            "id": str(rule).rsplit("#", 1)[-1],
            "label": str(rules_graph.value(rule, RDFS.label) or ""),
            "comment": str(rules_graph.value(rule, RDFS.comment) or ""),
        })
    rules.sort(key=lambda row: row["label"])

    results = []
    course = None
    target = None
    for subject, _, inferred_type in inferred:
        type_name = str(inferred_type).rsplit("#", 1)[-1]
        if type_name == "AddressesCriticalCompetency":
            course = {
                "individual": str(subject).rsplit("#", 1)[-1],
                "label": str(ontology.value(subject, RDFS.label) or ""),
                "type": type_name,
            }
            target_node = ontology.value(subject, ONET.targetsOccupation)
            if target_node is not None:
                target = {
                    "code": str(ontology.value(target_node, ONET.hasOccupationCode) or ""),
                    "label": str(ontology.value(target_node, RDFS.label) or ""),
                }
            continue

        element = ontology.value(subject, ONET.coverageFor)
        coverage_course = ontology.value(subject, ONET.coverageOfCourse)
        status = ontology.value(subject, ONET.coverageStatus)
        results.append({
            "individual": str(subject).rsplit("#", 1)[-1],
            "label": str(ontology.value(element, RDFS.label) or ""),
            "course": str(ontology.value(coverage_course, RDFS.label) or ""),
            "level": float(ontology.value(subject, ONET.coverageLevel) or 0),
            "status": str(status).rsplit("#", 1)[-1] if status else "",
            "type": type_name,
        })
    results.sort(key=lambda row: row["label"])

    return {
        "available": True,
        "course": course,
        "target": target,
        "rules": rules,
        "results": results,
    }


@asynccontextmanager
async def lifespan(app: FastAPI):
    if not INDEX.is_file():
        raise RuntimeError(
            "src/data/index.json belum ada. Jalankan: python src/build_index.py"
        )
    index = json.loads(INDEX.read_text(encoding="utf-8"))
    app.state.index = index
    app.state.competencies = {
        code: {row["id"]: row for row in rows}
        for code, rows in index["competencies"].items()
    }
    app.state.sparql = SparqlClient()
    app.state.swrl = load_swrl_sample()
    yield


app = FastAPI(title="Evaluasi Cakupan dan Kedalaman Course O*NET", lifespan=lifespan)
app.mount("/static", StaticFiles(directory=SRC / "web"), name="static")


@app.get("/", include_in_schema=False)
def index_page():
    return FileResponse(SRC / "web" / "index.html")


@app.get("/api/occupations")
def list_occupations(request: Request):
    index = request.app.state.index
    return {"meta": index["meta"], "occupations": index["occupations"]}


@app.get("/api/competencies")
def list_competencies(
    request: Request,
    occupation: str = Query(DEFAULT_OCCUPATION),
):
    index = request.app.state.index
    rows = index["competencies"].get(occupation)
    if rows is None:
        raise HTTPException(404, f"Pekerjaan tidak dikenal: {occupation}")
    return {
        "occupation": next(
            (item for item in index["occupations"] if item["code"] == occupation),
            {"code": occupation, "label": occupation, "description": ""},
        ),
        "meta": index["meta"],
        "competencies": rows,
        "tasks": index["tasks"].get(occupation, []),
        "workstyles": index["workstyles"].get(occupation, []),
        "workcontexts": index["workcontexts"].get(occupation, []),
        "software": index["software"].get(occupation, []),
    }


@app.get("/api/swrl")
def swrl_sample(request: Request):
    return request.app.state.swrl


@app.get("/api/sparql/status")
def sparql_status(request: Request):
    return request.app.state.sparql.status()


@app.get("/api/sparql/queries")
def sparql_queries(request: Request):
    return {"queries": request.app.state.sparql.catalog()}


@app.get("/api/sparql/run")
def sparql_run(
    request: Request,
    name: str,
    occupation: str | None = None,
):
    try:
        return request.app.state.sparql.table(name, occupation)
    except SparqlError as exc:
        raise HTTPException(503, str(exc)) from exc


def classify_depth(level: float, required: float | None) -> tuple[str, float | None, bool | None]:
    if required is None:
        return "NoLevelTarget", None, None
    shortfall = max(0.0, round(required - level, 2))
    if shortfall == 0:
        return "MeetsDepthRequirement", 0.0, True
    return "DepthGap", shortfall, False


@app.post("/api/evaluate")
def evaluate(evaluation: Evaluation, request: Request):
    index = request.app.state.index
    rows = index["competencies"].get(evaluation.occupation)
    if rows is None:
        raise HTTPException(404, f"Pekerjaan tidak dikenal: {evaluation.occupation}")

    competencies = request.app.state.competencies[evaluation.occupation]
    selected = set(evaluation.selected_ids)
    unknown_ids = selected - competencies.keys()
    if unknown_ids:
        raise HTTPException(422, f"ID kompetensi tidak dikenal: {', '.join(sorted(unknown_ids))}")

    levels = evaluation.curriculum_levels
    if selected != levels.keys():
        raise HTTPException(422, "Isi level untuk setiap kompetensi yang dicentang saja.")

    total_importance = fsum(row["importance"] for row in rows)
    selected_importance = fsum(competencies[key]["importance"] for key in selected)
    if total_importance <= 0:
        raise HTTPException(500, "Total Importance pekerjaan tidak valid.")

    gaps = sorted(
        (row for row in rows if row["id"] not in selected),
        key=lambda row: (-row["importance"], row["kindLabel"], row["label"]),
    )
    critical_gaps = [row for row in gaps if row["importance"] >= CRITICAL_IMPORTANCE]
    depth_results = []
    for key in selected:
        row = competencies[key]
        level = round(levels[key], 2)
        status, shortfall, meets = classify_depth(level, row["required_level"])
        depth_results.append({
            "id": key,
            "label": row["label"],
            "kind": row["kind"],
            "kindLabel": row["kindLabel"],
            "importance": row["importance"],
            "curriculum_level": level,
            "required_level": row["required_level"],
            "shortfall": shortfall,
            "meets_target": meets,
            "status": status,
        })
    depth_results.sort(
        key=lambda row: (
            row["shortfall"] is None,
            -(row["shortfall"] or 0),
            -row["importance"],
            row["label"],
        )
    )

    by_kind = []
    for kind in index["meta"]["kinds"]:
        kind_rows = [row for row in rows if row["kind"] == kind["key"]]
        kind_total = fsum(row["importance"] for row in kind_rows)
        kind_selected = fsum(
            row["importance"] for row in kind_rows if row["id"] in selected
        )
        by_kind.append({
            "key": kind["key"],
            "label": kind["label"],
            "total": len(kind_rows),
            "selected": sum(1 for row in kind_rows if row["id"] in selected),
            "weighted_coverage_percent": round(100 * kind_selected / kind_total, 2)
            if kind_total
            else 0.0,
        })

    swrl_counts = {
        "MeetsDepthRequirement": sum(
            1 for row in depth_results if row["status"] == "MeetsDepthRequirement"
        ),
        "DepthGap": sum(1 for row in depth_results if row["status"] == "DepthGap"),
        "CriticalGap": len(critical_gaps),
    }

    support_sets = [
        ("task", "Task", index["tasks"].get(evaluation.occupation, [])),
        ("workstyle", "Work Style", index["workstyles"].get(evaluation.occupation, [])),
        ("workcontext", "Work Context", index["workcontexts"].get(evaluation.occupation, [])),
        ("software", "Software", index["software"].get(evaluation.occupation, [])),
    ]
    support_ids = {
        row["id"]: (key, label)
        for key, label, rows in support_sets
        for row in rows
    }
    covered = set(evaluation.covered_ids)
    unknown_support = covered - support_ids.keys()
    if unknown_support:
        raise HTTPException(
            422,
            f"ID elemen pendukung tidak dikenal: {', '.join(sorted(unknown_support))}",
        )
    support = [
        {
            "key": key,
            "label": label,
            "covered": sum(1 for row in rows if row["id"] in covered),
            "total": len(rows),
            "percent": round(100 * sum(1 for row in rows if row["id"] in covered) / len(rows), 2)
            if rows
            else 0.0,
        }
        for key, label, rows in support_sets
    ]

    return {
        "occupation": next(
            (item for item in index["occupations"] if item["code"] == evaluation.occupation),
            {"code": evaluation.occupation, "label": evaluation.occupation},
        ),
        "weighted_coverage_percent": round(100 * selected_importance / total_importance, 2),
        "unweighted_coverage_percent": round(100 * len(selected) / len(rows), 2),
        "selected_count": len(selected),
        "total_count": len(rows),
        "selected_importance": round(selected_importance, 2),
        "total_importance": round(total_importance, 2),
        "gaps": gaps,
        "critical_gaps": critical_gaps,
        "depth_results": depth_results,
        "by_kind": by_kind,
        "support": support,
        "swrl": swrl_counts,
    }
