# Aturan SWRL

Berkas `swrl-r1-r8.ttl` memuat 11 aturan yang dieksekusi Pellet. Sumber utama tetap
`ontology/curriculum-onet-0.3.0.ttl`; berkas ini adalah salinan untuk pemeriksaan.

| Aturan | Anteseden | Konsekuen |
| --- | --- | --- |
| `RuleR1` | `evidenceCount = 0`, `extractionQuality = 1` | `AssessmentNotCovered` |
| `RuleR4` | `extractionQuality = 0` | `AssessmentInsufficientEvidence` |
| `RuleR2a` | bukti ada, tanpa praktikum, tanpa asesmen | `AssessmentIntroductory` |
| `RuleR2bPracticum` | praktikum ada, asesmen tidak | `AssessmentPartial` |
| `RuleR2bAssessment` | asesmen ada, praktikum tidak | `AssessmentPartial` |
| `RuleR2c` | praktikum + asesmen, `L_curr < L_req` | `AssessmentSubstantial` |
| `RuleR3` | praktikum + asesmen, `L_curr >= L_req` | `AssessmentFullyCovered` |
| `RuleR5` | `AssessmentNotCovered`, `IM >= 4.0` | `AssessmentCriticalGap` |
| `RuleR6` | software Hot Tech, `toolEvidenceCount = 0` | `AssessmentHotTechGap` |
| `RuleR7` | Job Zone peran > batas jenjang | `RunJobZoneWarning` |
| `RuleR8` | similarity 0.65–0.85 | `NeedsReviewMapping` |

## Menjalankan

```bash
python -m backend.cli dokumen/Buku-Pedoman-Pelaksanaan-Kurikulum-2024-TIF-V.1.0.pdf \
  --role 15-1252.00
```

Backend menjalankan `pellet.Pellet realize` pada graf analisis, lalu membaca kelas
hasil inferensi untuk menentukan status dan metrik.

## Catatan

- SWRL berada di luar OWL 2 DL; TBox divalidasi pada subset tanpa SWRL dengan ROBOT (OWL 2 DL).
- Fakta yang membutuhkan negasi-sebagai-kegagalan disiapkan sebagai frame tertutup:
  `evidenceCount`, `maxEvidenceLevel`, `hasPracticumEvidence`, `hasAssessmentEvidence`,
  `extractionQuality`, `toolEvidenceCount`.
- Jika beberapa kelas status terinferensi, backend memakai prioritas:
  InsufficientEvidence → NotCovered → FullyCovered → Substantial → Partial → Introductory.
