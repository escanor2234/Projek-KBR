"""Muat TBox + ABox O*NET ke Fuseki sebagai named graph urn:kbr:onet."""

from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from backend import fuseki  # noqa: E402
from backend.config import BASE  # noqa: E402

MERGED = BASE / "KBS-Curriculum" / "output" / "rdf" / "kb_onet_merged.ttl"


def main() -> None:
    if not fuseki.enabled():
        print("FUSEKI_URL belum diatur. Contoh: set FUSEKI_URL=http://127.0.0.1:3030")
        raise SystemExit(1)
    if not MERGED.exists():
        print(f"Berkas tidak ditemukan: {MERGED}")
        raise SystemExit(1)
    ttl = MERGED.read_text(encoding="utf-8")
    fuseki.push_graph("urn:kbr:onet", ttl)
    print(f"OK  {MERGED.name} -> urn:kbr:onet ({len(ttl) / 1024:.0f} KB)")


if __name__ == "__main__":
    main()
