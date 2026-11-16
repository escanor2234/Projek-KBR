# Bukti Proyek (A–H)

| Butir | Bukti | Status |
| --- | --- | --- |
| A. KB/ontology SROIQ(D) | `ontology/curriculum-onet-0.3.0.ttl`, `ontology/curriculum-onet-0.3.0-dl.ttl`, `bukti/A_profil_dl.txt` | Valid OWL 2 DL pada subset tanpa SWRL |
| B. Task | `Rencana-Proyek-KBR.md` (T1–T9), README | Selesai |
| C. Tools | Protégé/OWL, Pellet, Flask, PyMuPDF, React; `backend/`, `frontend/` | Selesai |
| D. SWRL | `rules/swrl-r1-r8.ttl`, `bukti/D_swrl_r1_r8.ttl`, `bukti/D_pellet_log.txt` | 11 aturan, terbukti via Pellet |
| E. Expert system | `analyses/an-20261117-caff57/`, `docs/img/fig1-arsitektur.png` | Demo end-to-end |
| F. Diseminasi | — | Belum |
| H. Artikel | — | Belum |

## Cara membaca bukti D

`D_pellet_log.txt` dihasilkan dari fixture yang memuat enam assessment berbeda.
Kelas hasil inferensi yang muncul:

- `AssessmentNotCovered`
- `AssessmentIntroductory`
- `AssessmentPartial`
- `AssessmentSubstantial`
- `AssessmentFullyCovered`
- `AssessmentInsufficientEvidence`
- `AssessmentCriticalGap`
- `AssessmentHotTechGap`
- `NeedsReviewMapping`
- `RunJobZoneWarning`

Jalankan ulang:

```bash
java -cp "<folder>/owlready2/pellet/*" pellet.Pellet realize fixture.owl
```

## Catatan

- `A_tbox_0.3.0_checks.csv` memuat jumlah kelas, properti, aturan, dan status validasi.
- Validasi profil OWL 2 DL belum dijalankan; konsistensi diperiksa Pellet.
- Laporan analisis ada di `analyses/{id}/runs/{role}.md`.
