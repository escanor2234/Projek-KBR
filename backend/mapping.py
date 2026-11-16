from __future__ import annotations

import re
import unicodedata
from functools import lru_cache
from pathlib import Path

from rdflib import Graph, Namespace, RDF, RDFS

from .config import ABOX

ONT = Namespace("https://example.org/ontology/curriculum-onet#")
KB = Namespace("https://example.org/kb/onet/")

GLOSSARY = {
    "pemrograman": ["Programming", "Technology Design"],
    "program": ["Programming"],
    "algoritma": ["Programming", "Complex Problem Solving"],
    "struktur data": ["Programming"],
    "basis data": ["Computers and Electronics", "Programming"],
    "database": ["Computers and Electronics"],
    "sql": ["Computers and Electronics"],
    "jaringan": ["Telecommunications", "Computers and Electronics", "Troubleshooting"],
    "keamanan": ["Computers and Electronics", "Critical Thinking", "Judgment and Decision Making"],
    "sistem operasi": ["Computers and Electronics", "Troubleshooting"],
    "rekayasa perangkat lunak": ["Programming", "Systems Analysis", "Design"],
    "perangkat lunak": ["Programming", "Computers and Electronics"],
    "perangkat keras": ["Computers and Electronics"],
    "kecerdasan buatan": ["Programming", "Mathematics", "Complex Problem Solving"],
    "machine learning": ["Programming", "Mathematics"],
    "analisis data": ["Mathematics", "Critical Thinking", "Systems Analysis"],
    "visualisasi": ["Design", "Mathematics"],
    "statistika": ["Mathematics"],
    "statistik": ["Mathematics"],
    "probabilitas": ["Mathematics"],
    "kalkulus": ["Mathematics"],
    "matematika": ["Mathematics"],
    "manajemen proyek": ["Coordination", "Time Management", "Management of Personnel Resources"],
    "proyek": ["Coordination", "Time Management"],
    "desain": ["Design", "Technology Design"],
    "interaksi manusia dan komputer": ["Design", "Computers and Electronics"],
    "pengujian": ["Quality Control Analysis", "Troubleshooting"],
    "dokumentasi": ["Writing"],
    "komunikasi": ["Speaking", "Active Listening", "Communications and Media"],
    "presentasi": ["Speaking"],
    "penulisan": ["Writing"],
    "riset": ["Active Learning", "Critical Thinking"],
    "etika": ["Critical Thinking", "Law and Government"],
    "sistem informasi": ["Systems Analysis", "Computers and Electronics"],
    "sistem": ["Systems Analysis"],
    "cloud": ["Computers and Electronics"],
    "devops": ["Programming", "Systems Analysis"],
    "mobile": ["Programming"],
    "web": ["Programming", "Design"],
    "game": ["Programming", "Design"],
    "gim": ["Programming", "Design"],
    "multimedia": ["Design", "Communications and Media"],
    "robot": ["Programming", "Engineering and Technology"],
    "embedded": ["Computers and Electronics", "Programming"],
    "iot": ["Computers and Electronics", "Telecommunications"],
    "big data": ["Mathematics", "Programming"],
    "tata kelola": ["Administration and Management"],
    "audit": ["Quality Control Analysis", "Critical Thinking"],
    "hukum": ["Law and Government"],
    "ekonomi": ["Economics and Accounting"],
    "bisnis": ["Administration and Management", "Sales and Marketing"],
    "pelanggan": ["Customer and Personal Service"],
    "kerjasama tim": ["Coordination", "Social Perceptiveness"],
    "kepemimpinan": ["Management of Personnel Resources", "Coordination"],
    "berpikir kritis": ["Critical Thinking"],
    "pemecahan masalah": ["Complex Problem Solving"],
    "literasi": ["Reading Comprehension", "Writing"],
    "komputer": ["Computers and Electronics"],
    "teknologi": ["Computers and Electronics", "Engineering and Technology"],
    "informasi": ["Computers and Electronics"],
    "data": ["Mathematics", "Computers and Electronics"],
    "kecerdasan": ["Programming", "Mathematics"],
    "siber": ["Computers and Electronics", "Critical Thinking"],
    "forensik": ["Computers and Electronics", "Troubleshooting"],
    "kriptografi": ["Mathematics", "Programming"],
    "aljabar": ["Mathematics"],
    "optimasi": ["Mathematics", "Complex Problem Solving"],
    "simulasi": ["Mathematics", "Programming"],
    "pemodelan": ["Mathematics", "Design"],
}

STOP = {
    "dan", "atau", "yang", "untuk", "dengan", "pada", "dari", "dalam", "secara",
    "mampu", "mahasiswa", "dapat", "serta", "akan", "ini", "itu", "sebagai",
    "the", "and", "for", "with", "of", "to", "a", "an",
}


def tokens(text: str) -> set[str]:
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode()
    return {
        t for t in re.findall(r"[a-z0-9]+", text.lower())
        if len(t) > 2 and t not in STOP
    }


@lru_cache(maxsize=64)
def catalog_for_role(code: str) -> dict:
    g = Graph()
    g.parse(ABOX, format="turtle")
    occ = KB[f"occupation/{code}"]
    elements = {}
    for req in g.subjects(ONT.forOccupation, occ):
        elem = g.value(req, ONT.forElement)
        if elem is None:
            continue
        label = g.value(elem, RDFS.label)
        importance = g.value(req, ONT.importanceValue)
        level = g.value(req, ONT.levelValue)
        eid = str(elem).split("/")[-1]
        elements[eid] = {
            "id": eid,
            "uri": str(elem),
            "label": str(label) if label else eid,
            "importance": float(importance) if importance is not None else None,
            "level": float(level) if level is not None else None,
            "notRelevant": str(g.value(req, ONT.notRelevant)).lower() == "true",
        }
    tools = {}
    for req in g.subjects(ONT.forOccupation, occ):
        if (req, RDF.type, ONT.SoftwareRequirement) not in g:
            continue
        tool = g.value(req, ONT.forSoftware)
        if tool is None:
            continue
        label = g.value(tool, RDFS.label)
        name = str(label) if label else str(tool).split("/")[-1]
        hot = str(g.value(req, ONT.isHotTechnology)).lower() == "true"
        tools[name] = {
            "name": name,
            "hot": hot,
            "requirement": str(req),
        }
    return {"elements": elements, "tools": tools}


def score_element(text: str, label: str) -> float:
    low = text.lower()
    lab = label.lower()
    if lab and lab in low:
        return 0.97
    for term, hints in GLOSSARY.items():
        if term in low and lab in [h.lower() for h in hints]:
            return 0.90
    t1 = tokens(text)
    t2 = tokens(label)
    if not t1 or not t2:
        return 0.0
    overlap = len(t1 & t2) / len(t2)
    return min(0.88, 0.45 + 0.5 * overlap)


def suggest(courses: list[dict], code: str, limit: int = 3) -> list[dict]:
    cat = catalog_for_role(code)
    elements = list(cat["elements"].values())
    tools = list(cat["tools"].values())
    out = []
    for course in courses:
        fields = {
            "nama": course.get("name", ""),
            "cpmk": course.get("cpmk", ""),
            "materi": course.get("materi", ""),
            "asesmen": course.get("assessment", ""),
            "praktikum": course.get("praktikum", ""),
        }
        for field, text in fields.items():
            if not text.strip():
                continue
            for elem in elements:
                score = score_element(text, elem["label"])
                if score < 0.55:
                    continue
                out.append({
                    "courseId": course["id"],
                    "courseName": course["name"],
                    "elementId": elem["id"],
                    "elementLabel": elem["label"],
                    "score": round(score, 3),
                    "field": field,
                    "page": course.get("page"),
                    "quote": text[:300],
                    "status": "PendingReview",
                })
            for tool in tools:
                if tool["name"].lower() in text.lower():
                    out.append({
                        "courseId": course["id"],
                        "courseName": course["name"],
                        "elementId": None,
                        "software": tool["name"],
                        "elementLabel": tool["name"],
                        "score": 0.95,
                        "field": field,
                        "page": course.get("page"),
                        "quote": text[:300],
                        "status": "PendingReview",
                    })
    out.sort(key=lambda x: (-x["score"], x["courseId"]))
    # batasi per course+field agar tidak membanjir
    seen = {}
    kept = []
    for item in out:
        key = (item["courseId"], item["field"], item["elementId"], item.get("software"))
        if key in seen:
            continue
        seen[key] = True
        kept.append(item)
    return kept
