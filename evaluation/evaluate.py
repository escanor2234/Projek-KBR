from __future__ import annotations

import argparse
import csv
import json
from pathlib import Path

ROLE = "15-1252.00"


def load_template(path: Path) -> list[dict]:
    with path.open(encoding="utf-8", newline="") as handle:
        return list(csv.DictReader(handle))


def main() -> None:
    parser = argparse.ArgumentParser(description="Evaluasi pemetaan dan status terhadap ground truth.")
    parser.add_argument("ground_truth", type=Path)
    parser.add_argument("--run", type=Path, required=True, help="runs/<role>.json")
    parser.add_argument("--threshold", type=float, default=0.85)
    args = parser.parse_args()

    rows = [r for r in load_template(args.ground_truth) if r.get("decision", "").strip()]
    run = json.loads(args.run.read_text(encoding="utf-8"))
    status_by_element = {a["elementId"]: a["status"] for a in run.get("assessments", [])}

    tp = fp = fn = tn = 0
    status_ok = status_total = 0
    details = []
    for row in rows:
        predicted = float(row["score"]) >= args.threshold
        truth = row["decision"].strip().lower() == "accept"
        if predicted and truth:
            tp += 1
        elif predicted and not truth:
            fp += 1
        elif not predicted and truth:
            fn += 1
        else:
            tn += 1
        expected = row.get("status_expected", "").strip()
        if expected:
            actual = status_by_element.get(row["element_id"])
            status_total += 1
            if actual == expected:
                status_ok += 1
            details.append({
                "elementId": row["element_id"],
                "expected": expected,
                "actual": actual,
                "match": actual == expected,
            })

    precision = tp / (tp + fp) if tp + fp else None
    recall = tp / (tp + fn) if tp + fn else None
    result = {
        "labeled_pairs": len(rows),
        "mapping": {
            "tp": tp, "fp": fp, "fn": fn, "tn": tn,
            "precision": round(precision, 4) if precision is not None else None,
            "recall": round(recall, 4) if recall is not None else None,
        },
        "status": {
            "compared": status_total,
            "match": status_ok,
            "agreement": round(status_ok / status_total, 4) if status_total else None,
            "details": details,
        },
    }
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
