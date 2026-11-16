# Rencana Proyek KBR — Expert System Evaluasi Kurikulum Rumpun IT

| Item | Keterangan |
| --- | --- |
| Versi | 3.0 |
| Tanggal | 16 November 2026 |
| Status | P0–P5 selesai (panel admin belum); P6 templat siap; P7 draf siap |
| Lingkup | Rumpun IT (Informatika, Sistem Informasi, Teknologi Informasi, Sains Data) |
| Sumber kompetensi | O*NET 31.0, 36 profil `15-` (tanpa ESCO) |
| Luaran | Expert system: unggah draft kurikulum → verdict per peran → umpan balik bertrace |
| Durasi | 38 hari kerja (5–6 minggu) |
| Ketentuan | Butir A–F dan H (form dosen; G tidak tercantum) |

**Riwayat revisi**

| Versi | Perubahan |
| --- | --- |
| 1.0 | Rencana awal berbasis O*NET + ESCO |
| 2.0 | O*NET-only, tambah arsitektur dan flowchart |
| 3.0 | Detail WBS, kebutuhan, API, pengujian, validasi manusia, keputusan yang dikunci |

---

## Daftar Isi

1. [Ringkasan eksekutif](#1-ringkasan-eksekutif)
2. [Tujuan dan indikator](#2-tujuan-dan-indikator)
3. [Lingkup, asumsi, dan pemangku kepentingan](#3-lingkup-asumsi-dan-pemangku-kepentingan)
4. [Ketentuan penilaian A–H](#4-ketentuan-penilaian-ah)
5. [Kondisi awal dan keputusan yang dikunci](#5-kondisi-awal-dan-keputusan-yang-dikunci)
6. [Kebutuhan fungsional dan non-fungsional](#6-kebutuhan-fungsional-dan-non-fungsional)
7. [Arsitektur sistem](#7-arsitektur-sistem)
8. [Desain pengetahuan](#8-desain-pengetahuan)
9. [Desain fungsional dan validasi manusia](#9-desain-fungsional-dan-validasi-manusia)
10. [Desain data dan API](#10-desain-data-dan-api)
11. [Ekstraksi PDF](#11-ekstraksi-pdf)
12. [Rencana kerja](#12-rencana-kerja)
13. [Pengujian dan evaluasi](#13-pengujian-dan-evaluasi)
14. [Risiko](#14-risiko)
15. [Diseminasi dan artikel](#15-diseminasi-dan-artikel)
16. [Kebutuhan dan keputusan terbuka](#16-kebutuhan-dan-keputusan-terbuka)
17. [Checklist bukti A–H](#17-checklist-bukti-ah)
18. [Struktur folder](#18-struktur-folder)
19. [Peran target per prodi](#19-peran-target-per-prodi)
20. [Referensi](#20-referensi)

---

## 1. Ringkasan Eksekutif

Proyek ini membangun **expert system** yang menilai keselarasan draft kurikulum program studi rumpun IT terhadap kebutuhan kompetensi pekerjaan pada O*NET 31.0. Pengguna mengunggah dokumen kurikulum; sistem mengekstrak mata kuliah, CPL, CPMK, materi, praktikum, dan asesmen beserta halaman sumbernya; pengguna memvalidasi pemetaan; mesin inferensi SWRL menetapkan status cakupan, kesenjangan, dan rekomendasi; antarmuka menampilkan verdict per peran target beserta alasannya.

**Masalah utama.** Peninjauan kurikulum dilakukan manual dan tidak konsisten. Pencocokan kata kunci menimbulkan dua kesalahan sekaligus: positif palsu (topik disebut tanpa praktik/asesmen dianggap tercakup) dan negatif palsu (ketiadaan bukti dianggap ketiadaan pengajaran). Selain itu, keputusan penilaian jarang dapat ditelusuri ke bukti dan halaman aslinya.

**Pendekatan.** Tiga lapis pengetahuan: (1) kebutuhan pekerjaan dari O*NET dengan Importance dan Level; (2) pengetahuan ahli penilaian kurikulum berupa rubrik bukti, ambang, kesesuaian jenjang–Job Zone, dan katalog rekomendasi; (3) aturan inferensi R1–R8 dalam SWRL yang dijalankan reasoner. Metrik agregat dihitung Python dari status hasil inferensi.

**Hasil yang diharapkan.** Satu analisis kurikulum menghasilkan verdict per peran (Ready / ReadyWithImprovements / NotReady), daftar gap berprioritas dengan kutipan halaman, rekomendasi per mata kuliah, serta ekspor laporan dan TTL bukti. Sistem bersifat konservatif dan human-in-the-loop.

**Status saat ini.** TBox 0.3.0 memuat lapisan pengetahuan ahli, dua rantai properti, dan 11 aturan SWRL; profil OWL 2 DL valid pada subset tanpa SWRL. ABox O*NET 25.934 triple, frontend 36 profil O*NET, backend Flask + Pellet berjalan, dan halaman unggah tersedia. Yang belum: validasi pemetaan manual di UI, panel admin, ground truth, diseminasi, dan artikel.

---

## 2. Tujuan dan Indikator

### 2.1 Tujuan

1. Memodelkan pengetahuan ahli evaluasi kurikulum ke dalam TBox SROIQ(D).
2. Menyatakan aturan penilaian dalam SWRL dan menjalankannya dengan Pellet.
3. Menyediakan expert system yang menerima unggahan PDF dan menghasilkan umpan balik bertrace.
4. Membuktikan sistem bekerja melalui kurikulum nyata, ground truth ahli, dan metrik akurasi.

### 2.2 Sasaran terukur

| Sasaran | Target | Tenggat |
| --- | --- | --- |
| TBox 0.3.0 valid | Profil OWL 2 DL valid, HermiT konsisten | P1 |
| Basis aturan | 8 aturan SWRL lulus unit test | P3 |
| Analisis end-to-end | 3 PDF terproses, hasil dapat di-query | P4 |
| Antarmuka | 5 layar selesai, demo tanpa intervensi developer | P5 |
| Akurasi | Kesesuaian status ≥ 80%, precision pemetaan ≥ 85% | P6 |
| Bukti diseminasi | Minimal 2 bentuk bukti | P7 |
| Artikel | Draft 8–10 halaman | P7 |

### 2.3 Indikator dan cara pembuktian

| Indikator | Cara dibuktikan |
| --- | --- |
| Validasi profil DL | Log ROBOT/OWL API tersimpan di `bukti/A_profil_dl.txt` |
| Konsistensi | Log HermiT |
| Aturan berjalan | Log Pellet + individu hasil inferensi di graph `inferred` |
| Isolasi analisis | Uji SPARQL dua analisis |
| Akurasi pemetaan | `ground-truth.csv` + skrip evaluasi |
| Reproduksibilitas | Model, versi, dan parameter tercatat di laporan |

---

## 3. Lingkup, Asumsi, dan Pemangku Kepentingan

### 3.1 Termasuk

- O*NET 31.0 sebagai satu-satunya sumber kompetensi (36 profil `15-`).
- Program studi Informatika, Sistem Informasi, Teknologi Informasi, Sains Data (S1/D4/D3).
- PDF berbasis teks dengan koreksi manusia.
- Enam status cakupan, empat metrik, tiga verdict.
- Unggah, ekstraksi, validasi, evaluasi, umpan balik, ekspor.

### 3.2 Tidak termasuk

- ESCO dan crosswalk ESCO–O*NET.
- PDF hasil pindai.
- Penilaian akreditasi otomatis atau pernyataan “kurikulum baik/buruk” mutlak.
- RAG, vector database, atau LLM sebagai inti penalaran.
- ML sebagai penentu status atau verdict.
- Multi-tenant dengan autentikasi penuh.

### 3.3 Asumsi dan ketergantungan

| Asumsi | Dampak jika gagal | Mitigasi |
| --- | --- | --- |
| Data O*NET 31.0 lengkap | Peran target tidak dapat dievaluasi | Kunci ke profil yang tersedia |
| PDF berbasis teks | Ekstraksi gagal | Tolak dengan pesan jelas |
| Pellet mendukung SWRL numerik | Butir D terancam | Uji hari pertama; pecah aturan |
| Validator ahli tersedia | Ground truth tidak ada | Batasi cakupan label |
| Java 21 dan Python tersedia | Fuseki/Pellet tidak jalan | Sudah terpasang di mesin kerja |

### 3.4 Pemangku kepentingan dan peran

| Peran | Tanggung jawab |
| --- | --- |
| Ketua tim | Koordinasi, keputusan lingkup, tanda tangan serah terima |
| Anggota KB/ontology | TBox, SWRL, validasi profil, Pellet |
| Anggota backend | API, ekstraksi, RDF, metrik, Fuseki |
| Anggota frontend | Lima layar, panel admin, ekspor |
| Dosen pembimbing | Review metodologi dan bukti |
| Kaprodi/dosen validator | Validasi pemetaan dan ground truth |

**RACI ringkas**

| Aktivitas | Ketua | KB | Backend | Frontend | Dosen | Kaprodi |
| --- | --- | --- | --- | --- | --- | --- |
| TBox 0.3.0 | A | R | C | I | C | I |
| SWRL | A | R | C | I | C | I |
| Backend | A | C | R | C | I | I |
| Frontend | A | I | C | R | I | I |
| Validasi pemetaan | A | C | I | R | I | R |
| Ground truth | A | R | C | I | C | R |
| Diseminasi/artikel | R | C | C | C | A | I |

R = Responsible, A = Accountable, C = Consulted, I = Informed.

---

## 4. Ketentuan Penilaian A–H

| Butir | Tuntutan | Luaran yang membuktikan | Fase |
| --- | --- | --- | --- |
| **A** | KB/Ontology Engineering setara SROIQ(D) | TBox 0.3.0, log profil DL, metrik ontologi, rantai properti, kelas terdefinisi | P1 |
| **B** | Task yang diselesaikan | T1–T9 dengan masukan, luaran, aturan | P1–P3 |
| **C** | Penggunaan tools | Protégé, Pellet, Fuseki, Flask, PyMuPDF, React, pytest | P1–P5 |
| **D** | Penalaran SWRL | 8 aturan, unit test, log inferensi, individu hasil | P3 |
| **E** | Luaran expert system | KB, inference engine, working memory, explanation, UI | P3–P5 |
| **F** | Bukti diseminasi | Video publik, submit artikel, HKI/poster | P7 |
| **H** | Draft artikel | 8–10 halaman dengan tabel metrik dan aturan | P7 |

**Prinsip pemenuhan**

1. Dibuktikan, bukan diklaim.
2. Pengetahuan ahli masuk KB dengan provenance.
3. Konservatif: `InsufficientEvidence` lebih dipilih daripada kesimpulan tanpa bukti.
4. Setiap status menunjuk requirement, aturan, premis, dan kutipan.
5. Manusia memutuskan pemetaan; sistem menyiapkan bahan keputusan.

---

## 5. Kondisi Awal dan Keputusan yang Dikunci

### 5.1 Aset pengetahuan

| Aset | Angka |
| --- | --- |
| TBox 0.3.0 | 68 kelas, 56 object property, 86 datatype property, 70 individu; 2.294 triple |
| Aturan SWRL | 11 aturan (R1–R8), dijalankan Pellet |
| Status ESCO | 0 referensi di TBox, katalog, dan data |
| Konstruksi | `hasKey` 5, `qualifiedCardinality` 29, `minQualifiedCardinality` 3, `inverseOf` 8, `oneOf` 12, `allValuesFrom` 12, `AllDisjointClasses` 12, `equivalentClass` 17, restriksi datatype 5 |
| Belum ada | `propertyChainAxiom` 0, `someValuesFrom` 0, `swrl:Imp` 0 |
| ABox O*NET | 25.934 triple, 5 okupasi, 2.250 requirement (805 elemen, 1.361 software, 84 task), 660 tool, 531 Hot Tech |
| Pemeriksaan ETL | 36 pemeriksaan OK, HermiT konsisten 136 detik |
| Frontend | React 19 + Vite 8, 22 test lulus, 36 profil O*NET |
| Dokumen | TIF 2024 (100 hlm), TI ITS 2023 (897 hlm), PSTI Unram 2022 (40 hlm), TI UNUSA 2021 (40 hlm), TI Unpad 2017 (54 hlm) |

### 5.2 Kesenjangan

| Komponen | Kondisi | Fase |
| --- | --- | --- |
| Validasi profil DL | Selesai pada subset TBox tanpa SWRL (ROBOT) | P1 |
| Uji coba aturan pada kurikulum | Sudah (fixture 6 status + gap) | P3 |
| Halaman pemetaan dan hasil | Selesai: unggah, koreksi ekstraksi, validasi pemetaan, hasil | P5 |
| Ground truth | Belum | P6 |
| Diseminasi & artikel | Belum | P7 |

### 5.3 Keputusan yang sudah dikunci

| Keputusan | Alasan | Konsekuensi |
| --- | --- | --- |
| O*NET-only, ESCO dihapus | Metrik butuh Importance dan Level | 18 kelas, 25 properti, 21 individu dihapus; 97 profil frontend dibuang |
| Tidak memakai RAG/LLM sebagai inti | Menjawab masalah berbeda; tidak traceable | Penalaran murni simbolik |
| Tidak memakai ML sebagai penentu | Data latih tidak ada; sulit dijelaskan | ML hanya opsi untuk pencarian kandidat |
| Backend wajib | SWRL berjalan di JVM | Flask + Pellet |
| Fuseki dipakai | SPARQL endpoint + isolasi graph | Named graph per analisis |
| Jena API tidak dipakai | Cukup HTTP SPARQL | Tidak ada kode Java |
| Validasi manusia wajib | Pertanggungjawaban | Hanya pemetaan Accepted yang dihitung |
| C_i maksimum 0,75 tanpa validasi | Konservatif | `FullyCovered` hanya dengan pemetaan Accepted |
| 36 peran O*NET | Cakupan rumpun IT | Prodi → peran dipetakan di KB |
| Lima dokumen uji | Kualitas bukti beragam | Menguji sikap konservatif |

---

## 6. Kebutuhan Fungsional dan Non-fungsional

### 6.1 Fungsional

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| FR-01 | Unggah PDF + metadata prodi, jenjang, tahun, peran target | Wajib |
| FR-02 | Ekstraksi teks dan tabel per halaman dengan nomor halaman | Wajib |
| FR-03 | Koreksi ekstraksi dan penyimpanan kutipan | Wajib |
| FR-04 | Usulan pemetaan bukti ke elemen O*NET dan software | Wajib |
| FR-05 | Validasi pemetaan: terima, tolak, ubah, tinjau | Wajib |
| FR-06 | Evaluasi per peran target | Wajib |
| FR-07 | Tampilan status, gap, rekomendasi, dan jejak aturan | Wajib |
| FR-08 | Ekspor laporan PDF/Markdown dan TTL | Wajib |
| FR-09 | Panel kebijakan ambang | Sebaiknya |
| FR-10 | Isolasi data antar analisis | Wajib |
| FR-11 | Evaluasi ulang setelah koreksi | Wajib |
| FR-12 | Riwayat keputusan validasi (siapa, kapan, alasan) | Wajib |

### 6.2 Non-fungsional

| ID | Kebutuhan | Target |
| --- | --- | --- |
| NFR-01 | Ekstraksi 100 halaman | ≤ 60 detik |
| NFR-02 | Inferensi satu analisis | ≤ 10 detik |
| NFR-03 | Reproduksibilitas | Versi model, aturan, dan parameter tercatat |
| NFR-04 | Ketersediaan offline | Berjalan tanpa internet |
| NFR-05 | Keamanan | Berkas hanya di server lokal; tanpa API eksternal |
| NFR-06 | Keterpeliharaan | Modul terpisah: ekstraksi, KB, inferensi, metrik, UI |
| NFR-07 | Lisensi | Atribusi O*NET CC BY 4.0 |

### 6.3 Aturan bisnis

- **BR-01:** hanya pemetaan `Accepted` yang dihitung sebagai bukti.
- **BR-02:** tanpa validasi, C_i maksimum 0,75.
- **BR-03:** verdict relatif terhadap peran target, bukan akreditasi.
- **BR-04:** “tidak ditemukan” ≠ “tidak diajarkan”.
- **BR-05:** skor dihitung atas Knowledge + Skill; Work Activity sebagai diagnostik.
- **BR-06:** perubahan ambang harus tercatat beserta alasannya.

---

## 7. Arsitektur Sistem

### 7.1 Konteks

```mermaid
flowchart LR
    K["Kaprodi / tim kurikulum"] --> S["Expert System Evaluasi Kurikulum"]
    D["Dosen penyusun RPS"] --> S
    S --> O["Laporan verdict, gap, rekomendasi"]
    S --- N["O*NET 31.0 (data referensi)"]
    S --- P["Protégé + Pellet (pengetahuan dan penalaran)"]
```

### 7.2 Kontainer

```mermaid
flowchart LR
    U["Pengguna"] --> FE["Frontend React 19 + Vite<br/>5 layar"]
    FE -->|"multipart PDF + JSON"| API["Backend Flask"]
    API --> EX["Ekstraksi PDF<br/>PyMuPDF"]
    API --> RDF["Pembentukan RDF<br/>rdflib"]
    RDF --> FRAME["Frame closed-world"]
    FRAME --> SW["SWRL R1–R8<br/>Pellet"]
    SW --> MET["Metrik & verdict<br/>WCR, UCR, DAI, HTCI"]
    MET --> FE
    API <-->|"SPARQL 1.1"| FJ[("Fuseki")]
    FJ --- G1[("kb:onet")]
    FJ --- G2[("kb:analysis/ID")]
    FJ --- G3[("kb:analysis/ID/inferred")]
    PR["Protégé + SWRLTab"] -.->|"TBox + rules"| FJ
    PR -.->|"berkas sama"| SW
```

### 7.3 Alur data

```mermaid
sequenceDiagram
    autonumber
    actor P as Pengguna
    participant F as Frontend
    participant B as Backend
    participant X as Fuseki
    participant R as Pellet

    P->>F: unggah PDF + metadata
    F->>B: POST /api/analyses
    B->>B: ekstraksi per halaman
    B-->>F: hasil ekstraksi
    P->>F: koreksi MK/CPL/CPMK/materi
    F->>B: PUT /extraction
    B-->>F: usulan pemetaan
    P->>F: terima / tolak / ubah
    F->>B: PUT /mappings
    B->>X: simpan RDF analisis
    B->>B: bentuk frame closed-world
    B->>R: jalankan SWRL
    R-->>B: status, gap, rekomendasi
    B->>X: simpan hasil inferensi
    B->>B: hitung metrik + verdict
    B-->>F: hasil per peran
    P->>F: ekspor laporan
```

### 7.4 Penyimpanan

| Named graph | Isi | Akses |
| --- | --- | --- |
| `kb:onet` | TBox 0.3.0 + ABox O*NET | Read-only |
| `kb:analysis/{id}` | Kurikulum, bukti, pemetaan, jejak validasi | Baca/tulis per analisis |
| `kb:analysis/{id}/inferred` | CoverageAssessment, GapFinding, Recommendation | Ditulis hasil inferensi |

Query aplikasi selalu menyertakan `GRAPH` yang sesuai. Uji isolasi menjadi gerbang P4.

Implementasi saat ini: backend menyimpan analisis sebagai berkas di `analyses/`. Jika `FUSEKI_URL` diatur, setiap evaluasi juga dicerminkan ke named graph `urn:kbr:analysis:{id}:{role}`, dan TBox+ABox dimuat ke `urn:kbr:onet` melalui `python -m scripts.load_fuseki`.

### 7.5 Deployment

| Komponen | Port | Proses |
| --- | --- | --- |
| Frontend | 5173 (dev) / 80 (static) | Node/Vite |
| Backend | 8000 | Python/Flask |
| Fuseki | 3030 | Java 21 |
| Pellet | — | JVM dari backend |

### 7.6 Keputusan arsitektur (ADR)

| ADR | Keputusan | Alternatif | Alasan |
| --- | --- | --- | --- |
| ADR-01 | Backend Flask | Semua di browser | SWRL butuh JVM |
| ADR-02 | Fuseki | rdflib file | Endpoint SPARQL + isolasi graph |
| ADR-03 | Pellet | HermiT, Drools | Dukungan SWRL dan built-in |
| ADR-04 | Frame closed-world | Negasi di OWL | OWL open-world |
| ADR-05 | Metrik di Python | SWRL aritmetika | Agregasi lebih sederhana dan teruji |
| ADR-06 | Validasi manusia | LLM/RAG | Pertanggungjawaban dan traceability |

---

## 8. Desain Pengetahuan

### 8.1 Perubahan TBox 0.3.0

**Sudah dihapus (manifest)**

| Kategori | Jumlah | Contoh |
| --- | --- | --- |
| Kelas ESCO/alignment | 18 | `EscoSkill`, `EscoOccupation`, `IscoGroup`, `Alignment`, `CandidateLink`, ketiga subkelas Alignment |
| Properti | 25 | `esco*`, `alignsEsco*`, `alignsOnet*`, `viaIscoGroup`, `basedOnAlignment`, `crosswalkSource`, `hasMatchType`, `hasReuseLevel`, `inIscoGroup`, `relevanceShare` |
| Individu | 21 | 6 `Coll*`, 5 `Align*`, 4 `Reuse*`, `FrameworkESCO`, `EscoEssential`, `EscoOptional`, `EscoEssentialGap`, `OfficialCrosswalk`, `HierarchyRollUp` |
| Referensi domain/range | 21 | Properti yang menunjuk kelas di atas |
| Aksioma disjointness | 5 dihapus, 7 dipertahankan | Termasuk `MappingCandidate` vs `Alignment` |
| Properti dipindahkan | 5 | Dari `CandidateLink` ke `MappingCandidate` |

Hasil eksekusi: 337 triple TBox dihapus, tersisa 51 kelas dan 1.336 triple, 0 referensi ESCO, HermiT menyatakan konsisten (1,9 detik). Laporan: `KBS-Curriculum/output/reports/tbox_0.3.0_checks.csv`.

Lapisan ahli dan aturan SWRL kemudian **sudah ditambahkan**: TBox kini 68 kelas, 56 object property, 86 datatype property, 70 individu, 2 rantai properti, dan 11 aturan SWRL.

**Ditambah**

| Kelas/properti | Fungsi | Contoh |
| --- | --- | --- |
| `ProgramProfile` | Prodi, jenjang, peran target, prioritas | `ProfilInformatika2024` |
| `EvaluationPolicy` | Ambang metrik dan verdict | `KebijakanDefaultS1` |
| `ReviewPolicy` | Ambang auto-accept | `AmbangPemetaanV1` |
| `ReadinessVerdict` | Tiga kelas verdict | `Ready`, `ReadyWithImprovements`, `NotReady` |
| `RuleSpec` | Aturan sebagai entitas | `R1` … `R8` |
| `TermLexicon` | Sinonim ID/EN | `IstilahBasisData` |
| `maxToleratedJobZone` | Batas per jenjang | D3=3, D4=4, S1=5 |
| `Analysis` | Sesi unggah | `AnalisisTIF2024` |
| `AbilityRequirement` | Tipe ability yang eksplisit | 52 requirement diretype |

### 8.2 Konstruksi SROIQ(D)

| Konstruksi | Status | Keterangan |
| --- | --- | --- |
| `hasKey` | Ada | Kunci unik |
| Qualified cardinality | Ada | Requirement–elemen |
| `inverseOf` | Ada | Penelusuran dua arah |
| `oneOf` | Ada | Enumerasi status |
| Restriksi datatype | Ada | Skala IM/LV |
| `propertyChainAxiom` | Ditambah | `hasRequirement ∘ forElement → requiresElement` |
| `someValuesFrom` | Ditambah | Kelas terdefinisi |
| `swrl:Imp` | Ditambah | R1–R8 |

### 8.3 Kelas inti

```mermaid
classDiagram
    class Occupation
    class OnetOccupation
    class Requirement
    class ElementRequirement
    class AbilityRequirement
    class SoftwareRequirement
    class TaskRequirement
    class OnetElement
    class KnowledgeElement
    class SkillElement
    class WorkActivityElement
    class SoftwareTool
    class TaskStatement
    class Curriculum
    class Course
    class LearningEvidence
    class CoverageAssessment
    class GapFinding
    class Recommendation

    Occupation <|-- OnetOccupation
    Requirement <|-- ElementRequirement
    Requirement <|-- AbilityRequirement
    Requirement <|-- SoftwareRequirement
    Requirement <|-- TaskRequirement
    OnetElement <|-- KnowledgeElement
    OnetElement <|-- SkillElement
    OnetElement <|-- WorkActivityElement
    Occupation "1" --> "*" Requirement
    Requirement --> OnetElement
    Requirement --> SoftwareTool
    Requirement --> TaskStatement
    Curriculum "1" --> "*" Course
    Course "1" --> "*" LearningEvidence
    CoverageAssessment --> Requirement
    CoverageAssessment --> LearningEvidence
    GapFinding --> CoverageAssessment
    Recommendation --> GapFinding
```

### 8.4 Aturan SWRL

| Kode | Anteseden (ringkas) | Konsekuen |
| --- | --- | --- |
| R1 | `evidenceCount = 0` | `NotCovered`, C_i = 0,00 |
| R2a | level bukti ≤ 2, tanpa praktikum | `Introductory`, C_i = 0,25 |
| R2b | praktikum terbatas, asesmen kurang | `Partial`, C_i = 0,50 |
| R2c | praktikum + asesmen non-proyek | `Substantial`, C_i = 0,75 |
| R3 | L_curr ≥ L_req, praktikum, asesmen, pemetaan Accepted | `FullyCovered`, C_i = 1,00 |
| R4 | `extractionQuality` rendah, tanpa CPMK | `InsufficientEvidence` |
| R5 | IM ≥ 4,0 dan C_i ≤ 0,25 | `GapFinding` CriticalGap + prioritas |
| R6 | `toolEvidenceCount = 0` pada Hot Tech | `GapFinding` HotTechGap |
| R7 | Job Zone peran > batas jenjang | `advisoryNote` |
| R8 | similarity 0,65–0,85 atau PendingReview | `requiresHumanReview` |

Contoh bentuk SWRL:

```text
CoverageAssessment(?a) ^ assessesRequirement(?a, ?r) ^ evidenceCount(?a, 0)
  -> hasCoverageStatus(?a, NotCovered) ^ coverageValue(?a, 0.0)

CoverageAssessment(?a) ^ maxEvidenceLevel(?a, ?m) ^ swrlb:lessThanOrEqual(?m, 2)
  ^ hasPracticumEvidence(?a, false)
  -> hasCoverageStatus(?a, Introductory) ^ coverageValue(?a, 0.25)
```

### 8.5 Frame closed-world

Sebelum penalaran, backend membuat satu `CoverageAssessment` per requirement dan mengisi:

| Fakta | Sumber | Sifat |
| --- | --- | --- |
| `evidenceCount` | jumlah pemetaan Accepted | Tertutup |
| `maxEvidenceLevel` | rubrik bukti | Tertutup |
| `hasPracticumEvidence` | pemetaan bidang praktikum | Tertutup |
| `hasAssessmentEvidence` | pemetaan bidang asesmen | Tertutup |
| `extractionQuality` | hasil ekstraksi | Tertutup |
| `toolEvidenceCount` | pemetaan software | Tertutup |

Fakta ini hasil pembukuan data, bukan aturan penilaian. Dengan begitu aturan SWRL tetap deklaratif dan dapat diaudit.

### 8.6 Status, metrik, verdict

| Status | Aturan | C_i |
| --- | --- | --- |
| NotCovered | R1 | 0,00 |
| Introductory | R2a | 0,25 |
| Partial | R2b | 0,50 |
| Substantial | R2c | 0,75 |
| FullyCovered | R3 | 1,00 |
| InsufficientEvidence | R4 | — |

| Metrik | Rumus/definisi |
| --- | --- |
| WCR | Σ(w × C_i) / Σw × 100% |
| UCR | Persentase elemen dengan C_i ≥ 0,5 |
| DAI | L_curr / L_req |
| HTCI | Persentase Hot Technology tercakup |

| Verdict | Syarat |
| --- | --- |
| Ready | WCR ≥ 70, UCR ≥ 60, HTCI ≥ 60, DAI ≥ 0,8, tanpa critical gap |
| ReadyWithImprovements | WCR ≥ 50 dan critical gap ≤ 2 |
| NotReady | Selain di atas |

### 8.7 Contoh inferensi

| Langkah | Isi |
| --- | --- |
| Bukti | CPMK “menulis query SQL dan normalisasi” halaman 53 |
| Pemetaan | Diterima ke elemen Database (IM 4,4; LV 4,5) |
| Fakta frame | `evidenceCount 1`, `maxEvidenceLevel 3`, praktikum ya, asesmen ya |
| Aturan | L_curr 4,0 < L_req 4,5 → R2c `Substantial`, C_i 0,75 |
| Gap | Bukan critical (C_i 0,75) tetapi DAI < 1 → masuk daftar perbaikan |
| Rekomendasi | Tambah praktikum/asesmen yang menuntut kedalaman 4,5 |

---

## 9. Desain Fungsional dan Validasi Manusia

### 9.1 Alur pengguna

```mermaid
flowchart TD
    A([Mulai]) --> B["Pilih prodi, jenjang, tahun"]
    B --> C["Unggah PDF"]
    C --> D{"PDF berbasis teks?"}
    D -- Tidak --> E["Tolak dan minta PDF teks"] --> C
    D -- Ya --> F["Ekstraksi per halaman"]
    F --> G["Koreksi MK/CPL/CPMK/materi/asesmen"]
    G --> H{"Data inti benar?"}
    H -- Belum --> G
    H -- Ya --> I["Sistem mengusulkan pemetaan"]
    I --> J{"Validasi pemetaan"}
    J -- "Tolak/ubah" --> I
    J -- Terima --> K["Simpan RDF analisis"]
    K --> L["Frame closed-world + SWRL"]
    L --> M["Metrik + verdict"]
    M --> N["Tampilkan hasil dan bukti"]
    N --> O{"Perlu revisi?"}
    O -- Ya --> G
    O -- Tidak --> P["Ekspor laporan + TTL"]
    P --> Q([Selesai])
```

### 9.2 Layar

| Layar | Komponen | Keluaran |
| --- | --- | --- |
| 1. Unggah | Pilih prodi, jenjang, tahun, peran, unggah PDF | `analysisId` |
| 2. Koreksi | Penampil PDF, formulir MK, CPL, CPMK, materi, praktikum, asesmen | Data tervalidasi |
| 3. Pemetaan | Daftar kandidat, kutipan, skor, alasan, filter status | `MappingCandidate` |
| 4. Evaluasi | Pilih peran, progres, ringkasan | Status dan metrik |
| 5. Hasil | Verdict, gap, rekomendasi, jejak aturan, ekspor | Laporan |

### 9.3 Status siklus

| Status | Arti | Transisi |
| --- | --- | --- |
| `uploaded` | PDF diterima | `extracted`/`rejected` |
| `extracted` | Ekstraksi selesai | `reviewed` |
| `reviewed` | Koreksi selesai | `mapped` |
| `mapped` | Pemetaan tervalidasi | `evaluated` |
| `evaluated` | Hasil tersedia | `exported` |
| `exported` | Laporan tersimpan | `evaluated` (jika diubah) |
| `rejected` | PDF tidak memenuhi syarat | `uploaded` |

### 9.4 Validasi manusia

Validasi terjadi di dua titik: koreksi ekstraksi dan validasi pemetaan. Keputusan akhir (menerima laporan) adalah titik ketiga yang bersifat kebijakan.

| Status pemetaan | Arti | Efek |
| --- | --- | --- |
| `AutoCandidate` | Usulan skor tinggi | Belum dihitung |
| `PendingReview` | Perlu diperiksa | Tidak dihitung; memicu R8 |
| `Accepted` | Disetujui | Dihitung sebagai bukti |
| `Rejected` | Ditolak | Tidak dihitung; tersimpan |

**Aturan auto-accept:** istilah cocok persis atau lewat leksikon, kutipan ditemukan pada halaman yang disebut, dan skor melewati ambang. Selain itu wajib tinjauan.

**Jejak validasi:** siapa, kapan, keputusan, alasan, dan salinan kutipan.

### 9.5 Pesan dan kesalahan

| Kode | Pesan | Tindakan |
| --- | --- | --- |
| E-101 | PDF hasil pindai tidak didukung | Minta PDF teks |
| E-102 | Tidak ditemukan CPMK | Lanjut sebagai InsufficientEvidence |
| E-201 | Kutipan tidak ditemukan pada halaman | Tolak auto-accept |
| E-301 | Fuseki tidak dapat dihubungi | Tampilkan fallback/mode baca |
| E-401 | Reasoner gagal | Tampilkan log, blokir verdict |

---

## 10. Desain Data dan API

### 10.1 Endpoint

| Method | Path | Fungsi |
| --- | --- | --- |
| POST | `/api/analyses` | Unggah PDF + metadata |
| GET | `/api/analyses/{id}` | Status analisis |
| GET/PUT | `/api/analyses/{id}/extraction` | Baca/simpan koreksi |
| POST | `/api/analyses/{id}/suggest-mappings` | Usulan pemetaan |
| PUT | `/api/analyses/{id}/mappings` | Validasi pemetaan |
| POST | `/api/analyses/{id}/runs` | Jalankan evaluasi |
| GET | `/api/analyses/{id}/runs/{runId}` | Hasil run |
| GET | `/api/analyses/{id}/report` | Laporan md/pdf |
| GET | `/api/analyses/{id}/graph` | Ekspor TTL |
| GET/PUT | `/api/policy` | Ambang kebijakan |

### 10.2 Contoh payload

```http
POST /api/analyses
Content-Type: multipart/form-data

file=@kurikulum-tif-2024.pdf
meta={"programProfileId":"ProfilInformatika2024","degree":"S1","year":2024,
      "roles":["15-1252.00","15-1211.00","15-1242.00"]}
```

```json
{
  "analysisId": "an-2026-0001",
  "status": "extracted",
  "courses": 42,
  "cpmk": 325,
  "pages": 100,
  "warnings": ["2 mata kuliah tanpa CPMK"]
}
```

```json
{
  "mappingId": "map-001",
  "evidenceId": "ev-053",
  "elementId": "2.C.3.a",
  "score": 0.87,
  "status": "PendingReview",
  "quote": "Mahasiswa mampu menulis query SQL dan normalisasi basis data.",
  "page": 53
}
```

### 10.3 Kode kesalahan

| HTTP | Kode | Arti |
| --- | --- | --- |
| 400 | E-101 | PDF tidak valid/pindai |
| 404 | E-404 | Analisis tidak ditemukan |
| 409 | E-409 | Evaluasi dijalankan saat pemetaan belum siap |
| 500 | E-500 | Kegagalan reasoner/penyimpanan |

---

## 11. Ekstraksi PDF

### 11.1 Adapter

| Format | Ciri | Strategi | Risiko |
| --- | --- | --- | --- |
| TIF 2024 | Blok `Kode MK`, `CPMK-n`, `(CPL: ...)` | Anchor-based per blok | Blok terpotong antarhalaman |
| TI ITS 2023 | RPS per mata kuliah, bilingual, 897 hlm | Indeks seksi + rentang halaman | Waktu proses besar |
| PSTI/UNUSA | Tabel MK + SKS | Rekonstruksi kolom dari koordinat kata | Kolom berselang |
| Unpad 2017 | Buku pedoman | Ekstraksi struktur kurikulum | Format tidak konsisten |

### 11.2 Prinsip

- Ekstraksi deterministik; tidak ada LLM di jalur ini.
- Setiap baris menyimpan halaman dan kutipan.
- Hasil selalu dapat dikoreksi manusia.
- PDF pindai ditolak, bukan ditebak.

---

## 12. Rencana Kerja

### 12.1 Ringkasan fase

| Fase | Fokus | Hari | Gerbang |
| --- | --- | --- | --- |
| P0 | Kunci data dan repo | 2 | Data lengkap, TBox terekstrak |
| P1 | TBox 0.3.0 | 4 | Profil DL valid, HermiT konsisten, 36 cek lolos |
| P2 | ABox 36 peran + profil prodi | 3 | Nol pelanggaran |
| P3 | SWRL | 5 | 8 aturan lulus uji |
| P4 | Backend | 7 | 3 PDF end-to-end, isolasi lulus |
| P5 | Frontend | 7 | Demo 5 layar |
| P6 | Evaluasi | 4 | Ambang akurasi tercapai |
| P7 | Diseminasi + artikel | 6 | Butir F dan H |

Progres per 17 November 2026: **P0–P4 selesai** (ESCO dihapus, TBox 0.3.0 dengan lapisan ahli dan 11 aturan SWRL, backend Flask, ekstraksi PDF, evaluasi Pellet, laporan). **P5 selesai** untuk lima layar inti (unggah, koreksi, validasi pemetaan, evaluasi, hasil); panel admin belum. **P6** menyiapkan template dan skrip evaluasi. **P7** menyiapkan draf artikel dan rencana diseminasi.

### 12.2 Detail tugas

| ID | Tugas | Luaran | Dep | Hari |
| --- | --- | --- | --- | --- |
| T0.1 | Inisialisasi git, `.gitignore` | Repo bersih | — | 0,5 |
| T0.2 | Hapus data ESCO | `data/` bersih | — | 0,5 |
| T0.3 | Ekstrak TBox dari berkas gabungan | `ontology/*.ttl` | — | 0,5 |
| T0.4 | Baseline 36 pemeriksaan ETL | Laporan | T0.3 | 0,5 |
| T1.1 | Hapus 18 kelas, 21 properti, 10 individu | TTL 0.3.0 | T0.3 | 1 |
| T1.2 | Rewire domain/range dan disjointness | TTL konsisten | T1.1 | 1 |
| T1.3 | Tambah lapisan ahli | TTL | T1.1 | 0,75 |
| T1.4 | Tambah rantai dan kelas terdefinisi | TTL | T1.3 | 0,5 |
| T1.5 | Naikkan versi dan bersihkan dokumentasi | TTL | T1.4 | 0,25 |
| T1.6 | Validasi profil DL | Log | T1.5 | 0,25 |
| T1.7 | HermiT + regresi 36 cek | Log | T1.6 | 0,25 |
| T2.1 | ABox 36 peran | TTL | T1.7 | 1 |
| T2.2 | ProgramProfile per prodi | TTL | T2.1 | 0,5 |
| T2.3 | AbilityRequirement + retype | TTL | T2.1 | 0,5 |
| T2.4 | Regenerasi katalog O*NET-only | JSON + test | T2.1 | 1 |
| T3.1 | Spesifikasi frame closed-world | Dokumen + kode | T2.2 | 0,5 |
| T3.2 | R1–R4 | SWRL + fixture | T3.1 | 1 |
| T3.3 | R5–R8 | SWRL + fixture | T3.2 | 1 |
| T3.4 | Uji Pellet + built-in | Log spike | T3.1 | 0,5 |
| T3.5 | Differential test vs Python | Test | T3.3 | 0,75 |
| T3.6 | Log dan individu hasil | Bukti | T3.3 | 0,75 |
| T3.7 | Dokumentasi aturan | `rules/README` | T3.3 | 0,5 |
| T4.1 | Kerangka backend | API skeleton | T3.3 | 0,5 |
| T4.2 | Empat adapter ekstraksi | Modul | T4.1 | 2 |
| T4.3 | Pembentuk RDF | Modul | T4.1 | 1 |
| T4.4 | Lapisan Fuseki/rdflib | Modul | T4.3 | 1 |
| T4.5 | Layanan evaluasi | Modul | T3.3, T4.4 | 1 |
| T4.6 | Generator laporan | Modul | T4.5 | 0,75 |
| T4.7 | Uji API + isolasi | Test | T4.6 | 0,75 |
| T5.1 | Bersihkan ESCO frontend | Katalog 36 profil | T2.4 | 0,5 |
| T5.2 | Layar unggah | UI | T4.1 | 1 |
| T5.3 | Layar koreksi | UI + PDF viewer | T4.2 | 1,5 |
| T5.4 | Layar pemetaan | UI + status | T4.2 | 1,5 |
| T5.5 | Layar hasil + ekspor | UI | T4.6 | 1,5 |
| T5.6 | Panel kebijakan | UI | T4.5 | 0,5 |
| T5.7 | Uji end-to-end | Skenario | T5.5 | 0,5 |
| T6.1 | Protokol ground truth | Form + panduan | T5.7 | 1 |
| T6.2 | Label ahli | CSV | T6.1 | 1 |
| T6.3 | Skrip evaluasi | Laporan akurasi | T6.2 | 1 |
| T6.4 | Kalibrasi ambang (jika perlu) | Catatan perubahan | T6.3 | 1 |
| T7.1 | Video demo | Tautan | T5.7 | 1 |
| T7.2 | Submit diseminasi | Bukti | T7.1 | 1 |
| T7.3 | Draft artikel | Dokumen | T6.3 | 2,5 |
| T7.4 | Paket serah terima | Zip + checklist | T7.3 | 1,5 |

### 12.3 Timeline

```text
Minggu      1   2   3   4   5   6
P0          ██
P1            ████
P2                ███
P3                  █████
P4                       ███████
P5                          ███████
P6                              ████
P7                          ██████
```

**Jalur kritis:** T0.3 → T1.1 → T1.2 → T1.6 → T3.3 → T4.5 → T5.5 → T6.3 → T7.3.

### 12.4 Definition of Done

- **P1:** profil DL valid, HermiT konsisten, 36 cek lolos, tidak ada kelas tidak terpenuhi.
- **P3:** setiap aturan punya fixture; hasil SWRL identik dengan Python pada 20 kasus.
- **P4:** tiga PDF terproses; hasil dapat di-query; uji isolasi lulus.
- **P5:** lima layar selesai tanpa intervensi developer.
- **P6:** laporan akurasi memuat precision/recall dan kesesuaian status.

---

## 13. Pengujian dan Evaluasi

### 13.1 Jenis uji

| Jenis | Cakupan | Alat |
| --- | --- | --- |
| Unit | Bobot, status, aturan, laporan | pytest, vitest |
| Integrasi | API + Fuseki + Pellet | pytest |
| Differential | SWRL vs Python | pytest |
| Isolasi | Analisis A vs B | SPARQL |
| Golden metrics | WCR/UCR/DAI/HTCI | pytest |
| Ekstraksi | 3 PDF vs anotasi | Skrip evaluasi |
| Profil DL | SROIQ(D) | ROBOT/OWL API |

### 13.2 Kasus uji

| ID | Kasus | Harapan |
| --- | --- | --- |
| TC-01 | Kurikulum tanpa CPMK | Dominan InsufficientEvidence |
| TC-02 | CPMK tanpa praktikum | R2a/R2b |
| TC-03 | Praktikum + asesmen, level cukup | R3 |
| TC-04 | Level rendah | R2c |
| TC-05 | Hot Tech absen | R6 |
| TC-06 | Job Zone peran > jenjang | R7 |
| TC-07 | Pemetaan sangat mirip | AutoCandidate |
| TC-08 | Pemetaan meragukan | PendingReview |
| TC-09 | Pemetaan ditolak | Tidak dihitung |
| TC-10 | Dua analisis paralel | Tidak bocor |
| TC-11 | PDF pindai | Ditolak |
| TC-12 | Koreksi setelah evaluasi | Hasil berubah |

### 13.3 Ground truth

- Label penuh: TIF 2024 (±40 MK).
- Spot-check: 20 requirement per peran untuk ITS dan Unram.
- Validator: kaprodi/dosen, 3–4 jam.
- Format: `evidenceId, elementId, decision, status_expected, note`.

### 13.4 Metrik dan ambang

| Metrik | Ambang |
| --- | --- |
| Kesesuaian status | ≥ 80% |
| Precision pemetaan | ≥ 85% |
| Recall pemetaan | Dilaporkan, target ≥ 70% |
| Kebocoran analisis | 0 |
| Waktu inferensi | ≤ 10 detik |

### 13.5 Ekspektasi hasil

| Dokumen | Ekspektasi |
| --- | --- |
| TIF 2024 | Banyak Substantial/Partial |
| TI ITS 2023 | FullyCovered pada MK berpraktikum |
| PSTI/UNUSA | InsufficientEvidence dominan |
| Unpad 2017 | Banyak bukti tidak memadai |

---

## 14. Risiko

| ID | Risiko | P | I | Mitigasi |
| --- | --- | --- | --- | --- |
| R-01 | Pellet/built-in SWRL gagal | M | T | Uji hari pertama; pecah aturan |
| R-02 | Dunia terbuka menghalangi R1/R6 | T | T | Frame closed-world |
| R-03 | Format PDF beragam | T | S | Empat adapter + koreksi |
| R-04 | Dua sumber angka | S | S | Satu pipeline + test |
| R-05 | Ground truth mahal | S | S | Batasi label |
| R-06 | Demo melambat | S | S | Inferensi graf kecil |
| R-07 | Diseminasi/artikel mepet | S | T | Mulai paralel P5 |
| R-08 | Repo besar | T | R | `.gitignore` |
| R-09 | Validator tidak tersedia | R | T | Pakai spot-check internal + dosen |
| R-10 | Kesalahan pemetaan lolos | S | T | Auto-accept ketat + audit sampel |

P = probabilitas (T/S/R), I = dampak (T/S/R).

---

## 15. Diseminasi dan Artikel

| Opsi | Bukti | Waktu |
| --- | --- | --- |
| Video demo publik | Tautan + tangkapan layar | 1 hari |
| Submit artikel seminar | Bukti submit/terima | 2–3 hari |
| HKI | Sertifikat | 1–2 minggu |
| Poster/ekspo | Sertifikat + foto | 2 hari |

**Kerangka artikel:** pendahuluan; related work; metode (akuisisi pengetahuan, TBox SROIQ(D), SWRL, arsitektur, ekstraksi); evaluasi (lima kurikulum, ground truth, precision/recall, kesesuaian status, waktu); diskusi dan keterbatasan; kesimpulan. Tabel wajib: metrik ontologi, aturan, hasil evaluasi, perbandingan dengan pencocokan kata kunci.

---

## 16. Kebutuhan dan Keputusan Terbuka

| Kebutuhan | Untuk | Status |
| --- | --- | --- |
| Nama tim, dosen, prodi | Serah terima | Menunggu |
| Tenggat penilaian | Penjadwalan | Menunggu |
| Template artikel | Butir H | Menunggu |
| Target diseminasi | Butir F | Menunggu |
| Validator ahli | P6 | Menunggu |
| Validasi peran per prodi | P2 | Menunggu kaprodi |
| TBox asli Protégé | P1 | Opsional |

---

## 17. Checklist Bukti A–H

| Bukti | Isi | Butir |
| --- | --- | --- |
| `bukti/A_profil_dl.txt` | Log validasi profil | A |
| `bukti/A_tbox_0.3.0_checks.csv` | Verifikasi TBox 0.3.0 dan penghapusan ESCO | A |
| `bukti/A_metrik_ontologi.csv` | Metrik ontologi | A |
| `bukti/B_tasks.md` | T1–T9 | B |
| `bukti/C_tools.md` | Tools + tangkapan layar | C |
| `bukti/D_swrl_rules.md` | Aturan + uji | D |
| `bukti/D_pellet_log.txt` | Log inferensi | D |
| `bukti/E_demo.mp4` | Demo | E |
| `bukti/F_submit.pdf` | Diseminasi | F |
| `bukti/H_draft_artikel.docx` | Artikel | H |

---

## 18. Struktur Folder

```text
D:\kbr\
├── data/                  # data O*NET
├── dokumen/               # lima PDF kurikulum
├── frontend/              # React 19 + Vite
├── ontology/              # TBox 0.3.0
├── rules/                 # SWRL R1–R8
├── pipeline/              # ETL katalog + TTL
├── backend/               # Flask API
├── analyses/              # TTL per analisis
├── bukti/                 # bukti A–H
├── KBS-Curriculum/        # output RDF + laporan ETL
├── docs/img/              # gambar arsitektur, alur, jadwal
└── Rencana-Proyek-KBR.md  # dokumen ini
```

---

## 19. Peran Target per Prodi

| Prodi | Peran target | Catatan |
| --- | --- | --- |
| Informatika S1 | Software Developers; Computer Systems Analysts; Database Administrators | Inti rekayasa perangkat lunak |
| Sistem Informasi S1 | Computer Systems Analysts; Business Intelligence Analysts; Database Administrators | Proses bisnis dan data |
| Teknologi Informasi S1 | Software Developers; Information Security Analysts; Network and Computer Systems Administrators | Infrastruktur dan keamanan |
| Sains Data S1 | Data Scientists; Business Intelligence Analysts; Statisticians | Analitik dan statistika |

> Wajib divalidasi kaprodi sebelum menjadi kebijakan default.

---

## 20. Referensi

1. O*NET 31.0 Database. U.S. Department of Labor, ETA. CC BY 4.0.
2. OWL 2 Web Ontology Language Profiles. W3C Recommendation, 2012.
3. SWRL: A Semantic Web Rule Language. W3C Member Submission, 2004.
4. Horrocks, Kutz, Sattler. The Even More Irresistible SROIQ. KR 2006.
5. Musen. The Protégé Project. AI Matters, 2015.
6. Apache Jena Fuseki Documentation.
7. Sirin et al. Pellet: A Practical OWL-DL Reasoner. JWS, 2007.
8. Panduan Penyusunan Kurikulum Pendidikan Tinggi. Kemendikbudristek.
9. Dokumen kurikulum: TIF 2024, TI ITS 2023, PSTI Unram 2022, TI UNUSA 2021, TI Unpad 2017.