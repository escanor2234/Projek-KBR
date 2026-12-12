"""Util teks ringan untuk pencocokan leksikal task/tool.

Pencocokan ini hanya menghasilkan kandidat, bukan bukti cakupan. Bukti utama
berasal dari ontologi (task -> DWA/GWA -> kompetensi). Glosarium bilingual
membantu bila masukan pengguna berbahasa Indonesia sedangkan label O*NET
berbahasa Inggris.
"""

from __future__ import annotations

import re
import unicodedata

STOPWORDS = {
    "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "in",
    "into", "is", "it", "of", "on", "or", "that", "the", "their", "to",
    "using", "with", "dan", "atau", "di", "ke", "dari", "pada", "untuk",
    "yang", "dengan", "serta", "ini", "itu", "adalah", "secara", "dalam",
    "sebagai", "akan", "dapat", "juga", "agar", "oleh", "berbagai",
    "melalui",
}

GENERIC = {
    "ability", "abilities", "basic", "competence", "competences", "concept",
    "concepts", "general", "knowledge", "method", "methods", "practice",
    "practices", "principle", "principles", "process", "processes", "skill",
    "skills", "technique", "techniques", "work", "working", "kemampuan",
    "keterampilan", "pengetahuan", "dasar", "umum", "konsep", "prinsip",
    "metode", "praktik", "proses", "teknik", "kerja",
}

# Inggris -> Indonesia (subset glosarium frontend A; cukup untuk istilah TI).
BILINGUAL: dict[str, list[str]] = {
    "accounting": ["akuntansi"],
    "analysis": ["analisis", "menganalisis"],
    "analyze": ["analisis", "menganalisis"],
    "assessment": ["asesmen", "penilaian"],
    "communication": ["komunikasi"],
    "computer": ["komputer", "komputasi"],
    "control": ["kendali", "pengendalian"],
    "database": ["basis", "pangkalan", "basisdata"],
    "design": ["desain", "perancangan", "rancangan"],
    "engineering": ["rekayasa", "teknik"],
    "evaluation": ["evaluasi"],
    "information": ["informasi"],
    "language": ["bahasa"],
    "learning": ["pembelajaran", "belajar"],
    "management": ["manajemen", "pengelolaan"],
    "mathematics": ["matematika"],
    "math": ["matematika"],
    "monitoring": ["pemantauan", "memantau"],
    "network": ["jaringan"],
    "operation": ["operasi", "pengoperasian"],
    "operations": ["operasi", "pengoperasian"],
    "problem": ["masalah", "permasalahan"],
    "processing": ["pengolahan"],
    "programming": ["pemrograman", "program", "koding", "coding"],
    "quality": ["mutu", "kualitas"],
    "reading": ["membaca", "bacaan"],
    "science": ["sains", "ilmu"],
    "security": ["keamanan"],
    "software": ["perangkat", "piranti", "lunak"],
    "solving": ["pemecahan", "penyelesaian", "memecahkan"],
    "system": ["sistem"],
    "technology": ["teknologi"],
    "thinking": ["berpikir", "pemikiran"],
    "troubleshooting": ["penelusuran", "masalah"],
    "data": ["data"],
    "visualization": ["visualisasi"],
    "write": ["menulis", "tulis"],
    "writing": ["menulis", "tulis"],
}

_INVERSE: dict[str, list[str]] = {}
for _en, _trs in BILINGUAL.items():
    for _t in _trs:
        for _tok in _t.split():
            _INVERSE.setdefault(_tok, []).append(_en)


def _normalize(value: str) -> str:
    return (
        unicodedata.normalize("NFKD", value)
        .encode("ascii", "ignore")
        .decode("ascii")
        .lower()
    )


def _singularize(token: str) -> str:
    if (
        len(token) > 4
        and token.endswith("s")
        and not re.search(r"(ss|us|is|as|os|ics)$", token)
    ):
        return token[:-1]
    return token


def _expand(token: str) -> set[str]:
    expanded = {token}
    for translation in BILINGUAL.get(token, []):
        for part in base_tokens(translation):
            expanded.add(part)
    for english in _INVERSE.get(token, []):
        expanded.add(english)
    return expanded


def base_tokens(value: str) -> list[str]:
    text = re.sub(r"[^a-z0-9]+", " ", _normalize(value)).strip()
    out: list[str] = []
    for token in text.split():
        token = _singularize(token)
        if len(token) <= 2:
            continue
        if token in STOPWORDS or token in GENERIC:
            continue
        out.append(token)
    return out


def token_set(value: str) -> set[str]:
    out: set[str] = set()
    for token in base_tokens(value):
        out.update(_expand(token))
    return out


def overlap_ratio(text: str, candidate: str) -> float:
    """Rasio token teks yang muncul pada kandidat (termasuk glosarium)."""
    t = token_set(text)
    if not t:
        return 0.0
    c = token_set(candidate)
    hits = sum(1 for tok in t if tok in c)
    return hits / len(t)


def best_match(text: str, labels: list[str], threshold: float = 0.5) -> tuple[int, float] | None:
    """Indeks label dengan skor tertinggi bila >= threshold."""
    best: tuple[int, float] | None = None
    for index, label in enumerate(labels):
        score = overlap_ratio(text, label)
        if score > 0 and (best is None or score > best[1]):
            best = (index, score)
    if best is not None and best[1] >= threshold:
        return best
    return None


NEGATION_PATTERNS = [
    r"\btidak\b", r"\bbelum\b", r"\bbukan\b", r"\btanpa\b", r"\bkurang\b",
    r"\bnever\b", r"\bnot\b", r"\bwithout\b", r"\bno\b",
]


def has_negation(text: str) -> bool:
    normalized = _normalize(text)
    return any(re.search(pattern, normalized) for pattern in NEGATION_PATTERNS)


def local_name(iri: str) -> str:
    """Nama lokal IRI (mis. http://...#task-968 -> task-968)."""
    return iri.rstrip("#/").rsplit("#", 1)[-1].rsplit("/", 1)[-1]
