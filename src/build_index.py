"""Bangun indeks JSON dari Fuseki melalui query SPARQL.

Jalankan dari akar proyek (Fuseki harus hidup):

    python src/build_index.py

Hasilnya ``src/data/index.json``: 40 pekerjaan, kompetensi IM/LV, task,
software, dan contoh perilaku level.
"""

from __future__ import annotations

import argparse
import csv
import json
from collections import defaultdict
from pathlib import Path

from sparql_client import SparqlClient, SparqlError

ROOT = Path(__file__).resolve().parent.parent
ANCHORS = ROOT / "data" / "database ONET" / "level_scale_anchors.csv"
DEFAULT_OUTPUT = Path(__file__).resolve().parent / "data" / "index.json"

MIN_IMPORTANCE = 3.0

KINDS = [
    ("skill", "Essential Skill"),
    ("transferable", "Transferable Skill"),
    ("knowledge", "Knowledge"),
    ("ability", "Ability"),
    ("activity", "Work Activity"),
]
KIND_LABEL = dict(KINDS)
KIND_ORDER = {key: index for index, (key, _) in enumerate(KINDS)}


def load_anchors() -> dict[str, list[dict]]:
    anchors: dict[str, list[dict]] = defaultdict(list)
    with ANCHORS.open(encoding="utf-8-sig", newline="") as source:
        for row in csv.DictReader(source):
            if row["Scale ID"] != "LV":
                continue
            anchors[row["Element ID"]].append({
                "level": int(row["Anchor Value"]),
                "description": row["Anchor Description"],
            })
    for values in anchors.values():
        values.sort(key=lambda anchor: anchor["level"])
    return anchors


def as_bool(value: str) -> bool:
    return value.lower() == "true"


def build(client: SparqlClient) -> dict:
    anchors = load_anchors()

    occupations_by_code: dict[str, dict] = {}
    for row in client.records("occupations"):
        code = row.get("occCode")
        if not code:
            continue
        current = occupations_by_code.get(code)
        description = row.get("description", "") or ""
        if current is None or len(description) > len(current["description"]):
            occupations_by_code[code] = {
                "code": code,
                "label": row["label"],
                "description": description,
            }
    occupations = list(occupations_by_code.values())

    competency_rows: dict[str, list[dict]] = defaultdict(list)
    for row in client.records("competencies"):
        code = row.get("occCode", "")
        if not code or not row.get("elementId"):
            continue
        im = round(float(row["im"]), 2)
        if im < MIN_IMPORTANCE:
            continue
        kind = "skill" if row["kind"] == "essential" else row["kind"]
        competency_rows[code].append({
            "id": row["elementId"],
            "label": row["label"],
            "kind": kind,
            "kindLabel": KIND_LABEL[kind],
            "importance": im,
            "required_level": round(float(row["lv"]), 2) if row.get("lv") else None,
            "anchors": anchors.get(row["elementId"], []),
        })
    for rows in competency_rows.values():
        rows.sort(
            key=lambda item: (
                KIND_ORDER[item["kind"]],
                -item["importance"],
                item["label"],
            )
        )
    occupations = [row for row in occupations if row["code"] in competency_rows]

    task_rows: dict[str, dict[str, dict]] = defaultdict(dict)
    for row in client.records("tasks"):
        code = row.get("occCode", "")
        task = row.get("task", "")
        if not code or not task:
            continue
        task_rows[code][task] = {
            "id": task.rsplit("#", 1)[-1],
            "label": row["label"],
            "importance": round(float(row["im"]), 2) if row.get("im") else None,
            "relevance": round(float(row["relevance"]), 2) if row.get("relevance") else None,
            "frequency": [],
        }
    for row in client.records("task_frequency"):
        code = row.get("occCode", "")
        task = row.get("task", "")
        if code not in task_rows or task not in task_rows[code]:
            continue
        task_rows[code][task]["frequency"].append({
            "category": row["categoryLabel"],
            "value": round(float(row["value"]), 2),
        })
    tasks = {
        code: sorted(
            values.values(),
            key=lambda item: (-(item["relevance"] or 0), item["label"]),
        )
        for code, values in task_rows.items()
    }

    software_rows: dict[str, dict[str, dict]] = defaultdict(dict)
    for row in client.records("software"):
        code = row.get("occCode", "")
        tool = row.get("tool", "")
        if not code or not tool:
            continue
        software_rows[code][tool] = {
            "id": tool.rsplit("#", 1)[-1],
            "label": row["label"],
            "hot": as_bool(row["hot"]),
            "inDemand": as_bool(row["inDemand"]),
        }
    software = {
        code: sorted(
            values.values(),
            key=lambda item: (not item["hot"], not item["inDemand"], item["label"].lower()),
        )
        for code, values in software_rows.items()
    }

    workstyle_rows: dict[str, list[dict]] = defaultdict(list)
    for row in client.records("workstyles"):
        code = row.get("occCode", "")
        if not code or not row.get("elementId"):
            continue
        workstyle_rows[code].append({
            "id": row["elementId"],
            "label": row["label"],
            "dr": round(float(row["dr"]), 2) if row.get("dr") else None,
            "wi": round(float(row["wi"]), 2) if row.get("wi") else None,
        })
    for rows in workstyle_rows.values():
        rows.sort(key=lambda item: (-(item["dr"] or 0), item["label"]))

    workcontext_rows: dict[str, list[dict]] = defaultdict(list)
    for row in client.records("workcontexts"):
        code = row.get("occCode", "")
        if not code or not row.get("elementId"):
            continue
        workcontext_rows[code].append({
            "id": row["elementId"],
            "label": row["label"],
            "cx": round(float(row["cx"]), 2) if row.get("cx") else None,
        })
    for rows in workcontext_rows.values():
        rows.sort(key=lambda item: (-(item["cx"] or 0), item["label"]))

    occupations.sort(key=lambda row: row["label"])
    return {
        "meta": {
            "onetRelease": "31.0",
            "source": "Apache Jena Fuseki / O*NET 31.0 (TBox + ABox teknologi)",
            "occupationCount": len(occupations),
            "competencyCount": sum(len(rows) for rows in competency_rows.values()),
            "taskCount": sum(len(rows) for rows in tasks.values()),
            "workStyleCount": sum(len(rows) for rows in workstyle_rows.values()),
            "workContextCount": sum(len(rows) for rows in workcontext_rows.values()),
            "softwareCount": sum(len(rows) for rows in software.values()),
            "kinds": [{"key": key, "label": label} for key, label in KINDS],
        },
        "occupations": occupations,
        "competencies": dict(competency_rows),
        "tasks": tasks,
        "workstyles": dict(workstyle_rows),
        "workcontexts": dict(workcontext_rows),
        "software": software,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Bangun index.json dari Fuseki")
    parser.add_argument("--url", default=None, help="Endpoint dataset Fuseki")
    parser.add_argument("--output", default=str(DEFAULT_OUTPUT), help="Lokasi index.json")
    args = parser.parse_args()

    client = SparqlClient(args.url)
    print(f"Sumber SPARQL: {client.url}")
    try:
        data = build(client)
    except SparqlError as exc:
        print(f"GAGAL: {exc}")
        print("Pastikan Fuseki hidup dan dataset /onet sudah dimuat.")
        return 1

    output = Path(args.output)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
    meta = data["meta"]
    print(
        f"Index ditulis ke {output.relative_to(ROOT)}: "
        f"{meta['occupationCount']} pekerjaan, "
        f"{meta['competencyCount']} kompetensi, "
        f"{meta['taskCount']} task, "
        f"{meta['workStyleCount']} work style, "
        f"{meta['workContextCount']} work context, "
        f"{meta['softwareCount']} software."
    )
    print(f"Ukuran: {output.stat().st_size / 1024 / 1024:.1f} MB")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
