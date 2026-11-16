# Draf Artikel

**Judul:** Expert System Berbasis Ontologi SROIQ(D) dan SWRL untuk Evaluasi Keselarasan Kurikulum Rumpun IT terhadap O*NET

**Status:** draf, belum disubmit. Angka evaluasi masih menggunakan pemetaan otomatis.

## Abstrak

Evaluasi keselarasan kurikulum IT umumnya dilakukan manual dan tidak dapat ditelusuri. Artikel ini merancang expert system yang memodelkan pengetahuan ahli penilaian kurikulum dalam ontologi OWL 2 DL, menyatakan aturan penilaian dalam SWRL, dan menjalankannya dengan reasoner Pellet. Sistem menerima PDF kurikulum, mengekstrak mata kuliah dan CPMK, memetakan bukti ke elemen O*NET, lalu menghasilkan status cakupan, kesenjangan, dan verdict per peran. Pada uji awal dengan kurikulum Informatika 100 halaman, sistem menghasilkan 66 mata kuliah, 11 aturan SWRL, dan verdict untuk tiga peran target. Keterbatasan utama adalah pemetaan bukti yang belum divalidasi ahli.

## 1. Pendahuluan

Kurikulum program studi IT berubah lebih lambat daripada kebutuhan industri. Peninjauan biasanya dilakukan dengan membaca dokumen dan berdiskusi, tanpa jejak yang menghubungkan keputusan dengan bukti. Pendekatan otomatis yang hanya mencocokkan kata kunci menghasilkan dua kesalahan: topik yang disebut tanpa praktikum dianggap tercakup, dan ketiadaan bukti dianggap ketiadaan pengajaran.

Kontribusi artikel ini:
1. TBox O*NET-only pada tingkat SROIQ(D) dengan lapisan pengetahuan ahli.
2. Aturan SWRL R1–R8 dengan frame closed-world untuk menangani negasi.
3. Arsitektur expert system yang dapat ditelusuri sampai halaman dokumen.
4. Evaluasi awal pada kurikulum nyata.

## 2. Kajian Terkait

Penilaian kurikulum berbasis kompetensi menekankan CPL dan CPMK yang terukur (Kemendikbudristek, 2021). O*NET menyediakan Importance dan Level yang dapat dipakai sebagai target kedalaman. Ontologi dan SWRL telah dipakai untuk sistem pakar di domain lain, tetapi jarang untuk menilai keselarasan kurikulum dengan bukti halaman. Pendekatan berbasis LLM/RAG menghasilkan teks yang sulit diaudit; karena itu artikel ini memilih penalaran simbolik.

## 3. Metode

### 3.1 Akuisisi pengetahuan

Pengetahuan terdiri atas tiga lapis: kebutuhan pekerjaan (O*NET 31.0), pengetahuan ahli penilaian (rubrik bukti, ambang, kesesuaian jenjang–Job Zone, katalog rekomendasi), dan aturan keputusan. Pengetahuan ahli disimpan sebagai individu dengan provenance.

### 3.2 Ontologi

TBox memuat 68 kelas, 56 object property, 86 datatype property, dan 70 individu; 2.294 triple. Konstruksi SROIQ(D) yang dipakai mencakup `hasKey`, qualified cardinality, inverse, enumerasi, restriksi datatype, dua rantai properti, dan kelas terdefinisi. Pellet melaporkan profil **OWL 2** dengan DL expressivity **ALUROIQ(D)** dan menyatakan ontologi konsisten.

### 3.3 Aturan SWRL

Sebelas aturan (R1–R8 beserta varian) menetapkan status dan gap. Karena OWL menganut dunia terbuka, backend membentuk frame tertutup per requirement: jumlah bukti, level bukti, ada/tidak praktikum dan asesmen, kualitas ekstraksi, serta jumlah bukti software. Fakta ini adalah pembukuan data, bukan aturan penilaian. Contoh aturan:

```text
CoverageAssessment(?a) ^ extractionQuality(?a, 1) ^ evidenceCount(?a, 0)
  -> AssessmentNotCovered(?a)

CoverageAssessment(?a) ^ hasPracticumEvidence(?a, true)
  ^ hasAssessmentEvidence(?a, true) ^ currentLevel(?a, ?cl)
  ^ requiredLevel(?a, ?rl) ^ swrlb:lessThan(?cl, ?rl)
  -> AssessmentSubstantial(?a)
```

### 3.4 Arsitektur

Frontend React mengirim PDF ke backend Flask. Backend mengekstrak teks berhalaman (PyMuPDF), membentuk RDF (rdflib), menyusun frame, lalu menjalankan `pellet.Pellet realize` pada graf analisis. Kelas hasil inferensi dibaca kembali; metrik WCR, UCR, DAI, HTCI dan verdict dihitung Python. Hasil disimpan per analisis.

### 3.5 Ekstraksi dan pemetaan

Adapter TIF membaca blok `Kode MK`, `Nama MK`, `SKS`, dan `CPMK`. Pemetaan memakai leksikon bilingual dan kemiripan token. Pemetaan berstatus `Accepted` hanya jika melewati ambang; sisanya `PendingReview` dan tidak dihitung sebagai bukti.

## 4. Evaluasi

### 4.1 Setup

- Kurikulum: TIF 2024 (100 halaman, 66 mata kuliah).
- Peran: Software Developers, Data Scientists, Computer Systems Analysts.
- Aturan: 11; reasoner: Pellet.
- Pemetaan otomatis ambang 0,85, belum divalidasi ahli.

### 4.2 Hasil

| Peran | Verdict | WCR | UCR | DAI | HTCI |
| --- | --- | ---: | ---: | ---: | ---: |
| Software Developers | NotReady | 32,66 | 33,82 | 0,44 | 9,87 |
| Data Scientists | NotReady | 34,63 | 33,82 | 0,47 | 23,64 |
| Computer Systems Analysts | NotReady | 32,16 | 33,82 | 0,41 | 11,76 |

### 4.3 Validasi aturan

Fixture dengan enam assessment menghasilkan kelas yang diharapkan:
`AssessmentNotCovered`, `AssessmentIntroductory`, `AssessmentPartial`,
`AssessmentSubstantial`, `AssessmentFullyCovered`,
`AssessmentInsufficientEvidence`, ditambah `AssessmentCriticalGap`,
`AssessmentHotTechGap`, `NeedsReviewMapping`, dan `RunJobZoneWarning`.
Pellet menyatakan ontologi konsisten.

### 4.4 Keterbatasan

- Pemetaan otomatis belum divalidasi ahli; angka WCR/UCR bersifat indikatif.
- Ekstraksi CPMK masih heuristic; koreksi manusia diperlukan.
- Validasi profil OWL 2 DL dijalankan pada subset TBox tanpa SWRL; aturan SWRL berada di luar profil.
- Ground truth ahli belum tersedia; protokol dan template sudah disiapkan.

## 5. Diskusi

Hasil rendah bukan kegagalan sistem, melainkan cerminan bukti yang belum terpetakan. Sistem sengaja konservatif: pemetaan yang tidak melewati ambang tidak dihitung. Setelah validasi manusia, angka diperkirakan naik. Pendekatan simbolik juga memberi keuntungan audit: setiap status menunjuk aturan dan kutipan.

## 6. Kesimpulan

Expert system berbasis ontologi dan SWRL dapat dibangun untuk menilai keselarasan kurikulum IT. Kontribusi utamanya adalah pemisahan pengetahuan ahli, fakta, dan aturan, serta jejak keputusan sampai halaman dokumen. Pekerjaan lanjut: ground truth ahli, penyempurnaan pemetaan, dan diseminasi.

## Referensi

1. O*NET 31.0 Database. U.S. Department of Labor, ETA.
2. OWL 2 Web Ontology Language Profiles. W3C, 2012.
3. SWRL: A Semantic Web Rule Language. W3C Member Submission, 2004.
4. Horrocks, Kutz, Sattler. The Even More Irresistible SROIQ. KR 2006.
5. Sirin et al. Pellet: A Practical OWL-DL Reasoner. JWS, 2007.
6. Panduan Penyusunan Kurikulum Pendidikan Tinggi. Kemendikbudristek.
