"""Klien SPARQL untuk Apache Jena Fuseki.

Query disimpan sebagai file ``.rq`` di ``src/sparql``. Penanda
``# {{OCCUPATION}}`` diganti dengan ``VALUES ?occCode { "..." }`` bila
sebuah pekerjaan dipilih, atau dibiarkan kosong untuk semua pekerjaan.
"""

from __future__ import annotations

import os
import re
from pathlib import Path

import httpx

QUERY_DIR = Path(__file__).resolve().parent / "sparql"
DEFAULT_URL = "http://127.0.0.1:3030/onet"
OCCUPATION_RE = re.compile(r"^\d{2}-\d{4}\.\d{2}$")
PARAM_MARKER = "# {{OCCUPATION}}"

QUERIES = {
    "occupations": {
        "title": "Daftar pekerjaan",
        "description": "40 pekerjaan teknologi O*NET beserta kode dan deskripsi.",
        "param": False,
    },
    "competencies": {
        "title": "Kompetensi IM/LV",
        "description": "Essential Skill, Transferable Skill, Knowledge, Ability, dan Work Activity dengan Importance dan Level.",
        "param": True,
    },
    "tasks": {
        "title": "Task dan relevansi",
        "description": "Task pekerjaan beserta Importance (IM) dan Relevance of Task (RT).",
        "param": True,
    },
    "task_frequency": {
        "title": "Frekuensi task",
        "description": "Distribusi Frequency of Task (FT) per task.",
        "param": True,
    },
    "workstyles": {
        "title": "Work style",
        "description": "Work Style beserta Distinctiveness Rank (DR) dan Work Styles Impact (WI).",
        "param": True,
    },
    "workcontexts": {
        "title": "Work context",
        "description": "Kondisi kerja (Work Context) beserta Context (CX).",
        "param": True,
    },
    "software": {
        "title": "Software dan hot technology",
        "description": "Software yang dipakai pekerjaan, flag hot technology, dan in-demand.",
        "param": True,
    },
    "gaps": {
        "title": "Gap kritis",
        "description": "Elemen Importance >= 4 yang belum dicakup course target.",
        "param": True,
    },
    "depth": {
        "title": "Kedalaman course",
        "description": "Level course dibanding Level O*NET untuk elemen yang dicakup.",
        "param": True,
    },
    "occupation_assessments": {
        "title": "Elemen IM/LV + IRI",
        "description": "Seluruh elemen IM/LV pekerjaan beserta IRI elemennya untuk membangun fragmen ABox.",
        "param": True,
    },
    "task_bridge": {
        "title": "Task -> elemen",
        "description": "Elemen yang didemonstrasikan task melalui DWA/GWA dan relatedToWorkActivity.",
        "param": True,
    },
}


class SparqlError(RuntimeError):
    """Kesalahan saat memanggil Fuseki."""


class SparqlClient:
    def __init__(self, url: str | None = None, timeout: float = 120.0):
        self.url = (url or os.environ.get("FUSEKI_URL") or DEFAULT_URL).rstrip("/")
        self.timeout = timeout

    def query_text(self, name: str, occupation: str | None = None) -> str:
        if name not in QUERIES:
            raise SparqlError(f"Query tidak dikenal: {name}")
        path = QUERY_DIR / f"{name}.rq"
        if not path.is_file():
            raise SparqlError(f"File query tidak ditemukan: {path.name}")
        text = path.read_text(encoding="utf-8")
        if occupation:
            if not OCCUPATION_RE.match(occupation):
                raise SparqlError(f"Kode pekerjaan tidak valid: {occupation}")
            replacement = f'VALUES ?occCode {{ "{occupation}" }}'
        else:
            replacement = ""
        return text.replace(PARAM_MARKER, replacement)

    def run(self, name: str, occupation: str | None = None) -> dict:
        query = self.query_text(name, occupation)
        try:
            response = httpx.post(
                f"{self.url}/sparql",
                data={"query": query},
                headers={"Accept": "application/sparql-results+json"},
                timeout=self.timeout,
            )
        except httpx.HTTPError as exc:
            raise SparqlError(f"Fuseki tidak dapat dihubungi: {exc}") from exc
        if response.status_code != 200:
            raise SparqlError(
                f"Fuseki mengembalikan HTTP {response.status_code}: {response.text[:400]}"
            )
        return response.json()

    def table(self, name: str, occupation: str | None = None) -> dict:
        payload = self.run(name, occupation)
        variables = payload.get("head", {}).get("vars", [])
        bindings = payload.get("results", {}).get("bindings", [])
        rows = []
        for binding in bindings:
            rows.append([
                binding.get(variable, {}).get("value", "")
                for variable in variables
            ])
        return {
            "name": name,
            "query": self.query_text(name, occupation),
            "variables": variables,
            "rows": rows,
            "rowCount": len(rows),
        }

    def records(self, name: str, occupation: str | None = None) -> list[dict[str, str]]:
        """Kembalikan hasil query sebagai daftar kamus variabel -> nilai."""
        payload = self.run(name, occupation)
        variables = payload.get("head", {}).get("vars", [])
        return [
            {
                variable: binding.get(variable, {}).get("value", "")
                for variable in variables
            }
            for binding in payload.get("results", {}).get("bindings", [])
        ]

    def status(self) -> dict:
        try:
            response = httpx.get(
                f"{self.url}/sparql",
                params={"query": "ASK {}"},
                headers={"Accept": "application/sparql-results+json"},
                timeout=5,
            )
            online = response.status_code == 200
            message = "Fuseki terhubung" if online else f"Fuseki HTTP {response.status_code}"
        except httpx.HTTPError as exc:
            online = False
            message = f"Fuseki offline: {exc}"
        return {"online": online, "url": self.url, "message": message}

    def catalog(self) -> list[dict]:
        return [
            {
                "name": name,
                "title": meta["title"],
                "description": meta["description"],
                "param": meta["param"],
                "query": self.query_text(name),
            }
            for name, meta in QUERIES.items()
        ]
