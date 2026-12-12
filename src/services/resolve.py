"""Resolusi input task/tool terhadap data pekerjaan (index.json).

Kombinasi:
  - eksak: ID ontologi dipilih pengguna (combobox) dan valid untuk pekerjaan,
  - leksikal: teks bebas cocok dengan label task/tool (kandidat, bukan bukti),
  - kustom: tidak ada padanan — task/tool di luar ontologi.
"""

from __future__ import annotations

from typing import Any

from .textutil import best_match

NS = "http://example.org/onet-elearning#"


def _local(iri: str) -> str:
    return iri.rstrip("#/").rsplit("/", 1)[-1].rsplit("#", 1)[-1]


def _resolve_tools(tools: list[dict[str, Any]], software_by_id: dict[str, Any], software_labels: list[str], software_rows: list[dict[str, Any]]) -> list[dict[str, Any]]:
    resolved: list[dict[str, Any]] = []
    for tool in tools or []:
        ontology_id = (tool.get("ontology_tool_id") or "").strip() or None
        name = (tool.get("name") or "").strip()
        match = "custom"
        tool_iri = None
        label = name
        if ontology_id and ontology_id in software_by_id:
            match = "exact"
            row = software_by_id[ontology_id]
            tool_iri = f"{NS}{ontology_id}"
            label = row.get("label") or name
        elif name:
            found = best_match(name, software_labels)
            if found is not None:
                row = software_rows[found[0]]
                match = "lexical"
                tool_iri = f"{NS}{row['id']}"
                label = row.get("label") or name
        resolved.append({
            "name": name,
            "ontology_tool_id": _local(tool_iri) if tool_iri else None,
            "tool_iri": tool_iri,
            "label": label,
            "match": match,
        })
    return resolved


def resolve_module(
    occupation_code: str,
    index: dict[str, Any],
    module: dict[str, Any],
) -> dict[str, Any]:
    tasks = index["tasks"].get(occupation_code, [])
    software = index["software"].get(occupation_code, [])

    task_by_id = {row["id"]: row for row in tasks}
    task_labels = [row.get("label") or row["id"] for row in tasks]
    software_by_id = {row["id"]: row for row in software}
    software_labels = [row.get("label") or row["id"] for row in software]

    resolved_tasks: list[dict[str, Any]] = []
    for task in module.get("tasks", []):
        text = (task.get("text") or "").strip()
        ontology_id = (task.get("ontology_task_id") or "").strip() or None
        level = task.get("level")
        match = "custom"
        task_iri = None
        label = text

        if ontology_id and ontology_id in task_by_id:
            match = "exact"
            task_iri = f"{NS}{ontology_id}"
            label = task_by_id[ontology_id].get("label") or text
        elif text:
            found = best_match(text, task_labels)
            if found is not None:
                row = tasks[found[0]]
                match = "lexical"
                task_iri = f"{NS}{row['id']}"
                label = row.get("label") or text

        tools = _resolve_tools(task.get("tools"), software_by_id, software_labels, software)

        resolved_tasks.append({
            "text": text,
            "ontology_task_id": _local(task_iri) if task_iri else None,
            "task_iri": task_iri,
            "label": label,
            "match": match,
            "level": level,
            "tools": tools,
        })

    return {
        "tasks": resolved_tasks,
        "has_evidence": any((t["text"] or t["task_iri"]) for t in resolved_tasks),
    }
