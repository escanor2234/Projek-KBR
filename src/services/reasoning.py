"""Pembentukan fragmen ABox evaluasi dan penalaran SWRL R1-R6.

Alur:
  1. bangun fragmen ABox (pekerjaan + asesmen IM/LV/RT + task + software
     usage + course + learning task + coverage) memakai kosakata ontologi
     yang sudah ada,
  2. coba jalankan Pellet (owlready2) atas fragmen + aturan SWRL,
  3. bila Pellet tidak tersedia/gagal, replikasi deterministik R1-R6.
"""

from __future__ import annotations

import os
import tempfile
from pathlib import Path
from typing import Any

from rdflib import Graph, Literal, Namespace, RDF, RDFS, URIRef

from .textutil import local_name

ROOT = Path(__file__).resolve().parent.parent.parent
TBOX = ROOT / "onet_elearning_tbox.ttl"
RULES = ROOT / "swrl" / "onet_elearning_rules.ttl"
OUTPUT_DIR = ROOT / "output" / "evaluations"

ONET = Namespace("http://example.org/onet-elearning#")
XSD = Namespace("http://www.w3.org/2001/XMLSchema#")
OWL = Namespace("http://www.w3.org/2002/07/owl#")

INFERRED_CLASSES = (
    "MeetsDepthRequirement",
    "DepthGap",
    "CriticalGap",
    "AddressesCriticalCompetency",
    "CriticalTask",
    "RequiredHotTechnology",
)

CLASS_BY_KIND = {
    "skill": ONET.EssentialSkill,
    "transferable": ONET.TransferableSkill,
    "knowledge": ONET.Knowledge,
    "ability": ONET.Ability,
    "activity": ONET.WorkActivity,
}

CRITICAL_IMPORTANCE = 4.0
CRITICAL_RELEVANCE = 60.0


def build_graph(
    occupation_code: str,
    occupation_label: str,
    module_name: str,
    eval_id: str,
    requirements: list[dict[str, Any]],
    resolved_tasks: list[dict[str, Any]],
    assessments: list[dict[str, Any]],
    occupation_tasks: list[dict[str, Any]] | None = None,
    software: list[dict[str, Any]] | None = None,
) -> Graph:
    graph = Graph()
    graph.bind("", ONET)
    graph.parse(TBOX, format="turtle")

    for status in ("status-confirmed", "status-notFound", "status-unknown"):
        graph.add((ONET[status], RDF.type, ONET.CoverageStatus))

    occ = ONET[f"occ-{occupation_code}"]
    graph.add((occ, RDF.type, ONET.Occupation))
    graph.add((occ, ONET.hasOccupationCode, Literal(occupation_code)))
    graph.add((occ, RDFS.label, Literal(occupation_label)))

    # Task pekerjaan + asesmen IM/RT: premis R5 CriticalTask.
    for task in occupation_tasks or []:
        task_id = task.get("id")
        if not task_id:
            continue
        task_iri = ONET[task_id]
        graph.add((task_iri, RDF.type, ONET.Task))
        graph.add((task_iri, RDFS.label, Literal(task.get("label") or "")))
        # TBox mewajibkan tepat satu TaskType; indeks aplikasi tidak menyimpan
        # tipe task, jadi fragmen memakai tipe Core seperti ABox contoh.
        graph.add((task_iri, ONET.hasTaskType, ONET["tasktype-Core"]))
        graph.add((occ, ONET.hasTask, task_iri))
        if task.get("importance") is not None:
            im_iri = ONET[f"rat-{occupation_code}-{task_id}-IM"]
            graph.add((im_iri, RDF.type, ONET.OccupationalAssessment))
            graph.add((im_iri, ONET.assessesElement, task_iri))
            graph.add((im_iri, ONET.usesScale, ONET["scale-IM"]))
            graph.add((im_iri, ONET.hasValue, Literal(task["importance"], datatype=XSD.float)))
            graph.add((occ, ONET.hasOccupationalAssessment, im_iri))
        if task.get("relevance") is not None:
            rt_iri = ONET[f"rat-{occupation_code}-{task_id}-RT"]
            graph.add((rt_iri, RDF.type, ONET.OccupationalAssessment))
            graph.add((rt_iri, ONET.assessesElement, task_iri))
            graph.add((rt_iri, ONET.usesScale, ONET["scale-RT"]))
            graph.add((rt_iri, ONET.hasValue, Literal(task["relevance"], datatype=XSD.float)))
            graph.add((occ, ONET.hasOccupationalAssessment, rt_iri))

    # Software usage + flag in-demand/hot: premis R6 RequiredHotTechnology.
    for index, tool in enumerate(software or []):
        tool_id = tool.get("id")
        if not tool_id:
            continue
        tool_iri = ONET[tool_id]
        usage = ONET[f"usage-{eval_id}-{index}"]
        graph.add((tool_iri, RDF.type, ONET.SoftwareTool))
        graph.add((tool_iri, RDFS.label, Literal(tool.get("label") or "")))
        graph.add((tool_iri, ONET.isHotTechnology,
                   Literal(bool(tool.get("hot")), datatype=XSD.boolean)))
        graph.add((usage, RDF.type, ONET.SoftwareUsage))
        graph.add((usage, ONET.usageOfTool, tool_iri))
        graph.add((usage, ONET.inDemand,
                   Literal(bool(tool.get("inDemand")), datatype=XSD.boolean)))
        graph.add((occ, ONET.hasSoftwareUsage, usage))

    for req in requirements:
        element = URIRef(req["element_iri"])
        graph.add((element, RDF.type, CLASS_BY_KIND.get(req["kind"], ONET.Skill)))
        graph.add((element, ONET.hasElementID, Literal(req["id"])))
        graph.add((element, RDFS.label, Literal(req["label"])))
        if req.get("importance") is not None:
            im_iri = ONET[f"rat-{occupation_code}-{req['id']}-IM"]
            graph.add((im_iri, RDF.type, ONET.OccupationalAssessment))
            graph.add((im_iri, ONET.assessesElement, element))
            graph.add((im_iri, ONET.usesScale, ONET["scale-IM"]))
            graph.add((im_iri, ONET.hasValue, Literal(req["importance"], datatype=XSD.float)))
            graph.add((occ, ONET.hasOccupationalAssessment, im_iri))
        if req.get("level") is not None:
            lv_iri = ONET[f"rat-{occupation_code}-{req['id']}-LV"]
            graph.add((lv_iri, RDF.type, ONET.OccupationalAssessment))
            graph.add((lv_iri, ONET.assessesElement, element))
            graph.add((lv_iri, ONET.usesScale, ONET["scale-LV"]))
            graph.add((lv_iri, ONET.hasValue, Literal(req["level"], datatype=XSD.float)))
            graph.add((occ, ONET.hasOccupationalAssessment, lv_iri))

    course = ONET[f"course-{eval_id}"]
    graph.add((course, RDF.type, ONET.ELearningCourse))
    graph.add((course, RDFS.label, Literal(module_name or "Module")))
    graph.add((course, ONET.targetsOccupation, occ))

    for index, task in enumerate(resolved_tasks):
        if not task.get("task_iri"):
            continue
        lt = ONET[f"lt-{eval_id}-{index}"]
        graph.add((lt, RDF.type, ONET.LearningTask))
        graph.add((lt, RDFS.label, Literal(task.get("label") or task.get("text") or "")))
        graph.add((course, ONET.hasLearningTask, lt))
        for tool in task.get("tools", []):
            if tool.get("tool_iri"):
                tool_iri = URIRef(tool["tool_iri"])
                graph.add((tool_iri, RDF.type, ONET.SoftwareTool))
                graph.add((lt, ONET.usesToolInTask, tool_iri))
                graph.add((course, ONET.usesSoftwareTool, tool_iri))

    by_id = {a["id"]: a for a in assessments}
    for req in requirements:
        assessment = by_id.get(req["id"])
        if assessment is None or assessment.get("coverage") is None:
            continue
        cov = ONET[f"cov-{eval_id}-{req['id']}"]
        graph.add((cov, RDF.type, ONET.CompetencyCoverage))
        graph.add((cov, ONET.coverageOfCourse, course))
        graph.add((cov, ONET.coverageFor, URIRef(req["element_iri"])))
        if (assessment["coverage"] or 0) >= 0.5:
            graph.add((cov, ONET.coverageStatus, ONET["status-confirmed"]))
            level = assessment.get("curriculum_level")
            graph.add((cov, ONET.coverageLevel, Literal(float(level) if level is not None else 0.0, datatype=XSD.float)))
        else:
            graph.add((cov, ONET.coverageStatus, ONET["status-notFound"]))
            graph.add((cov, ONET.coverageLevel, Literal(0.0, datatype=XSD.float)))
        graph.add((course, ONET.hasCoverage, cov))

    return graph


def classify_deterministic(
    assessments: list[dict[str, Any]],
    occupation_tasks: list[dict[str, Any]] | None = None,
    software: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    meets: list[str] = []
    gaps: list[str] = []
    critical: list[str] = []
    addresses = False
    for a in assessments:
        if a.get("coverage") is None:
            continue
        importance = a.get("importance") or 0
        coverage = a.get("coverage") or 0
        level = a.get("curriculum_level")
        required = a.get("required_level")
        if coverage >= 0.5:
            if importance >= CRITICAL_IMPORTANCE:
                addresses = True
            if required is not None and level is not None:
                if level >= required:
                    meets.append(a["id"])
                else:
                    gaps.append(a["id"])
        elif importance >= CRITICAL_IMPORTANCE:
            critical.append(a["id"])

    critical_tasks = sorted(
        task["id"]
        for task in occupation_tasks or []
        if task.get("id")
        and (task.get("importance") or 0) >= CRITICAL_IMPORTANCE
        and (task.get("relevance") or 0) >= CRITICAL_RELEVANCE
    )
    hot_tools = sorted(
        tool["id"]
        for tool in software or []
        if tool.get("id") and tool.get("hot") and tool.get("inDemand")
    )

    return {
        "MeetsDepthRequirement": sorted(meets),
        "DepthGap": sorted(gaps),
        "CriticalGap": sorted(critical),
        "AddressesCriticalCompetency": addresses,
        "CriticalTask": critical_tasks,
        "RequiredHotTechnology": hot_tools,
    }


def classify_pellet(graph: Graph) -> dict[str, Any] | None:
    try:
        import owlready2.reasoning as _reasoning  # type: ignore
        from owlready2 import get_ontology, sync_reasoner_pellet  # type: ignore
    except Exception:
        return None

    compat = ROOT / "swrl" / "lib" / "jena-arq-2.10.0.jar"
    if compat.is_file():
        _reasoning._PELLET_CLASSPATH = os.pathsep.join(
            (str(compat), _reasoning._PELLET_CLASSPATH)
        )

    rules = Graph()
    rules.parse(RULES, format="turtle")
    for ontology in list(rules.subjects(RDF.type, URIRef(str(OWL.Ontology)))):
        rules.remove((ontology, None, None))
    merged = Graph()
    for triple in graph:
        merged.add(triple)
    for triple in rules:
        merged.add(triple)

    handle = tempfile.NamedTemporaryFile(suffix=".nt", delete=False)
    temporary = Path(handle.name)
    handle.close()
    try:
        merged.serialize(destination=str(temporary), format="nt", encoding="utf-8")
        onto = get_ontology(str(temporary)).load()
        with onto:
            sync_reasoner_pellet(
                infer_property_values=False,
                infer_data_property_values=True,
                debug=0,
            )
        result: dict[str, Any] = {}
        classes_by_name = {cls.name: cls for cls in onto.classes()}
        for name in INFERRED_CLASSES:
            cls = classes_by_name.get(name)
            if cls is None:
                continue
            result[name] = sorted(
                local_name(individual.iri)
                for individual in cls.instances()
                if individual.iri
            )
        return result
    except Exception:
        return None
    finally:
        temporary.unlink(missing_ok=True)


def run(
    occupation_code: str,
    occupation_label: str,
    module_name: str,
    eval_id: str,
    requirements: list[dict[str, Any]],
    resolved_tasks: list[dict[str, Any]],
    assessments: list[dict[str, Any]],
    occupation_tasks: list[dict[str, Any]] | None = None,
    software: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    graph = build_graph(
        occupation_code, occupation_label, module_name, eval_id,
        requirements, resolved_tasks, assessments,
        occupation_tasks, software,
    )

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    destination = OUTPUT_DIR / f"{eval_id}.ttl"
    graph.serialize(destination=destination, format="turtle")

    pelleted = classify_pellet(graph)
    if pelleted is not None:
        # R1–R4 berasal dari Pellet; R5/R6 (task & tools) dihitung di pipeline
        # karena tidak didefinisikan sebagai kelas SWRL di TBox.
        deterministic = classify_deterministic(assessments, occupation_tasks, software)
        return {
            "engine": "pellet",
            "graph": str(destination),
            "classes": {**deterministic, **pelleted},
        }
    return {
        "engine": "fallback",
        "graph": str(destination),
        "classes": classify_deterministic(assessments, occupation_tasks, software),
    }
