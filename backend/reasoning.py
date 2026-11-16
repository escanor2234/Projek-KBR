from __future__ import annotations

import hashlib
import re
import subprocess
import tempfile
from pathlib import Path

from rdflib import Graph, Literal, Namespace, RDF, RDFS, URIRef, XSD

from .config import ABOX, POLICY, TBOX, EVIDENCE_LEVEL
from .mapping import catalog_for_role
from . import fuseki

ONT = Namespace("https://example.org/ontology/curriculum-onet#")
KB = Namespace("https://example.org/kb/onet/")
EX = Namespace("https://example.org/kb/analysis/")

STATUS_CI = {
    "NotCovered": 0.0,
    "Introductory": 0.25,
    "Partial": 0.5,
    "Substantial": 0.75,
    "FullyCovered": 1.0,
    "InsufficientEvidence": None,
}
PRIORITY = [
    "AssessmentInsufficientEvidence",
    "AssessmentNotCovered",
    "AssessmentFullyCovered",
    "AssessmentSubstantial",
    "AssessmentPartial",
    "AssessmentIntroductory",
]
STATUS_OF = {
    "AssessmentNotCovered": "NotCovered",
    "AssessmentIntroductory": "Introductory",
    "AssessmentPartial": "Partial",
    "AssessmentSubstantial": "Substantial",
    "AssessmentFullyCovered": "FullyCovered",
    "AssessmentInsufficientEvidence": "InsufficientEvidence",
}


def _pid(value: str) -> str:
    return hashlib.md5(value.encode()).hexdigest()[:10]


def _pellet_cp() -> str:
    import owlready2

    folder = Path(owlready2.__file__).parent / "pellet"
    return ";".join(str(p) for p in folder.glob("*.jar"))


def run_pellet(graph: Graph) -> tuple[dict, str]:
    import uuid

    tmp = Path(tempfile.gettempdir()) / f"kbr-{uuid.uuid4().hex[:8]}.owl"
    graph.serialize(destination=tmp, format="xml")
    cmd = ["java", "-cp", _pellet_cp(), "pellet.Pellet", "realize", "file:///" + str(tmp).replace("\\", "/")]
    res = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=600)
    raw = (res.stdout or "") + "\n" + (res.stderr or "")
    if "Ontology is inconsistent" in raw:
        raise RuntimeError("Ontology tidak konsisten: " + raw[-500:])
    flat = re.sub(r"\s+", " ", raw)
    found: dict[str, set[str]] = {}
    for m in re.finditer(r"#([A-Za-z]+)\s+-\s+\(([^)]*)\)", flat):
        cls = m.group(1)
        for uri in m.group(2).split(","):
            local = uri.strip().split("#")[-1]
            if local:
                found.setdefault(local, set()).add(cls)
    return found, raw


def _subset_abox() -> Graph:
    g = Graph()
    g.parse(TBOX, format="turtle")
    abox = Graph()
    abox.parse(ABOX, format="turtle")
    return abox


def evaluate(analysis: dict, role: str) -> dict:
    code = role
    catalog = catalog_for_role(code)
    courses = analysis["courses"]
    mappings = [m for m in analysis.get("mappings", []) if m.get("status") == "Accepted"]
    profile_id = analysis.get("profile") or "ProfilInformatika2024"
    degree = analysis.get("degree") or "DegreeS1"

    abox = _subset_abox()
    g = Graph()
    g.parse(TBOX, format="turtle")
    for p, ns in [("ces", ONT), ("kb", KB), ("ex", EX), ("owl", RDF), ("rdfs", RDFS), ("xsd", XSD)]:
        g.bind(p, str(ns))

    occ = KB[f"occupation/{code}"]
    run = EX[f"run-{code}-{_pid(profile_id + code)}"]
    cur = EX[f"cur-{_pid(profile_id + code)}"]
    g.add((run, RDF.type, ONT.EvaluationRun))
    g.add((run, ONT.hasProfile, ONT[profile_id]))
    g.add((run, ONT.targetsOccupation, occ))
    g.add((run, ONT.evaluatesCurriculum, cur))
    g.add((run, ONT.usesFramework, ONT.FrameworkONET))
    g.add((cur, RDF.type, ONT.Curriculum))
    g.add((cur, ONT.programName, Literal(analysis.get("programName", "Kurikulum"), lang="id")))
    g.add((occ, RDF.type, ONT.OnetOccupation))

    # salin triples okupasi, requirement, elemen, software
    for p, o in abox.predicate_objects(occ):
        g.add((occ, p, o))
    reqs = []
    for req in abox.subjects(ONT.forOccupation, occ):
        reqs.append(req)
        for p, o in abox.predicate_objects(req):
            g.add((req, p, o))
        elem = abox.value(req, ONT.forElement)
        if elem is not None:
            for p, o in abox.predicate_objects(elem):
                g.add((elem, p, o))
        tool = abox.value(req, ONT.forSoftware)
        if tool is not None:
            for p, o in abox.predicate_objects(tool):
                g.add((tool, p, o))

    quality = 1 if any(c.get("cpmk", "").strip() for c in courses) else 0
    assessments = []
    by_element: dict[str, dict] = {}
    for m in mappings:
        if m.get("elementId"):
            by_element.setdefault(m["elementId"], []).append(m)

    elem_reqs = []
    for req in reqs:
        if (req, RDF.type, ONT.SoftwareRequirement) in abox:
            continue
        elem = abox.value(req, ONT.forElement)
        if elem is None:
            continue
        types = set(abox.objects(elem, RDF.type))
        if types & {ONT.KnowledgeElement, ONT.SkillElement,
                    ONT.TransferableSkillElement, ONT.EssentialSkillElement}:
            elem_reqs.append(req)
    soft_reqs = [r for r in reqs if (r, RDF.type, ONT.SoftwareRequirement) in abox]

    for req in elem_reqs:
        elem = abox.value(req, ONT.forElement)
        if elem is None:
            continue
        eid = str(elem).split("/")[-1]
        level = abox.value(req, ONT.levelValue)
        related = by_element.get(eid, [])
        fields = {m.get("field") for m in related}
        course_ids = {m.get("courseId") for m in related}
        levels = [EVIDENCE_LEVEL.get(f, 1.0) for f in fields]
        practicum = "praktikum" in fields or any(
            c.get("praktikum") for c in courses if c["id"] in course_ids
        )
        assessment = "asesmen" in fields or any(
            c.get("assessment") for c in courses if c["id"] in course_ids
        )
        current = max(levels) if levels else 0.0
        aid = EX[f"assess-{_pid(code + eid)}"]
        g.add((aid, RDF.type, ONT.CoverageAssessment))
        g.add((aid, ONT.belongsToRun, run))
        g.add((aid, ONT.assessesRequirement, req))
        g.add((aid, ONT.evidenceCount, Literal(len(related), datatype=XSD.integer)))
        g.add((aid, ONT.extractionQuality, Literal(quality, datatype=XSD.integer)))
        g.add((aid, ONT.hasPracticumEvidence, Literal(bool(practicum), datatype=XSD.boolean)))
        g.add((aid, ONT.hasAssessmentEvidence, Literal(bool(assessment), datatype=XSD.boolean)))
        g.add((aid, ONT.currentLevel, Literal(current, datatype=XSD.decimal)))
        if level is not None:
            g.add((aid, ONT.requiredLevel, level))
        assessments.append({
            "uri": aid,
            "elementId": eid,
            "label": str(abox.value(elem, RDFS.label) or eid),
            "importance": float(abox.value(req, ONT.importanceValue) or 0) or None,
            "required": float(level) if level is not None else None,
            "current": current,
            "evidence": related,
        })

    for req in soft_reqs:
        tool = abox.value(req, ONT.forSoftware)
        if tool is None:
            continue
        name = str(abox.value(tool, RDFS.label) or "").strip()
        hot = str(abox.value(req, ONT.isHotTechnology)).lower() == "true"
        count = len([m for m in mappings if m.get("software") == name])
        aid = EX[f"assess-{_pid(code + 'tool' + name)}"]
        g.add((aid, RDF.type, ONT.CoverageAssessment))
        g.add((aid, ONT.belongsToRun, run))
        g.add((aid, ONT.assessesRequirement, req))
        g.add((aid, ONT.assessesSoftware, tool))
        g.add((aid, ONT.toolEvidenceCount, Literal(count, datatype=XSD.integer)))
        g.add((aid, ONT.extractionQuality, Literal(quality, datatype=XSD.integer)))

    candidates: dict[tuple, dict] = {}
    for m in analysis.get("mappings", []):
        key = (m.get("courseId"), m.get("elementId"), m.get("software"))
        if key not in candidates or float(m.get("score", 0)) > float(candidates[key].get("score", 0)):
            candidates[key] = m
    for key, m in candidates.items():
        mid = EX[f"map-{_pid('|'.join(str(x) for x in key))}"]
        g.add((mid, RDF.type, ONT.MappingCandidate))
        g.add((mid, ONT.similarityScore, Literal(float(m.get("score", 0)), datatype=XSD.decimal)))

    markers, raw = run_pellet(g)

    # status per assessment
    for a in assessments:
        local = str(a["uri"]).split("#")[-1]
        classes = markers.get(local, set())
        status = "InsufficientEvidence"
        for marker in PRIORITY:
            if marker in classes:
                status = STATUS_OF[marker]
                break
        a["status"] = status
        a["ci"] = STATUS_CI[status]
        a["critical"] = "AssessmentCriticalGap" in classes

    # software coverage
    hot_tools = [t for t in catalog["tools"].values() if t["hot"]]
    accepted_tools = {m.get("software") for m in mappings if m.get("software")}
    covered_hot = [t for t in hot_tools if t["name"] in accepted_tools]
    htci = (len(covered_hot) / len(hot_tools) * 100) if hot_tools else None

    scored = [a for a in assessments if a["ci"] is not None and a["importance"]]
    total_w = sum(a["importance"] for a in scored)
    wcr = (sum(a["importance"] * a["ci"] for a in scored) / total_w * 100) if total_w else None
    assessed = [a for a in assessments if a["ci"] is not None]
    ucr = (sum(1 for a in assessed if a["ci"] >= 0.5) / len(assessed) * 100) if assessed else None
    ratios = [min(1.5, (a["current"] / a["required"])) for a in assessed if a["required"]]
    dai = (sum(ratios) / len(ratios)) if ratios else None

    gaps = []
    for a in assessments:
        if a["ci"] is None or a["ci"] >= 0.75:
            continue
        gaps.append({
            "elementId": a["elementId"],
            "label": a["label"],
            "importance": a["importance"],
            "status": a["status"],
            "ci": a["ci"],
            "current": a["current"],
            "required": a["required"],
            "critical": a["critical"],
            "evidence": a["evidence"],
        })
    gaps.sort(key=lambda x: (-(x["importance"] or 0), x["ci"]))

    critical = [g for g in gaps if g["critical"] or (g["importance"] or 0) >= 4 and g["ci"] <= 0.25]
    if wcr is not None and wcr >= POLICY["wcrTarget"] and len(critical) <= POLICY["maxCriticalGap"]:
        verdict = "Ready"
    elif wcr is not None and wcr >= 50 and len(critical) <= 2:
        verdict = "ReadyWithImprovements"
    else:
        verdict = "NotReady"

    warnings = []
    run_local = str(run).split("#")[-1]
    if "RunJobZoneWarning" in markers.get(run_local, set()):
        warnings.append("Aturan R7: Job Zone peran melebihi batas jenjang program studi.")
    job_zone = abox.value(abox.value(occ, ONT.hasJobZone), ONT.jobZoneNumber)
    max_zone = g.value(ONT[degree], ONT.maxToleratedJobZone)
    if job_zone is not None and max_zone is not None and int(job_zone) > int(max_zone):
        warnings.append(f"Job Zone {job_zone} melebihi batas jenjang {degree} (maks {max_zone}).")
    if not any(c.get("cpmk") for c in courses):
        warnings.append("Tidak ada CPMK; hasil didominasi InsufficientEvidence.")
    warnings.append("Pemetaan bukti belum divalidasi penuh; status Accepted berasal dari usulan otomatis.")

    ttl = None
    if fuseki.enabled():
        for local, classes in markers.items():
            for class_name in classes:
                g.add((EX[local], RDF.type, ONT[class_name]))
        ttl = g.serialize(format="turtle")

    result = {
        "role": code,
        "run": str(run),
        "profile": profile_id,
        "verdict": verdict,
        "metrics": {
            "wcr": round(wcr, 2) if wcr is not None else None,
            "ucr": round(ucr, 2) if ucr is not None else None,
            "dai": round(dai, 2) if dai is not None else None,
            "htci": round(htci, 2) if htci is not None else None,
            "criticalGaps": len(critical),
            "requirements": len(assessments),
            "hotTools": len(hot_tools),
            "coveredHotTools": len(covered_hot),
        },
        "gaps": gaps[:40],
        "assessments": [
            {
                "elementId": a["elementId"],
                "label": a["label"],
                "status": a["status"],
                "ci": a["ci"],
                "importance": a["importance"],
                "current": a["current"],
                "required": a["required"],
            }
            for a in assessments
        ],
        "warnings": warnings,
        "markers": {k: sorted(v) for k, v in markers.items() if k.startswith("assess") or k.startswith("run")},
    }
    if ttl:
        result["_ttl"] = ttl
    return result
