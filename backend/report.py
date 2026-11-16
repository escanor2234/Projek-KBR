from __future__ import annotations

from datetime import datetime

ROLE_LABEL = {
    "15-1252.00": "Software Developers",
    "15-1211.00": "Computer Systems Analysts",
    "15-1242.00": "Database Administrators",
    "15-1212.00": "Information Security Analysts",
    "15-2051.00": "Data Scientists",
    "15-2051.01": "Business Intelligence Analysts",
    "15-1244.00": "Network and Computer Systems Administrators",
    "15-2041.00": "Statisticians",
}


def _num(value, digits=2):
    return "—" if value is None else f"{value:.{digits}f}"


def build_report(analysis: dict, result: dict) -> str:
    title = ROLE_LABEL.get(result["role"], result["role"])
    metrics = result["metrics"]
    lines = [
        f"# Laporan Evaluasi Kurikulum — {title}",
        "",
        f"- Program: **{analysis.get('programName', '—')}**",
        f"- Profil: **{result['profile']}**",
        f"- Peran target: **{title}** (`{result['role']}`)",
        f"- Dibuat: {datetime.now().strftime('%d %B %Y %H:%M')}",
        f"- Mesin: SWRL R1–R8 (Pellet) + metrik Python",
        "",
        "## 1. Verdict",
        "",
        f"**{result['verdict']}** — verdict relatif terhadap peran target, bukan penilaian akreditasi.",
        "",
        "## 2. Metrik",
        "",
        "| Metrik | Nilai |",
        "| --- | ---: |",
        f"| WCR | {_num(metrics['wcr'])}% |",
        f"| UCR | {_num(metrics['ucr'])}% |",
        f"| DAI | {_num(metrics['dai'])} |",
        f"| HTCI | {_num(metrics['htci'])}% |",
        f"| Critical gap | {metrics['criticalGaps']} |",
        f"| Requirement dinilai | {metrics['requirements']} |",
        f"| Hot tool tercakup | {metrics['coveredHotTools']} / {metrics['hotTools']} |",
        "",
        "## 3. Kesenjangan Berprioritas",
        "",
        "| Kompetensi | IM | Status | C_i | L_curr | L_req | Bukti |",
        "| --- | ---: | --- | ---: | ---: | ---: | --- |",
    ]
    for gap in result["gaps"][:20]:
        evidence = gap.get("evidence") or []
        if evidence:
            first = evidence[0]
            ev = f"{first.get('courseName','—')} ({first.get('field','—')}, hlm {first.get('page','—')})"
        else:
            ev = "—"
        lines.append(
            f"| {gap['label']} | {_num(gap['importance'])} | {gap['status']} | "
            f"{_num(gap['ci'])} | {_num(gap['current'])} | {_num(gap['required'])} | {ev} |"
        )
    if not result["gaps"]:
        lines.append("| — | — | — | — | — | — | Tidak ada gap di atas ambang |")

    lines += [
        "",
        "## 4. Rekomendasi",
        "",
    ]
    seen = set()
    for gap in result["gaps"][:8]:
        key = gap["label"]
        if key in seen:
            continue
        seen.add(key)
        if gap["status"] == "NotCovered":
            action = "Tambahkan bukti pembelajaran (CPMK/materi/praktikum/asesmen) untuk kompetensi ini."
        elif gap["ci"] <= 0.5:
            action = "Perkuat kedalaman: tambahkan praktikum dan asesmen yang mengukur kompetensi ini."
        else:
            action = "Naikkan kedalaman sampai level yang diminta, misalnya melalui proyek atau studi kasus."
        course = ""
        if gap.get("evidence"):
            course = f" Terkait: {gap['evidence'][0].get('courseName')}."
        lines.append(f"- **{gap['label']}** ({gap['status']}): {action}{course}")

    lines += [
        "",
        "## 5. Peringatan dan Batasan",
        "",
    ]
    for warning in result["warnings"]:
        lines.append(f"- {warning}")
    lines += [
        "- Status dihasilkan aturan SWRL; metrik dihitung dari status tersebut.",
        "- Pemetaan otomatis belum tervalidasi; status `Accepted` pada demo berasal dari ambang skor.",
        "- Label gap berarti kompetensi belum ditemukan pada data dan pemetaan yang diperiksa, bukan bukti bahwa kompetensi tidak diajarkan.",
        "",
    ]
    return "\n".join(lines)
