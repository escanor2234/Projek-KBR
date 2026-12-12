"""Jembatan task -> kompetensi melalui SPARQL dan pembentukan bukti.

Memakai query ``occupation_assessments`` dan ``task_bridge`` (Fuseki). Hasilnya
dipadukan dengan task yang sudah di-resolve untuk membentuk peta bukti per
kompetensi yang dipakai rubrik WCR.
"""

from __future__ import annotations

from typing import Any

from .textutil import best_match, has_negation, local_name

MIN_IMPORTANCE = 3.0


def _to_float(value: str | None) -> float | None:
    if value is None or value == "":
        return None
    try:
        return round(float(value), 2)
    except ValueError:
        return None


def fetch(
    sparql: Any,
    occupation: str,
) -> tuple[list[dict[str, Any]], dict[str, set[str]]]:
    """Ambil elemen IM/LV dan jembatan task->elemen dari Fuseki.

    Return ``(assessments, task_to_elements)`` di mana ``task_to_elements``
    memetakan nama-lokal task ke himpunan IRI elemen yang didemonstrasikan.
    """
    assessments = sparql.records("occupation_assessments", occupation)
    bridge = sparql.records("task_bridge", occupation)

    task_to_elements: dict[str, set[str]] = {}
    for row in bridge:
        task = row.get("task") or ""
        element = row.get("element") or ""
        if not task or not element:
            continue
        task_to_elements.setdefault(local_name(task), set()).add(element)

    return assessments, task_to_elements


def build_requirements(
    assessments: list[dict[str, Any]],
) -> tuple[list[dict[str, Any]], dict[str, str], dict[str, float | None]]:
    """Normalisasi elemen IM/LV menjadi daftar kebutuhan kompetensi."""
    requirements: list[dict[str, Any]] = []
    element_id_to_iri: dict[str, str] = {}
    importance_by_id: dict[str, float | None] = {}
    for row in assessments:
        elem_id = row.get("elementId") or ""
        element = row.get("element") or ""
        if not elem_id:
            continue
        im = _to_float(row.get("im"))
        if im is not None and im < MIN_IMPORTANCE:
            continue
        lv = _to_float(row.get("lv"))
        element_id_to_iri[elem_id] = element
        importance_by_id[elem_id] = im
        requirements.append({
            "id": elem_id,
            "element_iri": element,
            "label": row.get("label") or elem_id,
            "kind": row.get("kind") or "skill",
            "importance": im,
            "level": lv,
        })
    return requirements, element_id_to_iri, importance_by_id


def build_inference(
    requirements: list[dict[str, Any]],
    task_to_elements: dict[str, set[str]],
    element_id_to_iri: dict[str, str],
    resolved_tasks: list[dict[str, Any]],
) -> dict[str, dict[str, Any]]:
    """Bentuk peta bukti per kompetensi (elementId -> flags + evidence)."""
    element_iri_to_id = {iri: cid for cid, iri in element_id_to_iri.items()}

    aggregated: dict[str, dict[str, Any]] = {}
    for task in resolved_tasks:
        task_local = task.get("ontology_task_id")
        if not task_local:
            continue
        elements = task_to_elements.get(task_local, set())
        has_tool = bool(task.get("tools"))
        level = task.get("level")
        task_label = task.get("label") or task_local
        for el_iri in elements:
            elem_id = element_iri_to_id.get(el_iri)
            if elem_id is None:
                continue
            entry = aggregated.setdefault(elem_id, {"level": None, "has_tool": False, "evidence": []})
            entry["has_tool"] = entry["has_tool"] or has_tool
            if level is not None and (entry["level"] is None or level > entry["level"]):
                entry["level"] = level
            entry["evidence"].append({
                "task": task_local,
                "task_label": task_label,
                "level": level,
                "has_tool": has_tool,
            })

    custom_texts = [
        (task.get("text") or "").strip()
        for task in resolved_tasks
        if not task.get("ontology_task_id")
    ]

    inference: dict[str, dict[str, Any]] = {}
    for req in requirements:
        elem_id = req["id"]
        entry = aggregated.get(elem_id, {})
        inferred = bool(entry)
        lexical = False
        if not inferred:
            for text in custom_texts:
                if text and best_match(text, [req["label"]]) is not None:
                    lexical = True
                    break
        negation = any(
            has_negation(ev["task_label"] or "") for ev in entry.get("evidence", [])
        )
        inference[elem_id] = {
            "inferred": inferred,
            "level": entry.get("level"),
            "has_tool": entry.get("has_tool", False),
            "lexical": lexical,
            "negation": negation,
            "evidence": entry.get("evidence", []),
        }
    return inference
