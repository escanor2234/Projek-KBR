from __future__ import annotations

import re
from pathlib import Path

import pymupdf

COURSE_RE = re.compile(
    r"Kode MK:\s*(?P<code>[A-Z0-9]+)\s*"
    r"Nama MK:\s*(?P<name>.+?)\s*"
    r"SKS\s*(?P<sks>\d+)\s*"
    r"(?P<body>.*?)(?=\nKode MK:|\Z)",
    re.S,
)
CPMK_RE = re.compile(
    r"CPMK\s*-\s*\d+\s*:\s*(.+?)(?=CPMK\s*-\s*\d+\s*:|Bahan Kajian|Sub Capaian|Kode MK:|\Z)",
    re.S,
)
MATERI_RE = re.compile(r"Bahan Kajian:\s*(.+?)(?=\nSub Capaian|\nCPMK-|\Z)", re.S)


def _clean(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip()


def _page_index(pages: list[str]) -> list[tuple[int, int]]:
    """Return (start, page_number) for each page in the concatenated text."""
    spans = []
    pos = 0
    for i, page in enumerate(pages, 1):
        spans.append((pos, i))
        pos += len(page) + 1
    return spans


def _page_of(spans: list[tuple[int, int]], offset: int) -> int:
    page = 1
    for start, number in spans:
        if offset >= start:
            page = number
        else:
            break
    return page


def extract_tif(path: Path) -> dict:
    doc = pymupdf.open(path)
    pages = []
    for page in doc:
        pages.append(page.get_text("text"))
    doc.close()
    full = "\n".join(pages)
    spans = _page_index(pages)

    courses = []
    best = {}
    for m in COURSE_RE.finditer(full):
        name = _clean(m.group("name"))
        body = m.group("body")
        cpmk = [_clean(x) for x in CPMK_RE.findall(body)]
        materi_match = MATERI_RE.search(body)
        materi = _clean(materi_match.group(1)) if materi_match else ""
        page = _page_of(spans, m.start())
        assessment = "asesmen" if re.search(r"asesmen|ujian|tugas|proyek", body, re.I) else ""
        practicum = "praktikum" if re.search(r"praktikum|lab", body, re.I) else ""
        course = {
            "id": f"{m.group('code')}-{len(courses) + 1}",
            "code": m.group("code"),
            "name": name,
            "sks": int(m.group("sks")),
            "page": page,
            "cpl": "",
            "cpmk": "\n".join(cpmk),
            "materi": materi,
            "rps": materi,
            "praktikum": practicum,
            "assessment": assessment,
            "quote": cpmk[0] if cpmk else name,
        }
        code = course["code"]
        previous = best.get(code)
        if previous is None or len(course["cpmk"]) + len(course["materi"]) > len(
            previous["cpmk"]
        ) + len(previous["materi"]):
            best[code] = course
    courses = list(best.values())
    return {
        "file": path.name,
        "pages": len(pages),
        "adapter": "tif",
        "courses": courses,
        "pageText": pages,
    }


def extract_generic(path: Path) -> dict:
    doc = pymupdf.open(path)
    pages = [page.get_text("text") for page in doc]
    doc.close()
    courses = []
    for i, text in enumerate(pages, 1):
        lines = [x.strip() for x in text.splitlines() if x.strip()]
        cpmk = [x for x in lines if x.upper().startswith("CPMK")]
        if not cpmk:
            continue
        title = lines[0][:120]
        courses.append(
            {
                "id": f"MK-{i}",
                "code": f"MK-{i}",
                "name": title,
                "sks": 0,
                "page": i,
                "cpl": "",
                "cpmk": "\n".join(cpmk),
                "materi": "",
                "rps": "",
                "praktikum": "praktikum" if re.search("praktikum|lab", text, re.I) else "",
                "assessment": "asesmen" if re.search("asesmen|ujian|tugas", text, re.I) else "",
                "quote": cpmk[0],
            }
        )
    return {
        "file": path.name,
        "pages": len(pages),
        "adapter": "generic",
        "courses": courses,
        "pageText": pages,
    }


def extract_pdf(path: str | Path) -> dict:
    path = Path(path)
    if not path.exists():
        raise FileNotFoundError(path)
    doc = pymupdf.open(path)
    text = "".join(page.get_text("text") for page in doc)
    doc.close()
    if "Kode MK:" in text and "CPMK" in text:
        return extract_tif(path)
    return extract_generic(path)
