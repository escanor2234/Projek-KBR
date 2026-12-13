"""API evaluasi cakupan dan kedalaman course O*NET.

Data pekerjaan dibaca dari ``src/data/index.json`` (dibangun ``build_index.py``
dari Fuseki). Inferensi task->kompetensi dan asesmen IM/LV dibaca langsung dari
Fuseki. Skor memakai rubrik WCR (port ``frontend`` A); kedalaman/gap memakai
SWRL R1-R6 (Pellet, dengan fallback deterministik).
"""

from __future__ import annotations

import json
import uuid
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Annotated

from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from rdflib import Graph, Namespace, RDF, RDFS

from .services import bridge as bridge_service
from .services import reasoning, recommend, resolve, scoring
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

KIND_ORDER = ["skill", "transferable", "knowledge", "ability", "activity"]
KIND_LABEL = {
    "skill": "Essential Skill",
    "transferable": "Transferable Skill",
    "knowledge": "Knowledge",
    "ability": "Ability",
    "activity": "Work Activity",
}


class ToolInput(BaseModel):
    ontology_tool_id: str | None = None
    name: str = ""


class TaskInput(BaseModel):
    text: str = ""
    ontology_task_id: str | None = None
    level: Annotated[float, Field(strict=True, ge=0, le=7, multiple_of=0.01)] = 4.0
    tools: list[ToolInput] = Field(default_factory=list)


class ModuleInput(BaseModel):
    name: str = ""
    tasks: list[TaskInput] = Field(default_factory=list)


class EvaluationRequest(BaseModel):
    occupation: str = DEFAULT_OCCUPATION
    module: ModuleInput = Field(default_factory=ModuleInput)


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
    counts: dict[str, int] = {}
    tool_requirements = []
    coverage_types = {"MeetsDepthRequirement", "DepthGap", "CriticalGap"}
    for subject, predicate, obj in inferred:
        if predicate == ONET.requiresHotTool:
            tool_requirements.append({
                "occupation": str(subject).rsplit("#", 1)[-1],
                "tool": str(ontology.value(obj, RDFS.label) or obj).rsplit("#", 1)[-1],
                "toolId": str(obj).rsplit("#", 1)[-1],
            })
            continue
        if predicate != RDF.type:
            continue

        type_name = str(obj).rsplit("#", 1)[-1]
        counts[type_name] = counts.get(type_name, 0) + 1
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
        if type_name not in coverage_types:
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
    tool_requirements.sort(key=lambda row: row["tool"].lower())

    return {
        "available": True,
        "course": course,
        "target": target,
        "rules": rules,
        "results": results,
        "counts": counts,
        "toolRequirements": tool_requirements,
    }


@asynccontextmanager
async def lifespan(app: FastAPI):
    if not INDEX.is_file():
        raise RuntimeError(
            "src/data/index.json belum ada. Jalankan: python src/build_index.py"
        )
    index = json.loads(INDEX.read_text(encoding="utf-8"))
    app.state.index = index
    app.state.sparql = SparqlClient()
    app.state.swrl = load_swrl_sample()
    app.state.evaluations = {}
    yield


app = FastAPI(title="Evaluasi Cakupan dan Kedalaman Course O*NET", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)
app.mount("/static", StaticFiles(directory=SRC / "web"), name="static")


@app.get("/", include_in_schema=False)
def index_page():
    return FileResponse(SRC / "web" / "index.html")


def _occupation(index: dict, code: str) -> dict:
    for item in index["occupations"]:
        if item["code"] == code:
            return item
    return {"code": code, "label": code, "description": ""}


@app.get("/api/occupations")
def list_occupations(request: Request):
    index = request.app.state.index
    return {"meta": index["meta"], "occupations": index["occupations"]}


@app.get("/api/occupations/{code}")
def occupation_detail(code: str, request: Request):
    index = request.app.state.index
    if code not in index["competencies"]:
        raise HTTPException(404, f"Pekerjaan tidak dikenal: {code}")
    return {
        "occupation": _occupation(index, code),
        "meta": index["meta"],
        "competencies": index["competencies"].get(code, []),
        "tasks": index["tasks"].get(code, []),
        "workstyles": index["workstyles"].get(code, []),
        "workcontexts": index["workcontexts"].get(code, []),
        "software": index["software"].get(code, []),
    }


@app.get("/api/competencies")
def list_competencies(
    request: Request,
    occupation: str = Query(DEFAULT_OCCUPATION),
):
    return occupation_detail(occupation, request)


@app.get("/api/search/tasks")
def search_tasks(
    request: Request,
    occupation: str = Query(DEFAULT_OCCUPATION),
    q: str = Query(""),
):
    index = request.app.state.index
    rows = index["tasks"].get(occupation, [])
    needle = q.strip().lower()
    if needle:
        rows = [row for row in rows if needle in (row.get("label") or "").lower()]
    return {"occupation": occupation, "results": rows[:50]}


@app.get("/api/search/tools")
def search_tools(
    request: Request,
    occupation: str = Query(DEFAULT_OCCUPATION),
    q: str = Query(""),
):
    index = request.app.state.index
    rows = index["software"].get(occupation, [])
    needle = q.strip().lower()
    if needle:
        rows = [row for row in rows if needle in (row.get("label") or "").lower()]
    return {"occupation": occupation, "results": rows[:50]}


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


def _by_kind(assessments: list[dict]) -> list[dict]:
    by_kind = []
    for kind in KIND_ORDER:
        rows = [a for a in assessments if a["kind"] == kind]
        total_im = sum(a["importance"] or 0 for a in rows)
        covered_im = sum((a["importance"] or 0) for a in rows if (a["coverage"] or 0) >= 0.5)
        by_kind.append({
            "key": kind,
            "label": KIND_LABEL[kind],
            "total": len(rows),
            "covered": sum(1 for a in rows if (a["coverage"] or 0) >= 0.5),
            "weighted_coverage_percent": round(100 * covered_im / total_im, 2) if total_im else 0.0,
        })
    return by_kind


def _support(occupation_code: str, index: dict, resolved_tasks: list[dict]) -> dict:
    mapped_tasks = {t["ontology_task_id"] for t in resolved_tasks if t.get("ontology_task_id")}
    tasks = index["tasks"].get(occupation_code, [])
    task_covered = sum(1 for row in tasks if row["id"] in mapped_tasks)

    used_tools = {
        tool.get("ontology_tool_id")
        for t in resolved_tasks
        for tool in t.get("tools", [])
        if tool.get("ontology_tool_id")
    }
    software = index["software"].get(occupation_code, [])
    tool_covered = sum(1 for row in software if row["id"] in used_tools)

    return {
        "task": {
            "key": "task",
            "label": "Task",
            "covered": task_covered,
            "total": len(tasks),
            "percent": round(100 * task_covered / len(tasks), 2) if tasks else 0.0,
        },
        "software": {
            "key": "software",
            "label": "Software",
            "covered": tool_covered,
            "total": len(software),
            "percent": round(100 * tool_covered / len(software), 2) if software else 0.0,
        },
    }


@app.post("/api/evaluate")
def evaluate(evaluation: EvaluationRequest, request: Request):
    index = request.app.state.index
    sparql = request.app.state.sparql
    occupation_code = evaluation.occupation

    if occupation_code not in index["competencies"]:
        raise HTTPException(404, f"Pekerjaan tidak dikenal: {occupation_code}")

    module = evaluation.module
    resolved = resolve.resolve_module(occupation_code, index, module.dict())
    resolved_tasks = resolved["tasks"]
    has_evidence = resolved["has_evidence"]

    try:
        raw_assessments, task_to_elements = bridge_service.fetch(sparql, occupation_code)
    except SparqlError as exc:
        raise HTTPException(503, f"Fuseki tidak dapat dihubungi: {exc}") from exc

    requirements, element_id_to_iri, importance_by_id = bridge_service.build_requirements(raw_assessments)
    inference = bridge_service.build_inference(
        requirements, task_to_elements, element_id_to_iri, resolved_tasks,
    )

    assessments = scoring.assess(requirements, importance_by_id, inference, has_evidence)
    metrics = scoring.compute_metrics(assessments, resolved_tasks, has_evidence)
    recommendations = recommend.recommend(occupation_code, index, assessments, resolved_tasks)

    eval_id = uuid.uuid4().hex[:12]
    occ = _occupation(index, occupation_code)
    swrl_result = reasoning.run(
        occupation_code,
        occ.get("label") or occupation_code,
        module.name,
        eval_id,
        requirements,
        resolved_tasks,
        assessments,
        index["tasks"].get(occupation_code, []),
        index["software"].get(occupation_code, []),
    )
    classes = swrl_result["classes"]
    mapped_task_ids = {
        t["ontology_task_id"] for t in resolved_tasks if t.get("ontology_task_id")
    }
    used_tool_ids = {
        tool.get("ontology_tool_id")
        for t in resolved_tasks
        for tool in t.get("tools", [])
        if tool.get("ontology_tool_id")
    }
    tasks_by_id = {t["id"]: t for t in index["tasks"].get(occupation_code, [])}
    software_by_id = {s["id"]: s for s in index["software"].get(occupation_code, [])}

    assessments_by_key: dict[str, dict] = {}
    for a in assessments:
        assessments_by_key[a["id"]] = a
    for req in requirements:
        if req.get("element_iri") and req["id"] in assessments_by_key:
            local = req["element_iri"].rstrip("#/").rsplit("/", 1)[-1].rsplit("#", 1)[-1]
            assessments_by_key[local] = assessments_by_key[req["id"]]

    def _comp_detail(key: str) -> dict | None:
        a = assessments_by_key.get(key)
        if not a:
            return None
        return {
            "id": a["id"],
            "label": a["label"],
            "kindLabel": a["kindLabel"],
            "importance": a.get("importance"),
            "curriculum_level": a.get("curriculum_level"),
            "required_level": a.get("required_level"),
        }

    meets_details = [d for k in classes.get("MeetsDepthRequirement", []) if (d := _comp_detail(k))]
    depth_gap_details = [d for k in classes.get("DepthGap", []) if (d := _comp_detail(k))]
    critical_gap_details = [d for k in classes.get("CriticalGap", []) if (d := _comp_detail(k))]
    addressed_critical_details = [
        {
            "id": a["id"],
            "label": a["label"],
            "kindLabel": a["kindLabel"],
            "importance": a.get("importance"),
            "curriculum_level": a.get("curriculum_level"),
            "required_level": a.get("required_level"),
        }
        for a in assessments
        if (a.get("coverage") or 0) >= 0.5 and (a.get("importance") or 0) >= 4.0
    ]

    critical_task_details = [
        {
            "id": tid,
            "label": (tasks_by_id.get(tid) or {}).get("label") or tid,
            "importance": (tasks_by_id.get(tid) or {}).get("importance"),
            "relevance": (tasks_by_id.get(tid) or {}).get("relevance"),
            "covered": tid in mapped_task_ids,
        }
        for tid in classes.get("CriticalTask", [])
    ]
    hot_tech_details = [
        {
            "id": sid,
            "label": (software_by_id.get(sid) or {}).get("label") or sid,
            "category": (software_by_id.get(sid) or {}).get("category") or "",
            "covered": sid in used_tool_ids,
        }
        for sid in classes.get("RequiredHotTechnology", [])
    ]

    swrl_counts = {
        "MeetsDepthRequirement": len(classes.get("MeetsDepthRequirement", [])),
        "DepthGap": len(classes.get("DepthGap", [])),
        "CriticalGap": len(classes.get("CriticalGap", [])),
        "AddressesCriticalCompetency": bool(classes.get("AddressesCriticalCompetency", False)),
        "CriticalTask": len(classes.get("CriticalTask", [])),
        "RequiredHotTechnology": len(classes.get("RequiredHotTechnology", [])),
    }

    result = {
        "evaluationId": eval_id,
        "occupation": occ,
        "module": {
            "name": module.name,
            "tasks": resolved_tasks,
        },
        "assessments": assessments,
        "metrics": metrics,
        "byKind": _by_kind(assessments),
        "support": _support(occupation_code, index, resolved_tasks),
        "swrl": {
            "engine": swrl_result["engine"],
            "graph": swrl_result["graph"],
            "counts": swrl_counts,
            "classes": classes,
            "details": {
                "MeetsDepthRequirement": meets_details,
                "DepthGap": depth_gap_details,
                "CriticalGap": critical_gap_details,
                "AddressesCriticalCompetency": addressed_critical_details,
                "CriticalTask": critical_task_details,
                "RequiredHotTechnology": hot_tech_details,
            },
        },
        "recommendations": recommendations,
        "provenance": {
            "generatedAt": datetime.now(timezone.utc).isoformat(),
            "mappingValidation": "UNVERIFIED",
            "onetRelease": index["meta"].get("onetRelease"),
            "scoring": "WCR (port frontend A: coverage.ts/weights.ts/metrics.ts)",
            "reasoning": f"SWRL R1-R6 via {swrl_result['engine']}",
        },
    }
    request.app.state.evaluations[eval_id] = result
    return result


@app.get("/api/evaluations/{evaluation_id}")
def get_evaluation(evaluation_id: str, request: Request):
    result = request.app.state.evaluations.get(evaluation_id)
    if result is None:
        raise HTTPException(404, f"Evaluasi tidak ditemukan: {evaluation_id}")
    return result


@app.get("/api/evaluations")
def list_evaluations(request: Request):
    return {"evaluations": list(request.app.state.evaluations.values())}
