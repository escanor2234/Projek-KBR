r"""Bangun 1 slide presentasi 16:9 mengikuti gaya Projek_KBR_Ontologi_SROIQ_1slide.pptx.

Keluaran: presentasi/Projek_KBR_Presentasi_v2.pptx

Jalankan:
    .\.venv\Scripts\python.exe scripts\build_slide_v2.py
"""

from pathlib import Path

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.oxml.ns import qn
from pptx.oxml.xmlchemy import OxmlElement
from pptx.util import Inches, Pt

ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "presentasi"
OUT_FILE = OUT_DIR / "Projek_KBR_Presentasi_v2.pptx"

# Palet warna (selaras dengan Projek_KBR_Ontologi_SROIQ_1slide.pptx)
NAVY = RGBColor(0x14, 0x30, 0x4F)
NAVY_SOFT = RGBColor(0x24, 0x47, 0x6B)
TEAL = RGBColor(0x1F, 0x7A, 0x8C)
TEAL_DARK = RGBColor(0x14, 0x5C, 0x69)
AMBER = RGBColor(0xB5, 0x6D, 0x0F)
AMBER_LINE = RGBColor(0xE1, 0xA1, 0x40)
AMBER_LIGHT = RGBColor(0xFD, 0xF4, 0xE3)
CARD = RGBColor(0xF4, 0xF6, 0xF9)
CARD_LINE = RGBColor(0xD2, 0xD9, 0xE2)
INK = RGBColor(0x1B, 0x1F, 0x24)
MUTED = RGBColor(0x54, 0x5F, 0x6D)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
PALE = RGBColor(0xC9, 0xD6, 0xE4)
ROW_ALT = RGBColor(0xF8, 0xFA, 0xFC)

FONT = "Calibri"
MONO = "Consolas"

SLIDE_W, SLIDE_H = 13.333, 7.5
M = 0.30
TITLE_Y, TITLE_H = 0.22, 0.90

BODY_Y = 1.24
ROW1_H = 2.74
ROW2_Y = 4.08
ROW2_H = 2.60
FOOT_Y, FOOT_H = 6.78, 0.52

C1_X, C1_W = 0.30, 3.88
C2_X, C2_W = 4.28, 4.18
C3_X, C3_W = 8.56, 4.47


def add_shape(
    slide,
    x,
    y,
    w,
    h,
    fill=None,
    line=None,
    line_w=0.75,
    shape=MSO_SHAPE.ROUNDED_RECTANGLE,
    radius=0.05,
):
    shp = slide.shapes.add_shape(shape, Inches(x), Inches(y), Inches(w), Inches(h))
    shp.shadow.inherit = False
    if fill is None:
        shp.fill.background()
    else:
        shp.fill.solid()
        shp.fill.fore_color.rgb = fill
    if line is None:
        shp.line.fill.background()
    else:
        shp.line.color.rgb = line
        shp.line.width = Pt(line_w)
    if shape == MSO_SHAPE.ROUNDED_RECTANGLE:
        try:
            shp.adjustments[0] = radius
        except Exception:
            pass
    return shp


def add_text(slide, x, y, w, h, lines, margin=0.04, anchor=MSO_ANCHOR.TOP):
    box = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = box.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = anchor
    tf.margin_left = Inches(margin)
    tf.margin_right = Inches(margin)
    tf.margin_top = Inches(margin * 0.5)
    tf.margin_bottom = Inches(margin * 0.5)
    for i, item in enumerate(lines):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = item.get("align", PP_ALIGN.LEFT)
        p.space_after = Pt(item.get("space_after", 2))
        p.line_spacing = item.get("line_spacing", 1.08)
        if "runs" in item:
            for text, style in item["runs"]:
                r = p.add_run()
                r.text = text
                r.font.name = style.get("font", FONT)
                r.font.size = Pt(style.get("size", item.get("size", 8.5)))
                r.font.bold = style.get("bold", False)
                r.font.italic = style.get("italic", False)
                r.font.color.rgb = style.get("color", INK)
        else:
            r = p.add_run()
            r.text = item["text"]
            r.font.name = item.get("font", FONT)
            r.font.size = Pt(item.get("size", 8.5))
            r.font.bold = item.get("bold", False)
            r.font.italic = item.get("italic", False)
            r.font.color.rgb = item.get("color", INK)
    return box


def card(slide, x, y, w, h, title, accent=NAVY_SOFT, fill=CARD, line=CARD_LINE, number=None):
    add_shape(slide, x, y, w, h, fill=fill, line=line, line_w=0.85, radius=0.03)
    add_shape(slide, x + 0.14, y + 0.34, w - 0.28, 0.015, fill=line, shape=MSO_SHAPE.RECTANGLE)
    tx = x + 0.14
    if number is not None:
        add_shape(slide, x + 0.14, y + 0.08, 0.22, 0.22, fill=accent, shape=MSO_SHAPE.OVAL)
        add_text(
            slide,
            x + 0.14,
            y + 0.07,
            0.22,
            0.22,
            [{"text": str(number), "size": 7.5, "bold": True, "color": WHITE, "align": PP_ALIGN.CENTER, "space_after": 0}],
            margin=0,
            anchor=MSO_ANCHOR.MIDDLE,
        )
        tx += 0.28
    add_text(
        slide,
        tx,
        y + 0.075,
        w - (tx - x) - 0.12,
        0.24,
        [{"text": title, "size": 9.2, "bold": True, "color": accent, "space_after": 0}],
        margin=0,
    )


def set_cell_border(cell, bottom="D2D9E2", top=None, left=None, right=None, w="6350"):
    tcPr = cell._tc.get_or_add_tcPr()
    for tag, color in [("lnL", left), ("lnR", right), ("lnT", top), ("lnB", bottom)]:
        for old in tcPr.findall(qn(f"a:{tag}")):
            tcPr.remove(old)
        ln = OxmlElement(f"a:{tag}")
        if color is None:
            ln.append(OxmlElement("a:noFill"))
        else:
            ln.set("w", w)
            sf = OxmlElement("a:solidFill")
            srgb = OxmlElement("a:srgbClr")
            srgb.set("val", color)
            sf.append(srgb)
            ln.append(sf)
        tcPr.append(ln)


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    prs = Presentation()
    prs.slide_width = Inches(SLIDE_W)
    prs.slide_height = Inches(SLIDE_H)
    slide = prs.slides.add_slide(prs.slide_layouts[6])

    # --- Header ----------------------------------------------------------------
    add_shape(slide, M, TITLE_Y, SLIDE_W - 2 * M, TITLE_H, fill=NAVY, shape=MSO_SHAPE.RECTANGLE)
    add_shape(slide, M, TITLE_Y + TITLE_H - 0.045, SLIDE_W - 2 * M, 0.045, fill=AMBER_LINE, shape=MSO_SHAPE.RECTANGLE)
    add_text(
        slide,
        M + 0.20,
        TITLE_Y + 0.09,
        SLIDE_W - 2 * M - 0.40,
        TITLE_H - 0.16,
        [
            {
                "text": "Sistem Pakar Evaluasi Keselarasan Kurikulum — Ontologi SROIQ(D) + SWRL",
                "size": 20.5,
                "bold": True,
                "color": WHITE,
                "space_after": 3,
            },
            {
                "runs": [
                    ("Task mandatory: ", {"bold": True, "color": AMBER_LINE}),
                    ("menilai kesiapan modul kuliah terhadap kebutuhan profesi IT O*NET", {"color": PALE}),
                    ("   ·   Ambang relevansi: ", {"bold": True, "color": AMBER_LINE}),
                    ("Importance ≥ 3,0 (50–82 kompetensi/profesi)", {"color": PALE}),
                    ("   ·   Fuseki · Pellet · FastAPI · React", {"color": PALE}),
                ],
                "size": 8.3,
                "space_after": 0,
            },
        ],
        margin=0.02,
    )

    # --- Kartu 1: Task yang Diselesaikan ---------------------------------------
    card(slide, C1_X, BODY_Y, C1_W, ROW1_H, "TASK YANG DISELESAIKAN (5 TASK)", accent=NAVY_SOFT, number=1)

    add_text(
        slide,
        C1_X + 0.14,
        BODY_Y + 0.40,
        C1_W - 0.28,
        0.34,
        [
            {
                "text": "Mengevaluasi keselarasan modul kuliah terhadap kebutuhan kompetensi, tugas, dan tools dunia kerja.",
                "size": 7.8,
                "bold": True,
                "color": NAVY,
                "space_after": 0,
            }
        ],
    )

    chips = ["MODUL (TASK · LEVEL · TOOLS)", "ONTOLOGI", "HASIL & SARAN"]
    chip_w = [1.46, 0.90, 1.06]
    cx = C1_X + 0.14
    for i, (label, cw) in enumerate(zip(chips, chip_w)):
        add_shape(slide, cx, BODY_Y + 0.78, cw, 0.25, fill=TEAL if i else NAVY, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.25)
        add_text(
            slide,
            cx,
            BODY_Y + 0.79,
            cw,
            0.22,
            [{"text": label, "size": 5.9, "bold": True, "color": WHITE, "align": PP_ALIGN.CENTER, "space_after": 0}],
            margin=0.01,
        )
        cx += cw
        if i < 2:
            add_text(
                slide,
                cx,
                BODY_Y + 0.81,
                0.10,
                0.18,
                [{"text": "▸", "size": 7, "bold": True, "color": TEAL, "align": PP_ALIGN.CENTER, "space_after": 0}],
                margin=0,
            )
            cx += 0.10

    tasks = [
        ("1", "Cakupan Berbobot (WCR) & Rata", "ukur kesesuaian modul berdasar bobot IM & tanpa bobot"),
        ("2", "Pemetaan Task → Kompetensi", "tarik Skill, Work Activity & Ability lewat DWA→IWA→GWA"),
        ("3", "Deteksi Gap Kedalaman & Kritis", "temukan level < target & kompetensi IM ≥ 4,0 yang kosong"),
        ("4", "Cek Tugas (R5) & Tools Wajib (R6)", "cocokkan tugas utama & software Hot/In-Demand"),
        ("5", "Rekomendasi Prioritas", "susun saran perbaikan High → Medium → Low bahasa awam"),
    ]
    y = BODY_Y + 1.12
    for num, head, detail in tasks:
        add_shape(slide, C1_X + 0.14, y + 0.02, 0.20, 0.20, fill=TEAL, shape=MSO_SHAPE.OVAL)
        add_text(
            slide,
            C1_X + 0.14,
            y + 0.015,
            0.20,
            0.20,
            [{"text": num, "size": 6.5, "bold": True, "color": WHITE, "align": PP_ALIGN.CENTER, "space_after": 0}],
            margin=0,
            anchor=MSO_ANCHOR.MIDDLE,
        )
        add_text(
            slide,
            C1_X + 0.38,
            y,
            C1_W - 0.50,
            0.30,
            [
                {
                    "runs": [(head + " — ", {"bold": True, "color": NAVY}), (detail, {"color": MUTED})],
                    "size": 7.3,
                    "space_after": 0,
                }
            ],
            margin=0.01,
        )
        y += 0.31

    # --- Kartu 2: Skala KB / Data ----------------------------------------------
    card(slide, C1_X, ROW2_Y, C1_W, ROW2_H, "KB — SKALA PENGETAHUAN O*NET", accent=NAVY_SOFT, number=2)

    stats = [
        ("40", "profesi IT O*NET", "kode 15-* & 11-3021"),
        ("50–82", "kompetensi / profesi", "tersaring IM ≥ 3,0"),
        ("837", "tugas pekerjaan", "IM, RT & tautan DWA"),
        ("6.715", "tautan software", "status Hot & In-Demand"),
        ("57 / 43", "Class / ObjProp", "plus 33 Datatype Prop"),
        ("Fuseki", "RDF/SPARQL + JSON", "graf & indeks cepat"),
    ]
    gw, gh = 1.16, 0.70
    for i, (val, label, sub) in enumerate(stats):
        gx = C1_X + 0.14 + (i % 3) * (gw + 0.06)
        gy = ROW2_Y + 0.44 + (i // 3) * 0.78
        add_shape(slide, gx, gy, gw, gh, fill=WHITE, line=CARD_LINE, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.08)
        add_text(
            slide,
            gx,
            gy + 0.03,
            gw,
            gh - 0.05,
            [
                {"text": val, "size": 13.5, "bold": True, "color": TEAL_DARK, "align": PP_ALIGN.CENTER, "space_after": 0},
                {"text": label, "size": 6.1, "bold": True, "color": NAVY, "align": PP_ALIGN.CENTER, "space_after": 0},
                {"text": sub, "size": 5.4, "color": MUTED, "align": PP_ALIGN.CENTER, "space_after": 0},
            ],
            margin=0.02,
        )

    add_text(
        slide,
        C1_X + 0.14,
        ROW2_Y + 2.02,
        C1_W - 0.28,
        0.50,
        [
            {
                "runs": [
                    ("Rantai Semantik: ", {"bold": True, "color": NAVY}),
                    (
                        "Task → mapsToDWA → DWA → isPartOf (transitif) → IWA → GWA → Skill, Ability & Work Activity.",
                        {"color": MUTED},
                    ),
                ],
                "size": 7.0,
                "space_after": 0,
            }
        ],
        margin=0.02,
    )

    # --- Kartu 3: SROIQ(D) -----------------------------------------------------
    card(slide, C2_X, BODY_Y, C2_W, ROW1_H + 0.10 + ROW2_H, "KB / ONTOLOGY ENGINEERING — SROIQ(D)", accent=TEAL, number=3)

    sroiq_rows = [
        ("S", "Transitive roles", [(":isPartOf", {}), (" & ", {}), (":hasPart", {}), (" transitif pada ", {}), ("OnetElement", {})]),
        ("R", "Hierarki & sifat", [("subPropertyOf", {}), (" · ", {}), ("Functional (4)", {}), (" · ", {}), ("propertyChainAxiom (2)", {})]),
        ("O", "Nominal", [("owl:hasValue", {}), (" {", {}), (":scale-IM", {}), ("}, {", {}), (":gwa-4.A.2.a.4", {}), ("} — individu khusus", {})]),
        ("I", "Inverse roles", [("hasOccupationalAssessment ↔ isOccupationalAssessmentOf", {}), (" · ", {}), ("isPartOf ↔ hasPart", {})]),
        ("Q", "Qualified card.", [("=1 assessesElement", {}), (" · ", {}), ("=1 usesScale", {}), (" · ", {}), ("=1 hasTaskType", {}), (" · ", {}), ("=1 coverageFor", {})]),
        ("D", "Datatypes", [("xsd:float", {}), (" · ", {}), ("boolean", {}), (" · ", {}), ("string", {}), (" — skor IM/LV/RT & flag Hot/In-Demand", {})]),
    ]

    row_h = 0.52
    tbl_y = BODY_Y + 0.43
    tbl_h = 0.28 + len(sroiq_rows) * row_h
    shp = slide.shapes.add_table(len(sroiq_rows) + 1, 3, Inches(C2_X + 0.12), Inches(tbl_y), Inches(C2_W - 0.24), Inches(tbl_h))
    tbl = shp.table
    tbl.first_row = False
    tbl.horz_banding = False
    tbl.columns[0].width = Inches(0.36)
    tbl.columns[1].width = Inches(1.10)
    tbl.columns[2].width = Inches(C2_W - 0.24 - 1.46)

    for c_idx, htext in enumerate(["", "Kemampuan", "Implementasi di Ontologi"]):
        cell = tbl.cell(0, c_idx)
        cell.fill.solid()
        cell.fill.fore_color.rgb = NAVY
        cell.vertical_anchor = MSO_ANCHOR.MIDDLE
        set_cell_border(cell, bottom="14304F")
        p = cell.text_frame.paragraphs[0]
        r = p.add_run()
        r.text = htext
        r.font.name = FONT
        r.font.size = Pt(7.5)
        r.font.bold = True
        r.font.color.rgb = WHITE

    for r_idx, (letter, cap, runs) in enumerate(sroiq_rows, start=1):
        bg = WHITE if r_idx % 2 == 1 else ROW_ALT
        c0 = tbl.cell(r_idx, 0)
        c0.fill.solid()
        c0.fill.fore_color.rgb = TEAL
        c0.vertical_anchor = MSO_ANCHOR.MIDDLE
        set_cell_border(c0, bottom="FFFFFF")
        p0 = c0.text_frame.paragraphs[0]
        p0.alignment = PP_ALIGN.CENTER
        r0 = p0.add_run()
        r0.text = letter
        r0.font.name = FONT
        r0.font.size = Pt(11)
        r0.font.bold = True
        r0.font.color.rgb = WHITE

        c1 = tbl.cell(r_idx, 1)
        c1.fill.solid()
        c1.fill.fore_color.rgb = bg
        c1.vertical_anchor = MSO_ANCHOR.MIDDLE
        set_cell_border(c1, bottom="E2E8F0")
        p1 = c1.text_frame.paragraphs[0]
        r1 = p1.add_run()
        r1.text = cap
        r1.font.name = FONT
        r1.font.size = Pt(7.6)
        r1.font.bold = True
        r1.font.color.rgb = NAVY

        c2 = tbl.cell(r_idx, 2)
        c2.fill.solid()
        c2.fill.fore_color.rgb = bg
        c2.vertical_anchor = MSO_ANCHOR.MIDDLE
        set_cell_border(c2, bottom="E2E8F0")
        p2 = c2.text_frame.paragraphs[0]
        for txt, st in runs:
            rr = p2.add_run()
            rr.text = txt
            rr.font.name = MONO if (":" in txt or "↔" in txt or "=" in txt or "owl:" in txt or "xsd:" in txt) else FONT
            rr.font.size = Pt(6.9 if rr.font.name == MONO else 7.2)
            rr.font.color.rgb = INK

    add_text(
        slide,
        C2_X + 0.14,
        tbl_y + tbl_h + 0.14,
        C2_W - 0.28,
        1.42,
        [
            {
                "runs": [
                    ("Skala TBox/RBox: ", {"bold": True, "color": NAVY}),
                    ("57 Class · 43 Object Property · 33 Datatype Property.", {"color": INK}),
                ],
                "size": 7.6,
                "space_after": 4,
            },
            {
                "runs": [
                    ("Aturan Simple Role: ", {"bold": True, "color": NAVY}),
                    ("properti transitif (isPartOf/hasPart) tidak dipakai pada batas kardinalitas; kelas elemen & asesmen saling lepas (AllDisjointClasses) sehingga konsisten di HermiT & Pellet.", {"color": MUTED}),
                ],
                "size": 7.2,
                "space_after": 4,
            },
            {
                "runs": [
                    ("Validasi: ", {"bold": True, "color": TEAL_DARK}),
                    ("parser RDF & konsistensi OWL 2 DL — tidak ada referensi menggantung, tiap Task memiliki TaskType.", {"color": MUTED}),
                ],
                "size": 7.1,
                "space_after": 0,
            },
        ],
    )

    # --- Kartu 4: Penalaran SWRL (Tabel Nama, Premis Inti, Tujuan) ------------
    card(slide, C3_X, BODY_Y, C3_W, ROW1_H + 0.42, "PENALARAN SWRL — TABEL ATURAN (R1–R6)", accent=TEAL, number=4)

    swrl_rows = [
        ("Nama", "Premis Inti", "Tujuan"),
        ("R1 MeetsDepth", "Tercakup (confirmed) & level ≥ target", "Tandai materi sudah memenuhi standar."),
        ("R2 DepthGap", "Tercakup (confirmed) & level < target", "Deteksi materi yang perlu diperdalam."),
        ("R3 CriticalGap", "Belum tercakup (notFound) & IM ≥ 4,0", "Sorot gap paling mendesak ditambah."),
        ("R4 AddressesCritical", "Ada minimal 1 kompetensi IM ≥ 4,0 tercakup", "Nilai apakah modul sentuh kompetensi inti."),
        ("R5 CriticalTask", "Tugas profesi dengan IM ≥ 4,0 & RT ≥ 60%", "Cek cakupan tugas utama dunia kerja."),
        ("R6 HotTechnology", "Software In-Demand = true & Hot = true", "Tandai tools wajib industri untuk modul."),
    ]

    swrl_y = BODY_Y + 0.43
    swrl_h = 2.60
    swrl_shp = slide.shapes.add_table(len(swrl_rows), 3, Inches(C3_X + 0.12), Inches(swrl_y), Inches(C3_W - 0.24), Inches(swrl_h))
    swrl_tbl = swrl_shp.table
    swrl_tbl.first_row = False
    swrl_tbl.horz_banding = False
    swrl_tbl.columns[0].width = Inches(1.18)
    swrl_tbl.columns[1].width = Inches(1.56)
    swrl_tbl.columns[2].width = Inches(C3_W - 0.24 - 2.74)

    for r_idx, row in enumerate(swrl_rows):
        is_hdr = r_idx == 0
        bg = NAVY if is_hdr else (WHITE if r_idx % 2 == 1 else ROW_ALT)
        for c_idx, val in enumerate(row):
            cell = swrl_tbl.cell(r_idx, c_idx)
            cell.fill.solid()
            cell.fill.fore_color.rgb = bg
            cell.vertical_anchor = MSO_ANCHOR.MIDDLE
            cell.margin_left = Inches(0.06)
            cell.margin_right = Inches(0.06)
            cell.margin_top = Inches(0.02)
            cell.margin_bottom = Inches(0.02)
            set_cell_border(cell, bottom="14304F" if is_hdr else "E2E8F0")
            p = cell.text_frame.paragraphs[0]
            r = p.add_run()
            r.text = val
            r.font.name = FONT
            r.font.size = Pt(7.3 if is_hdr else 7.0)
            r.font.bold = is_hdr or (c_idx == 0)
            r.font.color.rgb = WHITE if is_hdr else (NAVY if c_idx == 0 else INK)

    # --- Kartu 5: Bentuk Luaran (Expert System) --------------------------------
    out_y = BODY_Y + ROW1_H + 0.52
    out_h = (BODY_Y + ROW1_H + 0.10 + ROW2_H) - out_y
    card(slide, C3_X, out_y, C3_W, out_h, "BENTUK LUARAN (EXPERT SYSTEM)", accent=AMBER, fill=AMBER_LIGHT, line=AMBER_LINE, number=5)

    outputs = [
        ("Ontology Explorer", "Jelajah 40 profesi IT, kompetensi (IM ≥ 3,0), tugas & tools."),
        ("Wizard Evaluasi", "Input modul: pilih profesi, Task 1..N, Level (0–7) & Tools."),
        ("Laporan Evaluasi", "WCR, cakupan kategori, tabel R5 & R6, seluruh kompetensi (R1–R3)."),
        ("Rekomendasi & RDF", "Saran prioritas High → Low bahasa awam + graf evaluasi (.ttl)."),
    ]
    oy = out_y + 0.42
    for title, desc in outputs:
        add_shape(slide, C3_X + 0.14, oy + 0.03, 0.08, 0.24, fill=AMBER, shape=MSO_SHAPE.RECTANGLE)
        add_text(
            slide,
            C3_X + 0.28,
            oy,
            C3_W - 0.42,
            0.36,
            [
                {
                    "runs": [(title + " — ", {"bold": True, "color": NAVY}), (desc, {"color": INK})],
                    "size": 7.3,
                    "space_after": 0,
                }
            ],
            margin=0.01,
        )
        oy += 0.43

    # --- Footer ----------------------------------------------------------------
    add_shape(slide, M, FOOT_Y - 0.04, SLIDE_W - 2 * M, 0.015, fill=CARD_LINE, shape=MSO_SHAPE.RECTANGLE)
    add_text(
        slide,
        M,
        FOOT_Y,
        SLIDE_W - 2 * M,
        FOOT_H,
        [
            {
                "runs": [
                    ("TOOLS ", {"bold": True, "color": NAVY}),
                    ("Protégé · HermiT · Pellet · Apache Jena Fuseki · SPARQL · rdflib · owlready2 · FastAPI · React", {"color": MUTED}),
                    ("     LUARAN ", {"bold": True, "color": TEAL_DARK}),
                    ("TBox & ABox .ttl · API JSON · Web Explorer, Wizard & Laporan · Graf Evaluasi .ttl", {"color": MUTED}),
                ],
                "size": 7.3,
                "space_after": 2,
            },
            {
                "runs": [
                    ("CATATAN ", {"bold": True, "color": AMBER}),
                    ("Pemetaan kompetensi menggunakan ambang relevansi O*NET Importance ≥ 3,0 (UNVERIFIED pakar); eksekusi SWRL melalui Pellet dengan fallback deterministik.", {"color": MUTED}),
                ],
                "size": 7.0,
                "space_after": 0,
            },
        ],
        margin=0.02,
    )

    prs.save(str(OUT_FILE))
    print(f"Saved: {OUT_FILE}")


if __name__ == "__main__":
    main()
