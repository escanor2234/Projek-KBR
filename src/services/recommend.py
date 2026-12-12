"""Rekomendasi berbasis gap dari hasil evaluasi."""

from __future__ import annotations

from typing import Any

CRITICAL_IMPORTANCE = 4.0
RELEVANT_IMPORTANCE = 3.5


def recommend(
    occupation_code: str,
    index: dict[str, Any],
    assessments: list[dict[str, Any]],
    resolved_tasks: list[dict[str, Any]],
    limit: int = 6,
) -> list[dict[str, Any]]:
    recommendations: list[dict[str, Any]] = []

    for a in assessments:
        importance = a.get("importance") or 0
        coverage = a.get("coverage")
        if coverage is None:
            continue
        if coverage < 0.5 and importance >= RELEVANT_IMPORTANCE:
            recommendations.append({
                "kind": "add",
                "title": f"Tambahkan modul/task untuk {a['label']}",
                "detail": f"Importance O*NET {importance:.1f}/5 — target level {a.get('required_level') if a.get('required_level') is not None else '-'}/7.",
                "impact": "High" if importance >= CRITICAL_IMPORTANCE else "Medium",
                "competencyId": a["id"],
            })
        elif coverage >= 0.5 and a.get("curriculum_level") is not None and a.get("required_level") is not None:
            if a["curriculum_level"] < a["required_level"]:
                recommendations.append({
                    "kind": "deepen",
                    "title": f"Perdalam {a['label']}",
                    "detail": f"Diajarkan pada level {a['curriculum_level']:.1f}, pekerjaan menuntut {a['required_level']:.1f}.",
                    "impact": "High" if importance >= CRITICAL_IMPORTANCE else "Medium",
                    "competencyId": a["id"],
                })

    mapped_ids = {
        task["ontology_task_id"]
        for task in resolved_tasks
        if task.get("ontology_task_id")
    }
    missing_tasks = [
        row for row in index["tasks"].get(occupation_code, [])
        if row["id"] not in mapped_ids
    ]
    missing_tasks.sort(key=lambda row: (-(row.get("relevance") or 0), row.get("label") or ""))
    for task in missing_tasks[:2]:
        recommendations.append({
            "kind": "project",
            "title": "Tambahkan proyek/task baru",
            "detail": task.get("label") or task["id"],
            "impact": "High" if (task.get("importance") or 0) >= 4.2 else "Medium",
            "taskId": task["id"],
        })

    used_tools = {
        tool.get("ontology_tool_id")
        for task in resolved_tasks
        for tool in task.get("tools", [])
        if tool.get("ontology_tool_id")
    }
    missing_hot = [
        row for row in index["software"].get(occupation_code, [])
        if row.get("hot") and row["id"] not in used_tools
    ]
    if missing_hot:
        names = ", ".join(row.get("label") or row["id"] for row in missing_hot[:3])
        recommendations.append({
            "kind": "tool",
            "title": f"Kenalkan {names}",
            "detail": "Teknologi hot yang sering muncul pada lowongan pekerjaan ini.",
            "impact": "Low",
        })

    return recommendations[:limit]
