from __future__ import annotations

import json
import uuid
from datetime import datetime, timezone
from pathlib import Path

from .config import ANALYSES


def _now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def _dir(analysis_id: str) -> Path:
    return ANALYSES / analysis_id


def create(file_name: str, profile: str, degree: str, extraction: dict) -> dict:
    analysis_id = "an-" + datetime.now().strftime("%Y%m%d") + "-" + uuid.uuid4().hex[:6]
    folder = _dir(analysis_id)
    folder.mkdir(parents=True, exist_ok=True)
    meta = {
        "analysisId": analysis_id,
        "file": file_name,
        "profile": profile,
        "degree": degree,
        "createdAt": _now(),
        "status": "extracted",
        "pages": extraction.get("pages"),
        "courses": len(extraction.get("courses", [])),
        "adapter": extraction.get("adapter"),
    }
    (folder / "meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")
    (folder / "courses.json").write_text(
        json.dumps(extraction.get("courses", []), ensure_ascii=False, indent=2), encoding="utf-8"
    )
    return meta


def get(analysis_id: str) -> dict | None:
    folder = _dir(analysis_id)
    if not folder.exists():
        return None
    meta = json.loads((folder / "meta.json").read_text(encoding="utf-8"))
    courses_path = folder / "courses.json"
    if courses_path.exists():
        meta["courses"] = json.loads(courses_path.read_text(encoding="utf-8"))
    mappings_path = folder / "mappings.json"
    if mappings_path.exists():
        meta["mappings"] = json.loads(mappings_path.read_text(encoding="utf-8"))
    runs_dir = folder / "runs"
    if runs_dir.exists():
        meta["runs"] = {
            p.stem: json.loads(p.read_text(encoding="utf-8")) for p in sorted(runs_dir.glob("*.json"))
        }
    return meta


def save_courses(analysis_id: str, courses: list[dict]) -> None:
    folder = _dir(analysis_id)
    (folder / "courses.json").write_text(json.dumps(courses, ensure_ascii=False, indent=2), encoding="utf-8")
    meta = json.loads((folder / "meta.json").read_text(encoding="utf-8"))
    meta["status"] = "reviewed"
    meta["courses"] = len(courses)
    (folder / "meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")


def save_mappings(analysis_id: str, mappings: list[dict]) -> None:
    folder = _dir(analysis_id)
    (folder / "mappings.json").write_text(
        json.dumps(mappings, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    meta = json.loads((folder / "meta.json").read_text(encoding="utf-8"))
    meta["status"] = "mapped"
    meta["mappings"] = len(mappings)
    (folder / "meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8")


def save_run(analysis_id: str, role: str, result: dict, report: str) -> None:
    folder = _dir(analysis_id) / "runs"
    folder.mkdir(parents=True, exist_ok=True)
    (folder / f"{role}.json").write_text(
        json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    (folder / f"{role}.md").write_text(report, encoding="utf-8")
    meta = json.loads((_dir(analysis_id) / "meta.json").read_text(encoding="utf-8"))
    meta["status"] = "evaluated"
    ( _dir(analysis_id) / "meta.json").write_text(
        json.dumps(meta, ensure_ascii=False, indent=2), encoding="utf-8"
    )


def report(analysis_id: str, role: str) -> str | None:
    path = _dir(analysis_id) / "runs" / f"{role}.md"
    return path.read_text(encoding="utf-8") if path.exists() else None
