# Modul SWRL — Evaluasi Cakupan Course O*NET

Modul ini menambahkan penalaran berbasis aturan (SWRL) di atas ontologi
`onet-elearning`. Aturan tidak dimasukkan ke TBox SROIQ-D; aturan disimpan
terpisah dan dijalankan dengan Pellet.

## Isi folder

| File | Isi |
|---|---|
| `onet_elearning_rules.ttl` | Empat aturan SWRL: R1–R4 |
| `run_swrl.py` | Menggabungkan ontologi + aturan, menjalankan Pellet, menulis `inferred.ttl` |
| `test_swrl.py` | Uji hasil inferensi pada dua course contoh |
| `inferred.ttl` | Hasil inferensi terakhir (dibuat oleh `run_swrl.py`) |
| `lib/jena-arq-2.10.0.jar` | Jar Jena asli untuk kompatibilitas Pellet dengan Java 21 |

## Aturan

| Kode | Premis inti | Kesimpulan |
|---|---|---|
| R1 | `confirmed` dan `coverageLevel >= Level O*NET` | `MeetsDepthRequirement` |
| R2 | `confirmed` dan `coverageLevel < Level O*NET` | `DepthGap` |
| R3 | `notFound` dan `Importance >= 4.0` | `CriticalGap` |
| R4 | `confirmed` pada elemen `Importance >= 4.0` | `AddressesCriticalCompetency` |

Aturan memakai `:targetsOccupation` pada course untuk memilih pekerjaan
pembanding. Level dan Importance dibaca dari pasangan
`OccupationalAssessment` berskala `LV` dan `IM`, bukan dari properti baru
pada elemen.

## Menjalankan

Dari akar proyek:

```powershell
python -m pip install -r requirements.txt
python swrl/run_swrl.py
python swrl/test_swrl.py
```

`run_swrl.py` membutuhkan Java 21 atau lebih baru. Keluaran yang diharapkan:

```text
MeetsDepthRequirement: 1
  - cov-ds-critical
DepthGap: 1
  - cov-ds-reading
CriticalGap: 1
  - cov-ds-math
AddressesCriticalCompetency: 1
  - course-contoh-data-science
```

## Catatan teknis

- **Mengapa ada `lib/jena-arq-2.10.0.jar`?** Owlready2 0.51 membawa
  `jena-arq-fixed2.10.0.jar` yang tiga kelas `LangRDFXML`-nya dikompilasi
  dengan Java 25. Di Java 21, Pellet gagal memuatnya. Jar Jena 2.10.0 asli
  (Apache License 2.0, dari Maven Central) diletakkan paling depan di
  classpath agar Pellet tetap berjalan. SHA-256:
  `F4C5DDFF30D3E53F6CECB473A6ADC60CEEBA21EA7D7E363C696C2336480BC2AA`.
- **Protégé:** buka `onet_elearning_ontology.ttl`, lalu merge
  `swrl/onet_elearning_rules.ttl` (Refactor → Merge ontologies) dan jalankan
  Pellet/SWRLTab. Cara paling mudah tetap `python swrl/run_swrl.py`.
- **Batas SWRL:** tidak ada agregasi skor dan tidak ada negasi-asumsi-tertutup.
  WCR/DAI tetap di SPARQL/Python; R5 (hot technology gap) dan R6 (job zone)
  menunggu model `ToolCoverage` dan data job zone.
