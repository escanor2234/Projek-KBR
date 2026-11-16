from __future__ import annotations

import argparse
import json
from pathlib import Path

from .extract import extract_pdf
from .mapping import suggest
from .reasoning import evaluate


def main() -> None:
    parser = argparse.ArgumentParser(description="Evaluasi kurikulum dari PDF (demo CLI).")
    parser.add_argument("pdf", type=Path)
    parser.add_argument("--role", default="15-1252.00")
    parser.add_argument("--profile", default="ProfilInformatika2024")
    parser.add_argument("--degree", default="DegreeS1")
    parser.add_argument("--threshold", type=float, default=0.65)
    parser.add_argument("--out", type=Path, default=None)
    args = parser.parse_args()

    extraction = extract_pdf(args.pdf)
    courses = extraction["courses"]
    print(f"PDF: {extraction['pages']} halaman, {len(courses)} mata kuliah")

    suggestions = suggest(courses, args.role)
    accepted = [s for s in suggestions if s["score"] >= args.threshold]
    for s in suggestions:
        s["status"] = "Accepted" if s["score"] >= args.threshold else "PendingReview"
    for s in accepted:
        s["status"] = "Accepted"
    print(f"Usulan pemetaan: {len(suggestions)} | diterima otomatis: {len(accepted)}")

    analysis = {
        "programName": args.pdf.stem,
        "profile": args.profile,
        "degree": args.degree,
        "courses": courses,
        "mappings": suggestions,
    }
    result = evaluate(analysis, args.role)
    result.pop("_ttl", None)
    print(json.dumps({
        "role": result["role"],
        "verdict": result["verdict"],
        "metrics": result["metrics"],
        "warnings": result["warnings"],
        "gaps": len(result["gaps"]),
        "topGaps": [
            {"label": g["label"], "status": g["status"], "importance": g["importance"]}
            for g in result["gaps"][:5]
        ],
    }, ensure_ascii=False, indent=2))

    if args.out:
        args.out.write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
        print("hasil:", args.out)


if __name__ == "__main__":
    main()
