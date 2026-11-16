#!/usr/bin/env python3
"""Build the static occupation catalog for the Knowledge-Based Curriculum frontend.

Reads the ESCO and O*NET CSV datasets shipped in this repository (read-only) and
writes `src/data/occupations.json` plus `src/data/catalog-meta.json`.

The catalog deliberately keeps ESCO and O*NET profiles separate. The available
ESCO-to-O*NET crosswalk is group-level (ISCO), so it is not used to merge
competency concepts.

Usage:
    python scripts/build_catalog.py
    python scripts/build_catalog.py --data ../data --out src/data
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

ONET_VERSION = "31.0"
ESCO_VERSION = "1.2.1"
ONET_IT_PREFIX = "15-"
ESCO_IT_PREFIXES = ("25", "35")

SOURCE_URLS = {
    "ONET": "https://www.onetcenter.org/database.html",
    "ESCO": "https://esco.ec.europa.eu/en/classification",
}


def read_csv(path: Path) -> list[dict[str, str]]:
    with path.open("r", encoding="utf-8-sig", newline="") as handle:
        return list(csv.DictReader(handle))


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


def as_float(value: str) -> float | None:
    value = (value or "").strip()
    if not value:
        return None
    try:
        return float(value)
    except ValueError:
        return None


def build_onet(onet_dir: Path) -> tuple[list[dict], dict]:
    required_files = [
        "occupation_data.csv",
        "job_zones.csv",
        "knowledge.csv",
        "transferable_skills.csv",
        "essential_skills.csv",
        "software_skills.csv",
    ]
    for name in required_files:
        if not (onet_dir / name).exists():
            sys.exit(f"File O*NET tidak ditemukan: {onet_dir / name}")

    occupations = [
        row
        for row in read_csv(onet_dir / "occupation_data.csv")
        if row["O*NET-SOC Code"].startswith(ONET_IT_PREFIX)
    ]
    job_zones = {
        row["O*NET-SOC Code"]: row["Job Zone"]
        for row in read_csv(onet_dir / "job_zones.csv")
        if row["O*NET-SOC Code"].startswith(ONET_IT_PREFIX)
    }

    requirement_files = {
        "knowledge.csv": "knowledge",
        "transferable_skills.csv": "skill",
        "essential_skills.csv": "skill",
    }

    profiles: dict[str, dict] = {}
    for row in occupations:
        code = row["O*NET-SOC Code"]
        profiles[code] = {
            "id": code,
            "source": "ONET",
            "title": row["Title"].strip(),
            "description": row["Description"].strip(),
            "groupCode": code.split(".")[0],
            "jobZone": job_zones.get(code),
            "requirements": [],
            "technologies": [],
        }

    for filename, competency_type in requirement_files.items():
        rows = [
            row
            for row in read_csv(onet_dir / filename)
            if row["O*NET-SOC Code"] in profiles
        ]
        # Pair IM and LV rows by occupation + element.
        by_element: dict[tuple[str, str], dict] = {}
        for row in rows:
            key = (row["O*NET-SOC Code"], row["Element ID"])
            entry = by_element.setdefault(
                key,
                {
                    "id": row["Element ID"],
                    "label": row["Element Name"].strip(),
                    "type": competency_type,
                    "importance": None,
                    "level": None,
                },
            )
            if row["Scale ID"] == "IM":
                entry["importance"] = as_float(row["Data Value"])
            elif row["Scale ID"] == "LV":
                entry["level"] = as_float(row["Data Value"])
        for (code, _element), entry in sorted(by_element.items()):
            profiles[code]["requirements"].append(entry)

    seen_tech: dict[str, set[str]] = {code: set() for code in profiles}
    for row in read_csv(onet_dir / "software_skills.csv"):
        code = row["O*NET-SOC Code"]
        if code not in profiles:
            continue
        name = row["Workplace Example"].strip()
        hot = row["Hot Technology"].strip().upper() == "Y"
        in_demand = row["In Demand"].strip().upper() == "Y"
        if not (hot or in_demand) or not name:
            continue
        key = name.lower()
        if key in seen_tech[code]:
            continue
        seen_tech[code].add(key)
        profiles[code]["technologies"].append(
            {
                "name": name,
                "category": row["Element Name"].strip(),
                "hot": hot,
                "inDemand": in_demand,
            }
        )

    excluded: list[dict[str, str]] = []
    for profile in profiles.values():
        profile["technologies"].sort(key=lambda item: item["name"].lower())
        profile["requirements"].sort(
            key=lambda item: (
                item["type"],
                -(item["importance"] or 0),
                item["label"].lower(),
            )
        )
        if not profile["requirements"]:
            excluded.append({"id": profile["id"], "title": profile["title"]})

    for item in excluded:
        del profiles[item["id"]]
        print(
            f"  lewati {item['id']} {item['title']}: tidak punya data requirement "
            "IM/LV di O*NET"
        )

    licenses = [
        "O*NET 31.0 Database, U.S. Department of Labor / Employment and Training "
        "Administration (CC BY 4.0).",
        "ESCO v1.2.1, European Commission (reuse permitted with attribution).",
    ]
    meta = {
        "id": "ONET",
        "label": "O*NET",
        "version": ONET_VERSION,
        "url": SOURCE_URLS["ONET"],
        "extractionScope": (
            "Pekerjaan IT dengan kode O*NET-SOC berawalan 15- (Computer and "
            "Mathematical Occupations). Importance dan Level diambil dari file "
            "knowledge, transferable_skills, dan essential_skills."
        ),
        "excludedOccupations": excluded,
        "licenses": licenses,
        "files": [
            {"name": name, "sha256": sha256(onet_dir / name)}
            for name in required_files
        ],
    }
    return sorted(profiles.values(), key=lambda item: item["title"]), meta


def build_esco(esco_dir: Path) -> tuple[list[dict], dict]:
    required_files = ["occupations_en.csv", "occupationSkillRelations_en.csv"]
    for name in required_files:
        if not (esco_dir / name).exists():
            sys.exit(f"File ESCO tidak ditemukan: {esco_dir / name}")

    occupations = [
        row
        for row in read_csv(esco_dir / "occupations_en.csv")
        if row["iscoGroup"].startswith(ESCO_IT_PREFIXES)
    ]
    profiles: dict[str, dict] = {}
    for row in occupations:
        uri = row["conceptUri"].strip()
        profiles[uri] = {
            "id": uri,
            "source": "ESCO",
            "title": row["preferredLabel"].strip(),
            "description": row["description"].strip(),
            "groupCode": row["iscoGroup"].strip(),
            "jobZone": None,
            "requirements": [],
            "technologies": [],
        }

    by_skill: dict[tuple[str, str], dict] = {}
    for row in read_csv(esco_dir / "occupationSkillRelations_en.csv"):
        uri = row["occupationUri"].strip()
        if uri not in profiles:
            continue
        skill_uri = row["skillUri"].strip()
        key = (uri, skill_uri)
        relation = row["relationType"].strip().lower()
        existing = by_skill.get(key)
        if existing and existing["relation"] == "essential":
            continue
        skill_type = row["skillType"].strip().lower()
        by_skill[key] = {
            "id": skill_uri,
            "label": row["skillLabel"].strip(),
            "type": "knowledge" if skill_type == "knowledge" else "skill",
            "importance": None,
            "level": None,
            "relation": "essential" if relation == "essential" else "optional",
        }

    for (uri, _skill), entry in sorted(by_skill.items()):
        profiles[uri]["requirements"].append(entry)

    for profile in profiles.values():
        profile["requirements"].sort(
            key=lambda item: (
                0 if item["relation"] == "essential" else 1,
                item["label"].lower(),
            )
        )
        if not profile["requirements"]:
            sys.exit(f"Profil ESCO tanpa requirement: {profile['id']}")

    meta = {
        "id": "ESCO",
        "label": "ESCO",
        "version": ESCO_VERSION,
        "url": SOURCE_URLS["ESCO"],
        "extractionScope": (
            "Pekerjaan IT dengan ISCO group berawalan 25 (ICT professionals) "
            "atau 35 (ICT technicians). Relasi occupation-skill diambil apa adanya "
            "(essential/optional); Importance/Level O*NET tidak tersedia."
        ),
        "licenses": [
            "ESCO v1.2.1, European Commission (reuse permitted with attribution)."
        ],
        "files": [
            {"name": name, "sha256": sha256(esco_dir / name)}
            for name in required_files
        ],
    }
    return sorted(profiles.values(), key=lambda item: item["title"]), meta


def validate(occupations: list[dict]) -> None:
    ids = set()
    for occupation in occupations:
        key = (occupation["source"], occupation["id"])
        if key in ids:
            sys.exit(f"Duplikat occupation: {key}")
        ids.add(key)
        if not occupation["title"] or not occupation["description"]:
            sys.exit(f"Occupation tanpa judul/deskripsi: {key}")
        requirement_ids = [r["id"] for r in occupation["requirements"]]
        if len(requirement_ids) != len(set(requirement_ids)):
            sys.exit(f"Duplikat requirement pada occupation: {key}")
        for requirement in occupation["requirements"]:
            if not requirement["label"]:
                sys.exit(f"Requirement tanpa label pada {key}")
            if requirement["importance"] is not None and not (
                1.0 <= requirement["importance"] <= 5.0
            ):
                sys.exit(f"Importance di luar skala pada {key}: {requirement}")


def main() -> None:
    script_dir = Path(__file__).resolve().parent
    project_dir = script_dir.parent
    repo_dir = project_dir.parent

    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data", type=Path, default=repo_dir / "data")
    parser.add_argument("--out", type=Path, default=project_dir / "src" / "data")
    args = parser.parse_args()

    onet_occupations, onet_meta = build_onet(args.data / "database ONET")
    esco_occupations, esco_meta = build_esco(args.data / "dataset ESCO")
    occupations = onet_occupations + esco_occupations
    validate(occupations)

    onet_count = sum(1 for item in occupations if item["source"] == "ONET")
    esco_count = sum(1 for item in occupations if item["source"] == "ESCO")

    catalog = {
        "meta": {
            "generatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            "counts": {
                "total": len(occupations),
                "onet": onet_count,
                "esco": esco_count,
            },
            "notes": [
                "Profil ESCO dan O*NET disajikan terpisah; tidak ada penggabungan "
                "konsep kompetensi lintas sumber.",
                "Pemetaan occupation-competency belum divalidasi pakar (UNVERIFIED).",
                "Bobot O*NET dihitung dari Importance; bobot ESCO memakai kebijakan "
                "essential=1.0 dan optional=0.6.",
            ],
            "sources": [onet_meta, esco_meta],
        },
        "occupations": occupations,
    }

    args.out.mkdir(parents=True, exist_ok=True)
    catalog_path = args.out / "occupations.json"
    meta_path = args.out / "catalog-meta.json"
    catalog_path.write_text(
        json.dumps(catalog, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )
    meta_path.write_text(
        json.dumps(catalog["meta"], ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )

    print(f"OK  {onet_count} profil O*NET, {esco_count} profil ESCO")
    print(f"    {catalog_path} ({catalog_path.stat().st_size / 1024:.0f} KB)")
    print(f"    {meta_path}")
    sample = next(item for item in occupations if item["id"] == "15-2051.00")
    top = max(
        (r for r in sample["requirements"] if r["type"] == "knowledge"),
        key=lambda item: item["importance"] or 0,
    )
    print(
        f"    cek: {sample['title']} -> knowledge teratas "
        f"{top['label']} (IM={top['importance']}, LV={top['level']})"
    )
    dev_sample = next(
        item for item in occupations if item["id"] == "15-1252.00"
    )
    hot = sum(1 for item in dev_sample["technologies"] if item["hot"])
    print(f"    cek: {dev_sample['title']} -> {hot} hot technology")


if __name__ == "__main__":
    main()
