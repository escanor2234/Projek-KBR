from contextlib import asynccontextmanager
from csv import DictReader
from math import fsum
from pathlib import Path
from typing import Annotated, Literal

from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from rdflib import Graph, Namespace, RDF, RDFS


SRC = Path(__file__).resolve().parent
ONTOLOGY = SRC.parent / "onet_elearning_ontology.ttl"
ANCHORS = SRC.parent / "data" / "database ONET" / "level_scale_anchors.csv"
ONET = Namespace("http://example.org/onet-elearning#")
OCCUPATION = ONET["occ-15-2051.00"]


class LevelAnchor(BaseModel):
    level: int
    description: str


class Competency(BaseModel):
    id: str
    label: str
    importance: float
    required_level: float
    level_anchors: list[LevelAnchor]


class Evaluation(BaseModel):
    selected_ids: set[str]
    curriculum_levels: dict[str, Annotated[float, Field(strict=True, ge=0, le=7, multiple_of=0.01)]]
    review_complete: Literal[True]


@asynccontextmanager
async def lifespan(app: FastAPI):
    graph = Graph().parse(ONTOLOGY, format="turtle")
    anchors = {}
    with ANCHORS.open(encoding="utf-8-sig", newline="") as source:
        for row in DictReader(source):
            if row["Scale ID"] == "LV":
                anchors.setdefault(row["Element ID"], []).append(LevelAnchor(
                    level=int(row["Anchor Value"]), description=row["Anchor Description"],
                ))

    ratings = {"IM": {}, "LV": {}}
    for assessment in graph.objects(OCCUPATION, ONET.hasOccupationalAssessment):
        scale = graph.value(assessment, ONET.usesScale)
        if scale not in (ONET["scale-IM"], ONET["scale-LV"]):
            continue
        element = graph.value(assessment, ONET.assessesElement, any=False)
        if (element, RDF.type, ONET.EssentialSkill) not in graph:
            continue
        scale_id = "IM" if scale == ONET["scale-IM"] else "LV"
        if element in ratings[scale_id]:
            raise ValueError(f"Duplicate {scale_id} rating for {element}")
        ratings[scale_id][element] = float(graph.value(assessment, ONET.hasValue, any=False))

    competencies = {}
    for element, importance in ratings["IM"].items():
        element_id = str(graph.value(element, ONET.hasElementID, any=False))
        if element_id in competencies:
            raise ValueError(f"Duplicate Importance rating for {element_id}")
        required_level = ratings["LV"].get(element)
        if required_level is None or not 0 <= required_level <= 7:
            raise ValueError(f"No usable Level rating for {element_id}")
        competencies[element_id] = Competency(
            id=element_id,
            label=str(graph.value(element, RDFS.label, any=False)),
            importance=importance,
            required_level=required_level,
            level_anchors=sorted(anchors.get(element_id, []), key=lambda anchor: anchor.level),
        )

    total = fsum(item.importance for item in competencies.values())
    if not total > 0:
        raise ValueError("No usable Importance ratings for the demo occupation")
    app.state.total_importance = total
    app.state.competencies = dict(sorted(competencies.items()))
    app.state.occupation = {
        "code": str(graph.value(OCCUPATION, ONET.hasOccupationCode)),
        "label": str(graph.value(OCCUPATION, RDFS.label)),
    }
    del graph
    yield


app = FastAPI(title="Demo Cakupan dan Kedalaman O*NET", lifespan=lifespan)
app.mount("/static", StaticFiles(directory=SRC / "web"), name="static")


@app.get("/", include_in_schema=False)
def index():
    return FileResponse(SRC / "web" / "index.html")


@app.get("/api/competencies")
def list_competencies(request: Request):
    return {
        "occupation": request.app.state.occupation,
        "competencies": list(request.app.state.competencies.values()),
    }


@app.post("/api/evaluate")
def evaluate(evaluation: Evaluation, request: Request):
    competencies = request.app.state.competencies
    selected = evaluation.selected_ids
    levels = evaluation.curriculum_levels
    unknown_ids = (selected | levels.keys()) - competencies.keys()
    if unknown_ids:
        raise HTTPException(422, f"ID kompetensi tidak dikenal: {', '.join(sorted(unknown_ids))}")

    if selected != levels.keys():
        raise HTTPException(422, "Isi level untuk setiap kompetensi yang dicentang saja.")

    selected_importance = fsum(competencies[key].importance for key in selected)
    total_importance = request.app.state.total_importance
    gaps = sorted(
        (item for key, item in competencies.items() if key not in selected),
        key=lambda item: (-item.importance, item.id),
    )
    depth_results = []
    for key in sorted(selected):
        item = competencies[key]
        curriculum_level = round(levels[key], 2)
        shortfall = max(0.0, round(item.required_level - curriculum_level, 2))
        depth_results.append({
            "id": key,
            "label": item.label,
            "curriculum_level": curriculum_level,
            "required_level": item.required_level,
            "shortfall": shortfall,
            "meets_target": shortfall == 0,
        })
    return {
        "weighted_coverage_percent": round(100 * selected_importance / total_importance, 2),
        "unweighted_coverage_percent": round(100 * len(selected) / len(competencies), 2),
        "selected_count": len(selected),
        "total_count": len(competencies),
        "selected_importance": round(selected_importance, 2),
        "total_importance": round(total_importance, 2),
        "gaps": gaps,
        "depth_results": depth_results,
    }
