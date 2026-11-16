from __future__ import annotations

import json
from datetime import datetime
from pathlib import Path

from flask import Flask, jsonify, request
from flask_cors import CORS
from werkzeug.utils import secure_filename

from . import store
from . import fuseki
from .config import DEGREE_LEVELS, POLICY, PROFILES
from .extract import extract_pdf
from .mapping import suggest
from .reasoning import evaluate
from .report import build_report

app = Flask(__name__)
CORS(app)
app.config["MAX_CONTENT_LENGTH"] = 60 * 1024 * 1024
POLICY_PATH = Path(__file__).resolve().parent.parent / "policy.json"


def _json_error(message: str, code: int = 400):
    return jsonify({"error": message}), code


@app.get("/api/health")
def health():
    return jsonify({"ok": True, "engine": "swrl-pellet", "version": "0.3.0"})


@app.get("/api/profiles")
def profiles():
    return jsonify([
        {
            "id": pid,
            "label": data["label"],
            "degree": data["degree"],
            "roles": data["roles"],
        }
        for pid, data in PROFILES.items()
    ])


@app.get("/api/policy")
def get_policy():
    return jsonify(POLICY)


@app.put("/api/policy")
def put_policy():
    payload = request.get_json(silent=True) or {}
    allowed = {"wcrTarget", "ucrTarget", "htciTarget", "daiTarget", "maxCriticalGap",
               "autoAcceptMin", "pendingMin"}
    unknown = set(payload) - allowed
    if unknown:
        return _json_error(f"Kunci tidak dikenal: {', '.join(sorted(unknown))}.")
    for key, value in payload.items():
        if not isinstance(value, (int, float)):
            return _json_error(f"{key} harus berupa angka.")
        POLICY[key] = value
    POLICY_PATH.write_text(json.dumps(POLICY, indent=2), encoding="utf-8")
    return jsonify(POLICY)


@app.post("/api/analyses")
def create_analysis():
    if "file" not in request.files:
        return _json_error("Berkas PDF wajib diunggah.")
    upload = request.files["file"]
    if not upload.filename.lower().endswith(".pdf"):
        return _json_error("Format harus PDF.")
    analysis_id_seed = secure_filename(upload.filename)
    tmp = Path(app.instance_path) / "uploads"
    tmp.mkdir(parents=True, exist_ok=True)
    path = tmp / analysis_id_seed
    upload.save(path)
    try:
        extraction = extract_pdf(path)
    except Exception as exc:  # noqa: BLE001
        return _json_error(f"Ekstraksi gagal: {exc}", 422)
    if not extraction["courses"]:
        return _json_error("Tidak ada mata kuliah yang terbaca. Periksa format PDF.", 422)
    profile = request.form.get("profile", "ProfilInformatika2024")
    degree = request.form.get("degree", DEGREE_LEVELS.get("S1", "DegreeS1"))
    meta = store.create(upload.filename, profile, degree, extraction)
    meta["adapter"] = extraction["adapter"]
    meta["sample"] = extraction["courses"][:3]
    return jsonify(meta), 201


@app.get("/api/analyses/<analysis_id>")
def get_analysis(analysis_id: str):
    data = store.get(analysis_id)
    if data is None:
        return _json_error("Analisis tidak ditemukan.", 404)
    return jsonify(data)


@app.put("/api/analyses/<analysis_id>/extraction")
def put_extraction(analysis_id: str):
    if store.get(analysis_id) is None:
        return _json_error("Analisis tidak ditemukan.", 404)
    payload = request.get_json(silent=True) or {}
    courses = payload.get("courses")
    if not isinstance(courses, list):
        return _json_error("courses harus berupa array.")
    store.save_courses(analysis_id, courses)
    return jsonify({"ok": True, "courses": len(courses)})


@app.post("/api/analyses/<analysis_id>/suggest")
def post_suggest(analysis_id: str):
    data = store.get(analysis_id)
    if data is None:
        return _json_error("Analisis tidak ditemukan.", 404)
    payload = request.get_json(silent=True) or {}
    role = payload.get("role")
    if not role:
        return _json_error("role wajib diisi.")
    suggestions = suggest(data.get("courses", []), role)
    accepted_min = float(POLICY.get("autoAcceptMin", 0.85))
    for item in suggestions:
        item["status"] = "Accepted" if item["score"] >= accepted_min else "PendingReview"
    store.save_mappings(analysis_id, suggestions)
    return jsonify({"role": role, "count": len(suggestions), "mappings": suggestions})


@app.put("/api/analyses/<analysis_id>/mappings")
def put_mappings(analysis_id: str):
    if store.get(analysis_id) is None:
        return _json_error("Analisis tidak ditemukan.", 404)
    payload = request.get_json(silent=True) or {}
    mappings = payload.get("mappings")
    if not isinstance(mappings, list):
        return _json_error("mappings harus berupa array.")
    for item in mappings:
        if item.get("status") not in {"Accepted", "Rejected", "PendingReview"}:
            return _json_error("status pemetaan tidak valid.")
    store.save_mappings(analysis_id, mappings)
    return jsonify({"ok": True, "mappings": len(mappings)})


@app.post("/api/analyses/<analysis_id>/runs")
def post_run(analysis_id: str):
    data = store.get(analysis_id)
    if data is None:
        return _json_error("Analisis tidak ditemukan.", 404)
    payload = request.get_json(silent=True) or {}
    roles = payload.get("roles") or PROFILES.get(
        data.get("profile"), PROFILES["ProfilInformatika2024"]
    )["roles"][:1]
    results = []
    for role in roles:
        mappings = data.get("mappings") or []
        relevant = mappings
        if not relevant:
            relevant = suggest(data.get("courses", []), role)
            for item in relevant:
                item["status"] = "Accepted" if item["score"] >= float(
                    POLICY.get("autoAcceptMin", 0.85)
                ) else "PendingReview"
        analysis = {
            "programName": data.get("file", "Kurikulum"),
            "profile": data.get("profile"),
            "degree": data.get("degree"),
            "courses": data.get("courses", []),
            "mappings": relevant,
        }
        result = evaluate(analysis, role)
        ttl = result.pop("_ttl", None)
        if ttl:
            try:
                fuseki.push_graph(f"urn:kbr:analysis:{analysis_id}:{role}", ttl)
            except Exception as exc:  # noqa: BLE001
                result["warnings"].append(f"Gagal menyimpan ke Fuseki: {exc}")
        result["report"] = build_report(analysis, result)
        store.save_run(analysis_id, role, result, result["report"])
        results.append({
            "role": role,
            "verdict": result["verdict"],
            "metrics": result["metrics"],
            "gaps": len(result["gaps"]),
        })
    return jsonify({"analysisId": analysis_id, "runs": results})


@app.get("/api/analyses/<analysis_id>/report")
def get_report(analysis_id: str):
    role = request.args.get("role")
    if not role:
        return _json_error("role wajib diisi.")
    report = store.report(analysis_id, role)
    if report is None:
        return _json_error("Laporan belum tersedia.", 404)
    return app.response_class(report, mimetype="text/markdown; charset=utf-8")


@app.get("/api/analyses/<analysis_id>/graph")
def get_graph(analysis_id: str):
    role = request.args.get("role")
    if not role:
        return _json_error("role wajib diisi.")
    if not fuseki.enabled():
        return _json_error("Fuseki tidak dikonfigurasi (set FUSEKI_URL).", 404)
    try:
        ttl = fuseki.export_graph(f"urn:kbr:analysis:{analysis_id}:{role}")
    except Exception as exc:  # noqa: BLE001
        return _json_error(f"Graph tidak ditemukan: {exc}", 404)
    return app.response_class(ttl, mimetype="text/turtle; charset=utf-8")


@app.post("/evaluate")
@app.post("/api/evaluate")
def legacy_evaluate():
    payload = request.get_json(silent=True) or {}
    role = payload.get("occupationId")
    curriculum = payload.get("curriculum") or {}
    if not role or not curriculum.get("courses"):
        return _json_error("occupationId dan curriculum.courses wajib diisi.")
    courses = []
    for i, c in enumerate(curriculum["courses"], 1):
        text = " ".join(str(c.get(k, "")) for k in ("cpl", "cpmk", "rps", "materials", "assessment"))
        courses.append({
            "id": c.get("id") or f"MK-{i}",
            "code": c.get("id") or f"MK-{i}",
            "name": c.get("name", f"Mata kuliah {i}"),
            "sks": int(c.get("sks") or 0),
            "page": None,
            "cpl": c.get("cpl", ""),
            "cpmk": c.get("cpmk", ""),
            "materi": c.get("materials") or c.get("rps", ""),
            "rps": c.get("rps", ""),
            "praktikum": "praktikum" if "praktikum" in text.lower() else "",
            "assessment": c.get("assessment", ""),
            "quote": c.get("cpmk", ""),
        })
    mappings = suggest(courses, role)
    for item in mappings:
        item["status"] = "Accepted" if item["score"] >= float(
            POLICY.get("autoAcceptMin", 0.85)
        ) else "PendingReview"
    analysis = {
        "programName": curriculum.get("programName", "Kurikulum"),
        "profile": payload.get("profile", "ProfilInformatika2024"),
        "degree": payload.get("degree", "DegreeS1"),
        "courses": courses,
        "mappings": mappings,
    }
    result = evaluate(analysis, role)
    ttl = result.pop("_ttl", None)
    if ttl:
        try:
            fuseki.push_graph(f"urn:kbr:evaluate:{datetime.utcnow().strftime('%Y%m%d%H%M%S')}", ttl)
        except Exception:
            pass
    report = build_report(analysis, result)
    return jsonify({
        "reportMarkdown": report,
        "meta": {
            "engine": "api",
            "generatedAt": datetime.utcnow().isoformat() + "Z",
            "warnings": result["warnings"],
            "result": result,
        },
    })


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=8000, debug=True)
