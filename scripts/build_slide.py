r"""Bangun satu slide presentasi 16:9 berisi ringkasan proyek.

Keluaran: presentasi/Projek_KBR_Ontologi_SROIQ_1slide.pptx

Pasang dependensi sekali:
    .\.venv\Scripts\python.exe -m pip install python-pptx

Jalankan:
    .\.venv\Scripts\python.exe scripts\build_slide.py
"""

from pathlib import Path

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.util import Inches, Pt

ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "presentasi"
OUT_FILE = OUT_DIR / "Projek_KBR_Ontologi_SROIQ_1slide.pptx"

# ----------------------------------------------------------------------------
# Palet
# ----------------------------------------------------------------------------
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

FONT = "Calibri"
MONO = "Consolas"

# ----------------------------------------------------------------------------
# Tata letak (inci)
# ----------------------------------------------------------------------------
SLIDE_W, SLIDE_H = 13.333, 7.5
M = 0.30
TITLE_Y, TITLE_H = 0.22, 0.92

BODY_Y = 1.28
ROW1_H = 2.62
ROW2_Y = 4.00
ROW2_H = 2.66
FOOT_Y, FOOT_H = 6.78, 0.52

C1_X, C1_W = 0.30, 4.02
C2_X, C2_W = 4.42, 4.24
C3_X, C3_W = 8.76, 4.27


# ----------------------------------------------------------------------------
# Helper
# ----------------------------------------------------------------------------
def add_shape(slide, x, y, w, h, fill=None, line=None, line_w=0.75,
              shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.05):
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
        except (IndexError, AttributeError):
            pass
    tf = shp.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = Inches(0.05)
    tf.margin_top = tf.margin_bottom = Inches(0.02)
    return shp


def fill_tf(tf, lines):
    """lines: list of dict(text=/runs=, size, bold, italic, color, font, align, ...)"""
    tf.clear()
    for i, ln in enumerate(lines):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        if "align" in ln:
            p.alignment = ln["align"]
        if "space_before" in ln:
            p.space_before = Pt(ln["space_before"])
        if "space_after" in ln:
            p.space_after = Pt(ln["space_after"])
        if "line" in ln:
            p.line_spacing = ln["line"]
        runs = ln.get("runs") or [(ln.get("text", ""), {})]
        for txt, fmt in runs:
            r = p.add_run()
            r.text = txt
            f = r.font
            f.name = fmt.get("font", ln.get("font", FONT))
            f.size = Pt(fmt.get("size", ln.get("size", 8)))
            f.bold = fmt.get("bold", ln.get("bold", False))
            f.italic = fmt.get("italic", ln.get("italic", False))
            f.color.rgb = fmt.get("color", ln.get("color", INK))


def add_text(slide, x, y, w, h, lines, anchor=MSO_ANCHOR.TOP, margin=0.05):
    tb = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = Inches(margin)
    tf.margin_top = tf.margin_bottom = Inches(0.01)
    tf.vertical_anchor = anchor
    fill_tf(tf, lines)
    return tb


def card(slide, x, y, w, h, title, accent=TEAL, fill=CARD, line=CARD_LINE,
         number=None):
    add_shape(slide, x, y, w, h, fill=fill, line=line, line_w=1.0)
    add_shape(slide, x + 0.11, y + 0.15, 0.055, 0.20, fill=accent,
              shape=MSO_SHAPE.RECTANGLE)
    runs = []
    if number is not None:
        runs.append((f"{number}  ", {"bold": True, "color": accent, "size": 10.5}))
    runs.append((title, {"bold": True, "color": accent, "size": 10.5}))
    add_text(slide, x + 0.20, y + 0.10, w - 0.30, 0.30,
             [{"runs": runs, "space_after": 0}])


def big_stat(slide, x, y, w, h, value, label, color):
    add_text(slide, x, y, w, h, [
        {"text": value, "size": 17, "bold": True, "color": color,
         "align": PP_ALIGN.CENTER, "space_after": 0},
        {"text": label, "size": 6.5, "bold": True, "color": MUTED,
         "align": PP_ALIGN.CENTER, "space_after": 0},
    ], margin=0.01)


def body_line(text, **kw):
    d = {"text": text, "size": 8, "color": INK, "space_after": 1.5}
    d.update(kw)
    return d


# ----------------------------------------------------------------------------
# Presentasi
# ----------------------------------------------------------------------------
prs = Presentation()
prs.slide_width = Inches(SLIDE_W)
prs.slide_height = Inches(SLIDE_H)
slide = prs.slides.add_slide(prs.slide_layouts[6])

# --- Judul ---------------------------------------------------------------
add_shape(slide, M, TITLE_Y, SLIDE_W - 2 * M, TITLE_H, fill=NAVY,
          shape=MSO_SHAPE.RECTANGLE)
add_shape(slide, M, TITLE_Y + TITLE_H - 0.045, SLIDE_W - 2 * M, 0.045,
          fill=AMBER_LINE, shape=MSO_SHAPE.RECTANGLE)
add_text(slide, M + 0.22, TITLE_Y + 0.10, SLIDE_W - 2 * M - 0.44, TITLE_H - 0.18, [
    {"text": "Ontologi SROIQ(D) + SWRL untuk Evaluasi Kurikulum Berbasis Kompetensi O*NET",
     "size": 21, "bold": True, "color": WHITE, "space_after": 3},
    {"runs": [
        ("Task mandatory: ", {"bold": True, "color": AMBER_LINE}),
        ("solusi membangun kurikulum sesuai kebutuhan skill & kompetensi sebuah pekerjaan",
         {"color": PALE}),
        ("   ·   Sumber: O*NET 31.0 (40 pekerjaan IT) + course e-learning", {"color": PALE}),
        ("   ·   Protégé · HermiT · Pellet · Fuseki · FastAPI · React", {"color": PALE}),
    ], "size": 8.5, "space_after": 0},
], margin=0.02)

# --- Kartu 1: Task & alur -------------------------------------------------
card(slide, C1_X, BODY_Y, C1_W, ROW1_H, "TASK  &  ALUR SOLUSI", accent=NAVY_SOFT, number=1)

add_text(slide, C1_X + 0.14, BODY_Y + 0.42, C1_W - 0.28, 0.34, [
    {"text": "Mengevaluasi kesiapan kurikulum/course terhadap kebutuhan pekerjaan — "
             "bukan menilai mahasiswa.",
     "size": 8, "bold": True, "color": NAVY, "space_after": 0},
])

chips = ["PEKERJAAN", "KOMPETENSI · IM / LV", "PEMBELAJARAN"]
for i, label in enumerate(chips):
    cx = C1_X + 0.14 + i * 1.27
    add_shape(slide, cx, BODY_Y + 0.80, 1.14, 0.26, fill=TEAL if i else NAVY,
              shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.25)
    add_text(slide, cx, BODY_Y + 0.815, 1.14, 0.22, [
        {"text": label, "size": 6.2, "bold": True, "color": WHITE,
         "align": PP_ALIGN.CENTER, "space_after": 0},
    ], margin=0.01)
    if i < 2:
        add_text(slide, cx + 1.15, BODY_Y + 0.84, 0.12, 0.18, [
            {"text": "▸", "size": 7, "bold": True, "color": TEAL,
             "align": PP_ALIGN.CENTER, "space_after": 0},
        ], margin=0)

steps = [
    ("1", "Pilih pekerjaan target", "mis. 15-2051.00 Data Scientists"),
    ("2", "Ambil kebutuhan", "IM = bobot, LV = target kedalaman"),
    ("3", "Input course + bukti", "CPL · CPMK · RPS · materi · asesmen"),
    ("4", "Inferensi", "SWRL (kedalaman/gap) + SPARQL (coverage)"),
    ("5", "Hitung luaran", "WCR, gap kritis, rekomendasi prioritas"),
    ("6", "Perbaiki kurikulum", "tutup gap → evaluasi ulang sampai WCR naik"),
]
y = BODY_Y + 1.14
for num, head, detail in steps:
    add_shape(slide, C1_X + 0.14, y + 0.015, 0.20, 0.20, fill=TEAL,
              shape=MSO_SHAPE.OVAL)
    add_text(slide, C1_X + 0.14, y + 0.012, 0.20, 0.20, [
        {"text": num, "size": 6.5, "bold": True, "color": WHITE,
         "align": PP_ALIGN.CENTER, "space_after": 0},
    ], margin=0, anchor=MSO_ANCHOR.MIDDLE)
    add_text(slide, C1_X + 0.38, y, C1_W - 0.50, 0.36, [
        {"runs": [(head + " — ", {"bold": True, "color": NAVY}),
                  (detail, {"color": MUTED})],
         "size": 7.5, "space_after": 0},
    ], margin=0.01)
    y += 0.235

# --- Kartu 2: Data -------------------------------------------------------
card(slide, C1_X, ROW2_Y, C1_W, ROW2_H, "DATA — O*NET 31.0  (BIDANG TEKNOLOGI)",
     accent=NAVY_SOFT, number=2)

stats = [
    ("40", "pekerjaan IT", "42 terdaftar · −2 tanpa data"),
    ("161", "elemen inti / pekerjaan", "52 ability · 33 knowledge"),
    ("35.568", "assessment (IM / LV)", "dari 40.954 penilaian"),
    ("508.307", "triple ABox (23 MB)", "2.894 elemen · 837 task"),
    ("2.087", "detailed work activity", "41 GWA · 332 IWA"),
    ("6.715", "tautan software", "1.745 tool · 134 kategori"),
]
gw, gh = 1.22, 0.70
for i, (val, label, sub) in enumerate(stats):
    gx = C1_X + 0.14 + (i % 3) * (gw + 0.10)
    gy = ROW2_Y + 0.46 + (i // 3) * 0.80
    add_shape(slide, gx, gy, gw, gh, fill=WHITE, line=CARD_LINE,
              shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.08)
    add_text(slide, gx, gy + 0.03, gw, gh - 0.05, [
        {"text": val, "size": 14.5, "bold": True, "color": TEAL_DARK,
         "align": PP_ALIGN.CENTER, "space_after": 0},
        {"text": label, "size": 6.3, "bold": True, "color": NAVY,
         "align": PP_ALIGN.CENTER, "space_after": 0},
        {"text": sub, "size": 5.6, "color": MUTED,
         "align": PP_ALIGN.CENTER, "space_after": 0},
    ], margin=0.02)

add_text(slide, C1_X + 0.14, ROW2_Y + 2.02, C1_W - 0.28, 0.52, [
    {"runs": [("Skala: ", {"bold": True, "color": NAVY}),
              ("IM 1–5 · LV 0–7 · FT 0–100 · RT 0–100 · CX 1–5 · DR 0–10 "
               "— IM/LV disimpan pada OccupationalAssessment, bukan pada elemen.",
               {"color": MUTED})],
     "size": 7, "space_after": 0},
], margin=0.02)

# --- Kartu 3: SROIQ(D) ---------------------------------------------------
card(slide, C2_X, BODY_Y, C2_W, ROW1_H + 0.10 + ROW2_H, "SROIQ(D) — LANDASAN FORMAL OWL 2 DL",
     accent=TEAL, number=3)

rows = [
    ("S", "Transitive roles",
     [(":isPartOf", {}), (" & ", {}), (":hasPart", {}),
      (" transitive untuk semua ", {}), ("OnetElement", {})]),
    ("R", "Hierarki & sifat role",
     [("subPropertyOf", {}), (" · ", {}), ("Functional", {}), (" · ", {}),
      ("Asymmetric", {}), (" · ", {}), ("Irreflexive", {}), (" · ", {}),
      ("propertyChainAxiom", {})]),
    ("O", "Nominal",
     [("owl:hasValue", {}), (" {", {}), (":scale-IM", {}), ("}, {", {}),
      (":gwa-4.A.2.a.4", {}), ("} — individu tertentu, bukan kelas", {})]),
    ("I", "Inverse roles",
     [("hasOccupationalAssessment", {}), (" ↔ ", {}), ("isOccupationalAssessmentOf", {}),
      (" · ", {}), ("isPartOf", {}), (" ↔ ", {}), ("hasPart", {}),
      (" · ", {}), ("hasCoverage", {}), (" ↔ ", {}), ("coverageOfCourse", {})]),
    ("Q", "Qualified cardinality",
     [("=1 assessesElement", {}), (" · ", {}), ("=1 usesScale", {}),
      (" · ", {}), ("≤1 usesCategory", {}), (" · ", {}), ("=1 hasTaskType", {}),
      (" · ", {}), ("=1 coverageFor", {})]),
    ("D", "Datatypes",
     [("xsd:float", {}), (" · ", {}), ("integer", {}), (" · ", {}), ("boolean", {}),
      (" · ", {}), ("dateTime", {}),
      (" — nilai sebagai data, bukan definisi kelas", {})]),
]

ROW_H = 0.52
tbl_y = BODY_Y + 0.44
tbl_h = 0.30 + len(rows) * ROW_H
shape = slide.shapes.add_table(len(rows) + 1, 3, Inches(C2_X + 0.12), Inches(tbl_y),
                               Inches(C2_W - 0.24), Inches(tbl_h))
table = shape.table
table.first_row = False
table.horz_banding = False
table.columns[0].width = Inches(0.38)
table.columns[1].width = Inches(1.16)
table.columns[2].width = Inches(C2_W - 0.24 - 0.38 - 1.16)

head_cells = ["", "Kemampuan", "Implementasi konkret di ontologi"]
table.rows[0].height = Inches(0.30)
for j, text in enumerate(head_cells):
    cell = table.cell(0, j)
    cell.fill.solid()
    cell.fill.fore_color.rgb = NAVY
    cell.margin_left = cell.margin_right = Inches(0.05)
    cell.margin_top = cell.margin_bottom = Inches(0.02)
    cell.vertical_anchor = MSO_ANCHOR.MIDDLE
    tf = cell.text_frame
    tf.word_wrap = True
    fill_tf(tf, [{"text": text, "size": 7, "bold": True, "color": WHITE,
                  "space_after": 0}])

for i, (letter, cap, parts) in enumerate(rows, start=1):
    table.rows[i].height = Inches(ROW_H)
    c0, c1, c2 = table.cell(i, 0), table.cell(i, 1), table.cell(i, 2)
    for cell in (c0, c1, c2):
        cell.fill.solid()
        cell.fill.fore_color.rgb = WHITE if i % 2 else RGBColor(0xEE, 0xF2, 0xF6)
        cell.margin_left = cell.margin_right = Inches(0.05)
        cell.margin_top = cell.margin_bottom = Inches(0.02)
        cell.vertical_anchor = MSO_ANCHOR.MIDDLE
        cell.text_frame.word_wrap = True
    fill_tf(c0.text_frame, [{"text": letter, "size": 12, "bold": True,
                             "color": WHITE, "align": PP_ALIGN.CENTER,
                             "space_after": 0}])
    c0.fill.solid()
    c0.fill.fore_color.rgb = TEAL
    fill_tf(c1.text_frame, [{"text": cap, "size": 7, "bold": True, "color": NAVY,
                             "space_after": 0}])
    runs = [(txt, {"font": MONO, "size": 6.6, "color": TEAL_DARK}) for txt, _ in parts]
    # teks penjelas (bukan nama properti) diberi warna netral
    for idx, (txt, _) in enumerate(parts):
        if not (txt.startswith(":") or txt.startswith("owl:") or txt.startswith("xsd:")
                or txt in {"subPropertyOf", "Functional", "Asymmetric", "Irreflexive",
                           "propertyChainAxiom", "hasOccupationalAssessment",
                           "isOccupationalAssessmentOf", "isPartOf", "hasPart",
                           "hasCoverage", "coverageOfCourse", "integer", "boolean",
                           "dateTime"}):
            runs[idx] = (txt, {"font": FONT, "size": 6.8, "color": INK})
    fill_tf(c2.text_frame, [{"runs": runs, "size": 6.8, "space_after": 0}])

foot_y = tbl_y + tbl_h + 0.10
add_text(slide, C2_X + 0.14, foot_y, C2_W - 0.28, 0.26, [
    {"runs": [("Kelas 48 + 7 turunan", {"bold": True, "color": NAVY}),
              ("  ·  ", {}), ("Object property 42", {"bold": True, "color": NAVY}),
              ("  ·  ", {}), ("Data property 33", {"bold": True, "color": NAVY}),
              ("  ·  ", {}), ("Skala 10", {"bold": True, "color": NAVY})],
     "size": 7.5, "space_after": 0},
], margin=0.02)

add_shape(slide, C2_X + 0.14, foot_y + 0.30, C2_W - 0.28, 0.008,
          fill=CARD_LINE, shape=MSO_SHAPE.RECTANGLE)

add_text(slide, C2_X + 0.14, foot_y + 0.36, C2_W - 0.28, 1.00, [
    {"runs": [("Aturan simple role: ", {"bold": True, "color": NAVY}),
              ("relasi transitif (", {}), ("isPartOf", {"font": MONO}),
              ("/", {}), ("hasPart", {"font": MONO}),
              (") tidak dipakai pada batas kardinalitas; kelas elemen & subkelas "
               "penilaian saling lepas (", {}), ("AllDisjointClasses", {"font": MONO}),
              (").", {})],
     "size": 7, "space_after": 2},
    {"runs": [("HermiT: ", {"bold": True, "color": NAVY}),
              ("ontologi konsisten; tersimpulkan ", {}),
              ("ImportanceAssessment", {"font": MONO}),
              (" dan 86 turunan ", {}),
              ("ActivityUnderAnalyzingData", {"font": MONO}), (".", {})],
     "size": 7, "space_after": 0},
], margin=0.02)

add_text(slide, C2_X + 0.14, foot_y + 1.16, C2_W - 0.28, 0.22, [
    {"runs": [("Validasi: ", {"bold": True, "color": NAVY}),
              ("parser RDF & SHACL · tidak ada referensi menggantung · semua task "
               "punya TaskType.", {})],
     "size": 6.8, "italic": True, "color": MUTED, "space_after": 0},
], margin=0.02)

# --- Kartu 4: SWRL -------------------------------------------------------
card(slide, C3_X, BODY_Y, C3_W, ROW1_H, "PENALARAN SWRL — DIJALANKAN PELLET",
     accent=TEAL, number=4)

rules = [
    ("R1", "confirmed  ∧  coverageLevel ≥ LV", "MeetsDepthRequirement"),
    ("R2", "confirmed  ∧  coverageLevel < LV", "DepthGap"),
    ("R3", "notFound  ∧  Importance ≥ 4,0", "CriticalGap"),
    ("R4", "confirmed  ∧  IM ≥ 4,0", "AddressesCriticalCompetency"),
    ("R5", "Task  ∧  IM ≥ 4,0  ∧  RT ≥ 60", "CriticalTask"),
    ("R6", "inDemand ∧ isHotTechnology", "RequiredHotTechnology"),
]
ry = BODY_Y + 0.44
for code, premise, concl in rules:
    add_shape(slide, C3_X + 0.14, ry, 0.34, 0.24, fill=TEAL_DARK,
              shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.18)
    add_text(slide, C3_X + 0.14, ry + 0.035, 0.34, 0.18, [
        {"text": code, "size": 6.6, "bold": True, "color": WHITE,
         "align": PP_ALIGN.CENTER, "space_after": 0},
    ], margin=0)
    add_text(slide, C3_X + 0.52, ry - 0.02, C3_W - 0.66, 0.28, [
        {"runs": [(premise, {"font": MONO, "size": 6.4, "color": MUTED}),
                  ("  →  ", {"size": 6.8, "bold": True, "color": TEAL}),
                  (concl, {"size": 6.6, "bold": True, "color": NAVY})],
         "size": 6.6, "space_after": 0},
    ], margin=0.02)
    ry += 0.26

add_shape(slide, C3_X + 0.14, BODY_Y + 2.02, C3_W - 0.28, 0.008,
          fill=CARD_LINE, shape=MSO_SHAPE.RECTANGLE)
add_text(slide, C3_X + 0.14, BODY_Y + 2.07, C3_W - 0.28, 0.34, [
    {"runs": [("R1–R6 disimpan terpisah dari TBox", {"bold": True, "color": NAVY}),
              ("; R5 membaca IM+RT task, R6 menautkan tool hot lewat ", {}),
              ("requiresHotTool", {"font": MONO}),
              ("; dieksekusi ", {}),
              ("owlready2 + Pellet", {"bold": True}),
              (" → ", {}), ("swrl/inferred.ttl", {"font": MONO}), (".", {})],
     "size": 6.7, "space_after": 0},
], margin=0.02)

add_text(slide, C3_X + 0.14, BODY_Y + 2.44, C3_W - 0.28, 0.18, [
    {"text": "Batas: SWRL bukan kalkulator; WCR di SPARQL/Python; tanpa negasi closed-world.",
     "size": 6.6, "italic": True, "color": MUTED, "space_after": 0},
], margin=0.02)

# --- Kartu 5: Contoh penalaran task -> SWRL -> hasil ---------------------
CRIT = RGBColor(0xA3, 0x2D, 0x1F)
add_shape(slide, C3_X, ROW2_Y, C3_W, ROW2_H, fill=AMBER_LIGHT, line=AMBER_LINE,
          line_w=1.25)
add_shape(slide, C3_X + 0.11, ROW2_Y + 0.15, 0.055, 0.20, fill=AMBER_LINE,
          shape=MSO_SHAPE.RECTANGLE)
add_text(slide, C3_X + 0.20, ROW2_Y + 0.10, C3_W - 0.30, 0.30,
         [{"runs": [("5  ", {"bold": True, "color": AMBER, "size": 10.5}),
                    ("CONTOH: TASK → SWRL → HASIL",
                     {"bold": True, "color": AMBER, "size": 10.5})],
           "space_after": 0}])

# Narasi pembuka: apa yang dibandingkan
add_text(slide, C3_X + 0.14, ROW2_Y + 0.40, C3_W - 0.28, 0.40, [
    {"runs": [("Course “Data Science Fundamentals” mengklaim 3 kompetensi untuk "
               "Data Scientists. Tiap klaim dibandingkan dengan target O*NET — ", {}),
              ("LV", {"bold": True, "color": NAVY}),
              (" = kedalaman, ", {}),
              ("IM", {"bold": True, "color": NAVY}),
              (" = kepentingan — lalu SWRL menetapkan status.", {})],
     "size": 6.9, "color": MUTED, "space_after": 0},
], margin=0.02)

contoh = [
    ("Reading Comprehension", "confirmed · 4,0 < LV 4,62", "R2",
     "DepthGap", "kurang 0,62", AMBER),
    ("Critical Thinking", "confirmed · 5,0 ≥ LV 4,62", "R1",
     "MeetsDepthRequirement", "lolos", TEAL_DARK),
    ("Mathematics", "notFound · IM 4,38 ≥ 4,0", "R3",
     "CriticalGap", "wajib ditutup", CRIT),
]
ry = ROW2_Y + 0.82
for main, sub, code, res, res_sub, color in contoh:
    add_text(slide, C3_X + 0.14, ry, 1.96, 0.36, [
        {"text": main, "size": 6.9, "bold": True, "color": NAVY, "space_after": 0},
        {"text": sub, "size": 6.1, "color": MUTED, "space_after": 0},
    ], margin=0.02)
    add_text(slide, C3_X + 2.12, ry + 0.04, 0.12, 0.18, [
        {"text": "▸", "size": 6.4, "bold": True, "color": AMBER,
         "align": PP_ALIGN.CENTER, "space_after": 0},
    ], margin=0)
    add_shape(slide, C3_X + 2.26, ry + 0.03, 0.32, 0.20, fill=AMBER_LINE,
              shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.25)
    add_text(slide, C3_X + 2.26, ry + 0.043, 0.32, 0.18, [
        {"text": code, "size": 6.4, "bold": True, "color": WHITE,
         "align": PP_ALIGN.CENTER, "space_after": 0},
    ], margin=0)
    add_text(slide, C3_X + 2.60, ry + 0.04, 0.12, 0.18, [
        {"text": "▸", "size": 6.4, "bold": True, "color": AMBER,
         "align": PP_ALIGN.CENTER, "space_after": 0},
    ], margin=0)
    add_text(slide, C3_X + 2.74, ry, C3_W - 2.88, 0.36, [
        {"text": res, "size": 6.6, "bold": True, "color": color, "space_after": 0},
        {"text": res_sub, "size": 6.1, "color": MUTED, "space_after": 0},
    ], margin=0.02)
    add_shape(slide, C3_X + 0.14, ry + 0.37, C3_W - 0.28, 0.006,
              fill=RGBColor(0xEF, 0xDC, 0xB8), shape=MSO_SHAPE.RECTANGLE)
    ry += 0.40

# Narasi penutup: hasil -> tindakan kurikulum
add_text(slide, C3_X + 0.14, ROW2_Y + 2.04, C3_W - 0.28, 0.34, [
    {"runs": [("Artinya: ", {"bold": True, "color": NAVY}),
              ("Critical Thinking sudah cukup dalam; Reading Comprehension perlu "
               "+0,62 level; Mathematics belum diajarkan padahal penting — tutup "
               "lebih dulu.", {"color": INK})],
     "size": 6.7, "space_after": 0},
], margin=0.02)

add_text(slide, C3_X + 0.14, ROW2_Y + 2.38, C3_W - 0.28, 0.20, [
    {"runs": [("R4 aktif", {"bold": True, "color": NAVY}),
              (" → AddressesCriticalCompetency  ·  WCR 2,12%  ·  16 gap kritis  ·  "
               "6/6 aturan", {"color": MUTED})],
     "size": 6.2, "space_after": 0},
], margin=0.02)

# --- Footer --------------------------------------------------------------
add_shape(slide, M, FOOT_Y, SLIDE_W - 2 * M, FOOT_H, fill=CARD, line=CARD_LINE,
          line_w=0.75, shape=MSO_SHAPE.ROUNDED_RECTANGLE, radius=0.10)
add_text(slide, M + 0.12, FOOT_Y + 0.04, SLIDE_W - 2 * M - 0.24, FOOT_H - 0.08, [
    {"runs": [("TOOLS  ", {"bold": True, "color": TEAL}),
              ("Protégé · HermiT · Pellet · Apache Jena Fuseki (TDB2) · SPARQL · "
               "rdflib / owlready2 · SHACL · FastAPI · React 19", {}),
              ("          LUARAN  ", {"bold": True, "color": TEAL}),
              ("TBox & ABox .ttl · inferred.ttl · API JSON · reportMarkdown · UI",
               {})],
     "size": 6.8, "space_after": 1.5},
    {"runs": [("BATASAN  ", {"bold": True, "color": AMBER}),
              ("pemetaan occupation–competency UNVERIFIED · course contoh ilustratif · "
               "ABox penuh ditangani Fuseki (bukan HermiT) · OWL open-world "
               "(notFound ditetapkan di aplikasi)", {})],
     "size": 6.8, "space_after": 0},
], margin=0.02)

# ----------------------------------------------------------------------------
OUT_DIR.mkdir(parents=True, exist_ok=True)
prs.save(OUT_FILE)

# --- Verifikasi ----------------------------------------------------------
test = Presentation(OUT_FILE)
print(f"disimpan : {OUT_FILE}")
print(f"slide    : {len(test.slides)}")
print(f"ukuran   : {test.slide_width / 914400:.3f} x {test.slide_height / 914400:.3f} in "
      f"({test.slide_width / 914400 * 2.54:.2f} x {test.slide_height / 914400 * 2.54:.2f} cm)")
slide_w, slide_h = test.slide_width, test.slide_height
bad = [s.name for s in test.slides[0].shapes
       if s.left + s.width > slide_w + 1000 or s.top + s.height > slide_h + 1000
       or s.left < -1000 or s.top < -1000]
print(f"shape    : {len(test.slides[0].shapes)} · di luar kanvas: {bad or 'tidak ada'}")
