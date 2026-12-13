"""Rekomendasi berbasis gap dari hasil evaluasi."""

from __future__ import annotations

from typing import Any

CRITICAL_IMPORTANCE = 4.0
RELEVANT_IMPORTANCE = 3.5
IMPACT_ORDER = {"High": 0, "Medium": 1, "Low": 2}


def recommend(
    occupation_code: str,
    index: dict[str, Any],
    assessments: list[dict[str, Any]],
    resolved_tasks: list[dict[str, Any]],
    limit: int = 6,
) -> list[dict[str, Any]]:
    recommendations: list[tuple[int, float, dict[str, Any]]] = []

    for a in assessments:
        importance = a.get("importance") or 0
        coverage = a.get("coverage")
        if coverage is None:
            continue
        if coverage < 0.5 and importance >= RELEVANT_IMPORTANCE:
            impact = "High" if importance >= CRITICAL_IMPORTANCE else "Medium"
            req_level = a.get("required_level")
            target_text = (
                f" hingga mencapai target level {req_level:.1f} dari 7"
                if req_level is not None
                else ""
            )
            recommendations.append((
                IMPACT_ORDER[impact],
                -float(importance),
                {
                    "kind": "add",
                    "title": f"Tambahkan materi atau tugas untuk {a['label']}",
                    "detail": (
                        f"Kompetensi ini sangat dibutuhkan pada profesi ini "
                        f"(tingkat kepentingan {importance:.1f} dari 5), tetapi belum "
                        f"tercakup di modul Anda. Disarankan menambah pembahasan"
                        f"{target_text}."
                    ),
                    "impact": impact,
                    "competencyId": a["id"],
                },
            ))
        elif coverage >= 0.5 and a.get("curriculum_level") is not None and a.get("required_level") is not None:
            if a["curriculum_level"] < a["required_level"]:
                impact = "High" if importance >= CRITICAL_IMPORTANCE else "Medium"
                recommendations.append((
                    IMPACT_ORDER[impact],
                    -float(importance),
                    {
                        "kind": "deepen",
                        "title": f"Perdalam materi {a['label']}",
                        "detail": (
                            f"Modul Anda baru mengajarkan di level {a['curriculum_level']:.1f}, "
                            f"sedangkan kebutuhan di dunia kerja mencapai level {a['required_level']:.1f} "
                            f"(tingkat kepentingan {importance:.1f} dari 5). Tambahkan latihan "
                            f"atau praktik lanjutan agar lebih siap kerja."
                        ),
                        "impact": impact,
                        "competencyId": a["id"],
                    },
                ))

    mapped_ids = {
        task["ontology_task_id"]
        for task in resolved_tasks
        if task.get("ontology_task_id")
    }
    missing_tasks = [
        row for row in index["tasks"].get(occupation_code, [])
        if row["id"] not in mapped_ids
    ]
    missing_tasks.sort(
        key=lambda row: (
            not ((row.get("importance") or 0) >= CRITICAL_IMPORTANCE and (row.get("relevance") or 0) >= 60),
            -(row.get("relevance") or 0),
            row.get("label") or "",
        )
    )
    for task in missing_tasks[:2]:
        task_im = task.get("importance") or 0
        impact = "High" if task_im >= 4.2 else "Medium"
        task_label = task.get("label") or task["id"]
        recommendations.append((
            IMPACT_ORDER[impact],
            -float(task_im),
            {
                "kind": "project",
                "title": "Tambahkan proyek atau tugas praktik baru",
                "detail": (
                    f"Tugas ini merupakan pekerjaan nyata yang sering dilakukan di industri, "
                    f"tetapi belum ada di modul Anda: {task_label}"
                ),
                "impact": impact,
                "taskId": task["id"],
            },
        ))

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
    missing_hot.sort(key=lambda row: (not bool(row.get("inDemand")), row.get("label") or ""))
    if missing_hot:
        names = ", ".join(row.get("label") or row["id"] for row in missing_hot[:3])
        recommendations.append((
            IMPACT_ORDER["Low"],
            0.0,
            {
                "kind": "tool",
                "title": f"Kenalkan tools {names}",
                "detail": (
                    "Aplikasi atau tools ini sedang banyak dicari di lowongan kerja "
                    "untuk profesi ini dan belum digunakan pada tugas di modul Anda."
                ),
                "impact": "Low",
            },
        ))

    recommendations.sort(key=lambda item: (item[0], item[1], item[2]["title"]))
    return [item[2] for item in recommendations[:limit]]
