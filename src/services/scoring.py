"""Skor cakupan berbobot (WCR) — port rubrik frontend A (metrics.ts).

Rumus dan level C_i dipertahankan persis. Hanya sumber bukti yang diadaptasi:
teks CPL/CPMK/RPS/materi/asesmen diganti bukti task/ontology:

  - konsep (concept) : task terpetakan ke ontologi dan mencapai kompetensi
  - materi (material): task pendukung memakai tool
  - praktik (practice): level task >= 4 (penerapan terbimbing)
"""

from __future__ import annotations

from math import fsum
from typing import Any

CRITICAL_IMPORTANCE = 4.0
PRACTICE_LEVEL = 4.0

RULES = ["R1", "R2", "R3", "R4", "R5"]

KIND_LABEL = {
    "skill": "Essential Skill",
    "transferable": "Transferable Skill",
    "knowledge": "Knowledge",
    "ability": "Ability",
    "activity": "Work Activity",
    "workstyle": "Work Style",
}


def build_weights(importance_by_id: dict[str, float | None]) -> dict[str, float | None]:
    """Normalisasi Importance O*NET per pekerjaan: w_i = IM_i / sum(IM)."""
    total = fsum(v for v in importance_by_id.values() if v is not None and v > 0)
    if total <= 0:
        return {key: None for key in importance_by_id}
    return {
        key: (value / total if value is not None and value > 0 else None)
        for key, value in importance_by_id.items()
    }


def _coverage_decision(
    has_evidence: bool,
    inferred: bool,
    has_tool: bool,
    has_practice: bool,
    lexical: bool,
    negation: bool,
) -> tuple[float | None, str, str]:
    if not has_evidence:
        return None, "INSUFFICIENT_EVIDENCE", "R4"
    if negation:
        return None, "NEEDS_REVIEW", "R5"
    if inferred and has_tool and has_practice:
        return 0.75, "COVERED", "R3"
    if inferred and (has_tool or has_practice):
        return 0.5, "PARTIAL", "R2"
    if inferred:
        return 0.25, "PARTIAL", "R2"
    if lexical:
        return 0.25, "PARTIAL", "R2"
    return 0.0, "NOT_COVERED", "R1"


def _reason(rule: str, label: str, level: float | None, has_tool: bool) -> str:
    if rule == "R4":
        return "Modul tidak memuat task yang dapat dinilai. Kompetensi ini tidak otomatis dianggap tidak diajarkan."
    if rule == "R5":
        return "Ditemukan negasi/pertentangan pada task pendukung. Konflik bukti harus ditinjau pakar."
    if rule == "R3":
        return f"Task ontologi mencapai {label} dan memakai tool dengan level {level}; skor dibatasi 0,75 karena kedalaman belum diverifikasi pakar."
    if rule == "R2":
        detail = "memakai tool" if has_tool else "level task"
        return f"Task ontologi mencapai {label} ({detail}) tetapi belum lengkap."
    return "Tidak ditemukan task yang relevan pada data modul."


def assess(
    requirements: list[dict[str, Any]],
    importance_by_id: dict[str, float | None],
    inference: dict[str, Any],
    has_evidence: bool,
) -> list[dict[str, Any]]:
    """Bangun asesmen per kompetensi memakai rubrik WCR.

    ``inference`` memetakan elementId -> dict berisi:
      inferred (bool), level (float|None), has_tool (bool), lexical (bool),
      negation (bool), evidence (list).
    """
    weights = build_weights(importance_by_id)
    assessments: list[dict[str, Any]] = []
    for req in requirements:
        elem_id = req["id"]
        info = inference.get(elem_id, {})
        inferred = bool(info.get("inferred"))
        has_tool = bool(info.get("has_tool"))
        level = info.get("level")
        lexical = bool(info.get("lexical"))
        negation = bool(info.get("negation"))
        has_practice = level is not None and level >= PRACTICE_LEVEL

        coverage, status, rule = _coverage_decision(
            has_evidence, inferred, has_tool, has_practice, lexical, negation
        )

        assessments.append({
            "id": elem_id,
            "label": req["label"],
            "kind": req["kind"],
            "kindLabel": KIND_LABEL.get(req["kind"], req["kind"]),
            "importance": req.get("importance"),
            "required_level": req.get("level"),
            "weight": weights.get(elem_id),
            "weightBasis": "IMPORTANCE" if weights.get(elem_id) is not None else "MISSING",
            "coverage": coverage,
            "status": status,
            "rule": rule,
            "curriculum_level": level,
            "evidence": info.get("evidence", []),
            "reason": _reason(rule, req["label"], level, has_tool),
            "mappingValidation": "UNVERIFIED",
        })
    return assessments


def _richness(module_tasks: list[dict[str, Any]]) -> float:
    if not module_tasks:
        return 0.0
    total = 0.0
    for task in module_tasks:
        filled = 0
        if (task.get("text") or "").strip():
            filled += 1
        if task.get("level") is not None:
            filled += 1
        if task.get("tools"):
            filled += 1
        total += filled / 3.0
    return total / len(module_tasks)


def compute_metrics(assessments: list[dict[str, Any]], module_tasks: list[dict[str, Any]], has_evidence: bool) -> dict[str, Any]:
    requirement_count = len(assessments)
    assessed = [a for a in assessments if a["coverage"] is not None]
    scorable = [a for a in assessed if a["weight"] is not None]

    assessed_weight = fsum(a["weight"] for a in scorable)
    weighted_sum = fsum((a["weight"] or 0) * (a["coverage"] or 0) for a in scorable)
    total_weight = fsum(a["weight"] or 0 for a in assessments)

    wcr = (weighted_sum / assessed_weight * 100) if assessed_weight > 0 else None

    coverage_count = sum(1 for a in assessed if (a["coverage"] or 0) > 0)
    covered_enough = sum(1 for a in assessed if (a["coverage"] or 0) >= 0.5)
    coverage_rate = (covered_enough / len(assessed) * 100) if assessed else None
    evidence_completeness = (len(assessed) / requirement_count * 100) if requirement_count else None

    critical_gaps = sorted(
        (
            a for a in assessments
            if a["weight"] is not None and a["coverage"] is not None and a["coverage"] < 0.5
        ),
        key=lambda a: ((a["weight"] or 0) * (1 - (a["coverage"] or 0))),
        reverse=True,
    )
    unassessable = [a for a in assessments if a["coverage"] is None]
    missing_weight = [a for a in assessments if a["weight"] is None]

    rules_triggered = {rule: sum(1 for a in assessments if a["rule"] == rule) for rule in RULES}

    source_factor = 1.0
    mapping_factor = 0.8
    confidence = (_richness(module_tasks) * source_factor * mapping_factor * 100) if has_evidence else 0.0

    return {
        "wcr": round(wcr, 2) if wcr is not None else None,
        "weightedCoverageSum": weighted_sum,
        "assessedWeight": assessed_weight,
        "totalWeight": total_weight,
        "coverageRate": round(coverage_rate, 2) if coverage_rate is not None else None,
        "coverageCount": coverage_count,
        "assessedCount": len(assessed),
        "requirementCount": requirement_count,
        "evidenceCompleteness": round(evidence_completeness, 2) if evidence_completeness is not None else None,
        "confidence": round(confidence, 2),
        "criticalGaps": critical_gaps,
        "unassessable": unassessable,
        "missingWeight": missing_weight,
        "rulesTriggered": rules_triggered,
    }
