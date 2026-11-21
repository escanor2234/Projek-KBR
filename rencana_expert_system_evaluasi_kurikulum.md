# Rencana Proyek Expert System Evaluasi Kurikulum Akademik Berbasis Kompetensi

> **Status dokumen:** Dokumen Perencanaan (Diperbarui — Sumber Data Murni O*NET)\
> **Fokus:** Menilai keselarasan dan cakupan kurikulum akademik terhadap standar kompetensi industri bidang Information Technology (IT) menggunakan **Database O\*NET (Release 31.0)** sebagai sumber data tunggal.

---

## 1. Ringkasan Proyek

Proyek ini bertujuan membangun **sistem pakar (*expert system*) berbasis pengetahuan untuk mengevaluasi keselarasan kurikulum akademik dengan standar kompetensi dunia kerja riil**, dengan fokus utama pada seluruh profil pekerjaan (*occupations*) di bidang **Information Technology (IT)**.

Dalam pembaruan arsitektur ini, sistem secara penuh mengadopsi **O\*NET (Occupational Information Network) Database** sebagai **sumber pengetahuan standar tunggal (*single source of occupational truth*)**. Taksonomi komprehensif O\*NET *Content Model* menyediakan metrik empiris terstandarisasi yang tidak hanya mencakup klasifikasi peran dan tugas, melainkan juga bobot kepentingan (*Importance*) serta kedalaman penguasaan (*Level*) dari setiap elemen kompetensi.

### Hubungan yang Dibangun oleh Sistem:
1. **Kebutuhan Kompetensi Industri (O\*NET):** Pengetahuan (*Knowledge*), Keterampilan Terapan (*Transferable Skills*), Keterampilan Dasar (*Essential Skills*), Piranti Lunak/Teknologi (*Software Skills / Hot Technologies*), dan Tugas Kerja (*Core Tasks*).
2. **Ukuran Empiris Industri:** Nilai *Importance* ($IM$) sebagai bobot kepentingan dan nilai *Level* ($LV$) sebagai ambang kedalaman yang dibutuhkan di dunia kerja.
3. **Bukti Pembelajaran Kurikulum:** Capaian Pembelajaran Lulusan (CPL), Capaian Pembelajaran Mata Kuliah (CPMK), Rencana Pembelajaran Semester (RPS), topik/silabus materi perkuliahan, beban SKS, praktikum/proyek, dan metode asesmen.
4. **Mesin Inferensi Berbasis Aturan (*Rule Engine*):** Aturan penalaran formal untuk menilai kecukupan cakupan kompetensi, pemenuhan standar kedalaman (*Depth Sufficiency*), dan modernitas teknologi perkuliahan.
5. **Kalkulasi Kuantitatif Berbobot (*Weighted Coverage Rate* / WCR):** Perhitungan skor agregat keselarasan kurikulum terhadap profil pekerjaan target.

> [!NOTE]
> Sistem ini **mengevaluasi kurikulum program studi**, bukan menilai performa atau kesiapan individu mahasiswa.

### Tujuan Utama:
-   Memetakan profil kompetensi standar industri IT berbasis taksonomi O\*NET-SOC (`15-xxxx.xx`).
-   Menilai ketercakupan kompetensi dalam kurikulum akademik (kategori: *Fully Covered*, *Partially Covered*, *Not Covered*, *Insufficient Evidence*).
-   Menghitung skor keselarasan berbobot (*Weighted Coverage Rate* - WCR) yang objektif dan terukur.
-   Mendeteksi kesenjangan kurikulum (*competency gap*, *depth gap*, dan *hot technology gap*).
-   Memberikan rekomendasi perbaikan kurikulum dan pemutakhiran silabus yang dapat ditelusuri (*explainable and traceable*).

---

## 2. Ruang Lingkup

### Cakupan Proyek:
-   **Domain Pekerjaan:** Pekerjaan bidang IT yang terdaftar dalam O\*NET Standard Occupational Classification (SOC) kelompok utama **15-0000** (*Computer and Mathematical Occupations*), seperti *Software Developers*, *Data Scientists*, *Database Administrators*, *Information Security Analysts*, *Network Architects*, dll.
-   **Katalog Kompetensi O\*NET:**
    -   *Knowledge Elements* (area teori keilmuan, misal *Computers and Electronics*, *Engineering and Technology*).
    -   *Transferable & Essential Skills* (keterampilan praktis, *Programming*, *Systems Analysis*, *Complex Problem Solving*, *Critical Thinking*).
    -   *Software Skills* (bahasa pemrograman, *framework*, database, dan piranti lunak dengan penanda *Hot Technology*).
    -   *Core Tasks & Detailed Work Activities (DWA)* (aktivitas dan tugas kerja nyata).
-   **Unit Evaluasi Kurikulum:** Dokumen kurikulum resmi program studi (D3, D4, atau S1), mencakup daftar mata kuliah, CPL, CPMK, RPS, silabus, dan asesmen.
-   **Analisis Kesenjangan:** Gap cakupan materi, kesenjangan kedalaman (*depth gap* terhadap target Level O\*NET), dan ketertinggalan teknologi (*outdated tools vs hot tech*).
-   **Validasi Tingkat Pendidikan:** Pemanfaatan *Job Zones* O\*NET untuk memastikan target pekerjaan selaras dengan jenjang akademik program studi.

### Di Luar Cakupan:
-   Penilaian kompetensi atau transkrip nilai individu mahasiswa.
-   Jaminan serapan kerja lulusan di industri.
-   Pengganti otoritas dosen/senat akademik dalam penetapan kurikulum (sistem berfungsi sebagai *decision support system* bagi pengelola kurikulum/kaprodi).
-   Pencocokan dangkal berbasis judul mata kuliah semata (*string matching* judul tanpa meneliti RPS/CPMK).

---

## 3. Sumber Pengetahuan: Database O\*NET

Proyek ini sepenuhnya memanfaatkan **O\*NET Database (Release 31.0)** sebagai basis data standar kompetensi dunia kerja. Rincian struktur, skema tabel, dan analisis fungsional 45 file CSV O\*NET telah didokumentasikan secara rinci pada:
👉 [Panduan dan Penjelasan Dataset O\*NET (Release 31.0)](file:///d:/PELAJARAN/Semester%205/KBR/Projek/data/database%20ONET/penjelasan_dataset_onet.md)

### 3.1 Mengapa O\*NET Menjadi Sumber Tunggal yang Memadai?
Pilihan untuk menggunakan O\*NET secara eksklusif (tanpa klasifikasi eksternal seperti ESCO) menyederhanakan arsitektur integrasi data dan menghilangkan inkonsistensi *crosswalk*, dengan keunggulan utama:
1. **Model Pengetahuan Terintegrasi (*Content Model*):** O\*NET memiliki hierarki terstruktur yang menghubungkan pekerjaan, karakteristik pekerja, pengetahuan, keterampilan, aktivitas kerja, hingga konteks organisasi secara konsisten.
2. **Ukuran Empiris Kuat (*Importance* & *Level*):** Tidak seperti taksonomi kualitatif murni, O\*NET menyertakan skor kepentingan (*Importance*) dan jangkar perilaku kedalaman (*Level with behavioral anchors*) yang dihasilkan dari survei ribuan praktisi dan analis jabatan.
3. **Katalog Teknologi Mutakhir (*Software Skills & Hot Tech*):** O\*NET memelihara daftar piranti lunak riil dan menandai tren industri terkini (*Hot Technology* dan *In Demand*), memudahkan audit modernitas kurikulum IT.
4. **Validasi Jenjang Akademik (*Job Zones*):** Menetapkan tingkat persiapan kerja (Job Zone 1 s.d. 5) dan profil tingkat pendidikan (`education.csv`), memastikan kesesuaian target program studi (misal jenjang S1 umumnya menyasar Job Zone 4).

### 3.2 Dataset O\*NET Prioritas (Arsitektur Bertahap)

Untuk memastikan implementasi terarah, pemanfaatan dataset O\*NET dibagi menjadi dua fase:

```mermaid
graph LR
    subgraph MVP["Fase MVP (6 File Wajib)"]
        F1["occupation_data.csv"]
        F2["knowledge.csv"]
        F3["transferable_skills.csv"]
        F4["software_skills.csv"]
        F5["job_zones.csv"]
        F6["scales_reference.csv & level_scale_anchors.csv"]
    end

    subgraph Expansion["Fase Pengayaan (Lanjutan)"]
        E1["task_statements.csv & task_ratings.csv"]
        E2["essential_skills.csv"]
        E3["work_styles.csv & abilities.csv"]
        E4["job_titles.csv & sample_of_reported_titles.csv"]
        E5["tasks_to_dwas.csv & work_activities.csv"]
    end

    MVP --> Expansion
```

#### A. Komponen Prioritas Utama (MVP):
1. **`occupation_data.csv` (🔴 Wajib):** Master katalog pekerjaan untuk memfilter kelompok profesi IT (prefix kode SOC `15-`).
2. **`knowledge.csv` (🔴 Wajib):** Standar area pengetahuan teori kurikulum lengkap dengan nilai *Importance* ($IM$) dan *Level* ($LV$).
3. **`transferable_skills.csv` (🔴 Wajib):** Standar keterampilan terapan dan pemecahan masalah (*Programming, Systems Analysis, Technology Design*) beserta $IM$ dan $LV$.
4. **`software_skills.csv` (🔴 Wajib):** Audit modernitas teknologi di silabus kurikulum dengan memanfaatkan flag `Hot Technology = 'Y'`.
5. **`job_zones.csv` (🔴 Wajib):** Validasi kelayakan jenjang pendidikan target pekerjaan terhadap program studi (misal Sarjana S1 $\leftrightarrow$ Job Zone 4).
6. **`scales_reference.csv` & `level_scale_anchors.csv` (🔴 Wajib):** Kamus skala normalisasi serta tolok ukur perilaku nyata untuk menentukan standar kedalaman materi.

#### B. Komponen Pengayaan (Fase Lanjutan):
1. **`task_statements.csv` & `task_ratings.csv`:** Uraian tugas kerja inti (*Core Tasks*) untuk validasi kesesuaian modul praktikum dan tugas besar perkuliahan.
2. **`essential_skills.csv`:** Evaluasi keterampilan literasi dasar (*Critical Thinking, Active Learning, Mathematics*).
3. **`abilities.csv` & `work_styles.csv`:** Evaluasi capaian kemampuan kognitif tingkat tinggi (HOTS) dan CPL aspek sikap (*Analytical Thinking, Attention to Detail*).
4. **`job_titles.csv`:** Kamus alias dan sinonim posisi industri untuk mendukung modul pencocokan NLP profil lulusan.

### 3.3 Sumber Data Kurikulum Akademik
Data kurikulum program studi yang diinputkan ke dalam sistem:
- **Identitas Program Studi & Jenjang:** Nama prodi, jenjang (D3/D4/S1), total SKS kelulusan.
- **Profil Lulusan & CPL:** Rumusan Capaian Pembelajaran Lulusan ranah Pengetahuan, Keterampilan Khusus, dan Sikap.
- **Katalog Mata Kuliah:** Kode MK, Nama MK, Bobot SKS (Teori/Praktikum), Semester, Mata Kuliah Prasyarat.
- **Rencana Pembelajaran Semester (RPS):**
    - CPMK (Capaian Pembelajaran Mata Kuliah) dan Sub-CPMK.
    - Deskripsi materi/topik mingguan.
    - Daftar tools / software / bahasa pemrograman yang digunakan di laboratorium.
    - Metode pembelajaran (*Project-Based Learning*, *Case Method*, praktikum).
    - Metode dan instrumen asesmen (soal ujian, rubrik tugas/proyek).

---

## 4. Konsep dan Model Pengetahuan

Dengan mengadopsi O\*NET sebagai sumber tunggal, **sistem tidak lagi memerlukan lapisan rekonsiliasi antar-taksonomi (*canonical crosswalk layer*)** yang rumit. Sistem mengadopsi secara langsung struktur hierarkis **O\*NET Content Model**.

### 4.1 Entitas Pengetahuan Utama

| Entitas | Deskripsi / Fungsi | Sumber Data |
|:---|:---|:---|
| `OnetOccupation` | Entitas profesi IT (kode O\*NET-SOC dan nama jabatan) | `occupation_data.csv` |
| `KnowledgeElement` | Area pengetahuan teoritis terstandar (misal: *Computers and Electronics*) | `knowledge.csv` |
| `SkillElement` | Keterampilan praktis/terapan (misal: *Programming*, *Systems Analysis*) | `transferable_skills.csv`, `essential_skills.csv` |
| `SoftwareTool` | Tools, piranti lunak, dan bahasa pemrograman industri | `software_skills.csv` |
| `TaskStatement` | Deskripsi tugas konkret di dunia kerja | `task_statements.csv` |
| `CompetencyRequirement` | Relasi kebutuhan kompetensi pekerjaan tertentu, memuat skor $IM$ dan $LV$ | Tabel asosiasi O\*NET |
| `Curriculum` | Kurikulum atau program studi yang dievaluasi | Dokumen Kurikulum |
| `Course` | Mata kuliah beserta beban SKS dan semester | Kurikulum Program Studi |
| `LearningOutcome` | CPL dan CPMK yang menjadi target capaian | Kurikulum / RPS |
| `LearningEvidence` | Bukti silabus, materi kuliah, praktikum, dan instrumen asesmen | RPS / Modul Ajar |
| `CoverageAssessment` | Hasil inferensi pemenuhan kompetensi beserta skor dan penjelasan | Output Rule Engine |
| `EvaluationResult` | Hasil agregat evaluasi keselarasan (WCR, gap, rekomendasi) | Output Sistem Pakar |

### 4.2 Skema Relasi (Graph Schema)

```mermaid
graph TD
    Curriculum["Curriculum (Program Studi)"] -->|has_course| Course["Course (Mata Kuliah)"]
    Course -->|has_outcome| LO["LearningOutcome (CPL / CPMK)"]
    Course -->|provides_evidence| Evidence["LearningEvidence (Silabus, Praktikum, Asesmen)"]
    
    Evidence -->|supports| Assessment["CoverageAssessment (Evaluasi Cakupan & Level)"]
    LO -->|mapped_to| Assessment

    Assessment -->|evaluates| Requirement["CompetencyRequirement (IM, LV, Target)"]
    
    Occ["OnetOccupation (O*NET-SOC 15-xxxx)"] -->|requires| Requirement
    Requirement -->|specifies_knowledge| Know["KnowledgeElement"]
    Requirement -->|specifies_skill| Skill["SkillElement"]
    Requirement -->|specifies_software| Soft["SoftwareTool (Hot Tech)"]
    Requirement -->|specifies_task| Task["TaskStatement"]
    
    Assessment -->|aggregates_to| Result["EvaluationResult (WCR, Gaps, Recommendations)"]
    Occ -->|target_of| Result
```

### 4.3 Prinsip Representasi Data:
- **Identitas Baku O\*NET:** Menggunakan `O*NET-SOC Code` (contoh: `15-1252.00`) dan `Element ID` O\*NET (contoh: `2.C.3.a`, `2.A.1.a`) sebagai *primary key* unik.
- **Integritas Versi:** Mencatat metadata versi database (`O*NET Release 31.0`).
- **Keterlacakan (*Provenance*):** Setiap penilaian dalam `CoverageAssessment` merekam ID mata kuliah, baris RPS/CPMK pendukung, dan elemen O\*NET yang dipetakan.

---

## 5. Strategi Pembobotan dan Ambang Kedalaman

Pembobotan dalam sistem ini bersumber langsung dari metrik empiris O\*NET:

### 5.1 Bobot Kepentingan Pekerjaan ($w_i$)
Nilai *Importance* ($IM_i \in [1.00, 5.00]$) dari `knowledge.csv` dan `transferable_skills.csv` digunakan sebagai dasar penentuan bobot kebutuhan industri.

Normalisasi skala $IM$ ke interval $[0, 1]$:
$$IM_{norm, i} = \frac{IM_i - IM_{min}}{IM_{max} - IM_{min}} = \frac{IM_i - 1.0}{5.0 - 1.0}$$

Bobot relatif kompetensi ke-$i$ terhadap seluruh kompetensi yang disyaratkan untuk pekerjaan target:
$$w_i = \frac{IM_{norm, i}}{\sum_{j=1}^{n} IM_{norm, j}}$$
Sehingga: $\sum_{i=1}^{n} w_i = 1.0$

### 5.2 Standar Ambang Kedalaman ($L_{req}$)
O\*NET menyediakan ukuran kedalaman melalui skala *Level* ($LV_i \in [0.00, 7.00]$):
- **$L_{req, i} = LV_i$**: Tingkat kemahiran minimum yang diharapkan industri.
- Deskripsi perilaku pada `level_scale_anchors.csv` dijadikan rubrik standar untuk menentukan estimasi kedalaman yang dicapai materi kurikulum ($L_{curr, i}$).

### 5.3 Rubrik Penilaian Cakupan Kurikulum ($C_i$)
Nilai pemenuhan cakupan kurikulum ($C_i \in [0.00, 1.00]$) dihitung berdasarkan integrasi bukti materi, kedalaman, dan asesmen:

| Nilai ($C_i$) | Status | Kriteria Operasional |
|:---:|:---:|:---|
| **0.00** | `NOT_COVERED` | Tidak ditemukan bukti CPL, CPMK, maupun materi pembelajaran yang relevan. |
| **0.25** | `INTRODUCTORY` | Disebutkan dalam silabus sebatas pengantar teoretis tanpa latihan terapan ($L_{curr} \ll L_{req}$). |
| **0.50** | `PARTIAL` | Dibahas dalam perkuliahan dengan praktikum terbatas, namun instrumen asesmen atau kedalaman belum memenuhi standar industri ($L_{curr} < L_{req}$). |
| **0.75** | `SUBSTANTIAL` | Cakupan materi dan praktikum kuat, namun bukti asesmen proyek komprehensif belum lengkap ($L_{curr} \approx L_{req}$). |
| **1.00** | `FULLY_COVERED` | Materi diajarkan tuntas, didukung praktikum/proyek mandiri, dan diuji dalam asesmen dengan tingkat kedalaman memenuhi standar ($L_{curr} \ge L_{req}$). |

### 5.4 Peran SKS sebagai Pengali Intensitas
SKS merefleksikan alokasi waktu dan beban studi mahasiswa, bukan jaminan kompetensi. Dalam evaluasi, SKS berfungsi memvalidasi apakah waktu pembelajaran memadai untuk mencapai level kedalaman yang ditargetkan:
- **Intensitas Ekuivalen:** Jika topik diajarkan selama 4 minggu pada mata kuliah 3 SKS (16 minggu), SKS ekuivalen $= \frac{4}{16} \times 3 = 0.75$ SKS.
- Aturan konsistensi: Suatu kompetensi dengan target $L_{req} > 5.0$ (kategori lanjut/spesialis) mustahil mencapai status `FULLY_COVERED` hanya dengan alokasi $\le 0.5$ SKS ekuivalen.

---

## 6. Rumus Weighted Coverage Rate (WCR) dan Metrik Evaluasi

### 6.1 Rumus Utama WCR
Skor keselarasan keseluruhan kurikulum terhadap pekerjaan IT target dihitung dengan rumus *Weighted Coverage Rate*:

$$WCR = \left( \sum_{i=1}^{n} w_i \times C_i \right) \times 100\%$$

*Di mana:*
- $w_i$: Bobot ternormalisasi kompetensi ke-$i$ (berdasarkan $IM$ O\*NET).
- $C_i$: Skor pemenuhan kurikulum untuk kompetensi ke-$i$ ($0.00 \le C_i \le 1.00$).
- $WCR$: Persentase keselarasan tertimbang kurikulum terhadap profil pekerjaan target ($0\% - 100\%$).

### 6.2 Metrik Evaluasi Pendamping
Untuk menghindari kesimpulan bias, WCR wajib didampingi 4 metrik spesifik:

1. **Unweighted Coverage Rate (UCR):**
   $$UCR = \frac{N_{\text{covered}}}{N_{\text{total}}} \times 100\%$$
   Menunjukkan persentase murni jumlah kompetensi yang tersentuh kurikulum tanpa pembobotan.

2. **Depth Alignment Index (DAI):**
   $$DAI = \frac{1}{|K_{\text{eval}}|} \sum_{i \in K_{\text{eval}}} \min\left(1.0, \frac{L_{curr, i}}{L_{req, i}}\right) \times 100\%$$
   Mengukur apakah kurikulum mengajarkan kompetensi hingga kedalaman yang diharapkan industri.

3. **Hot Technology Coverage Index (HTCI):**
   $$HTCI = \frac{N_{\text{hot tools in curriculum}}}{N_{\text{hot tools in O*NET for occupation}}} \times 100\%$$
   Mengukur modernitas piranti lunak/teknologi di laboratorium terhadap software berlabel `Hot Technology = 'Y'` pada O\*NET `software_skills.csv`.

4. **Evidence Confidence Score:**
   Rasio keterpenuhan bukti (CPL + CPMK + Silabus + Asesmen) terhadap total klaim cakupan, memastikan penilaian tidak didasarkan pada spekulasi.

---

## 7. Basis Aturan Inferensi (*Rule Engine*)

Mesin inferensi menggabungkan logika penalaran berbasis aturan dengan parameter O\*NET:

```mermaid
graph TD
    Start["Input: Elemen Kompetensi O*NET (IM, LV, HotTech)"] --> R_Evidence{"Apakah Ada Bukti Pembelajaran?"}
    R_Evidence -- Tidak --> R1["R1: Set NOT_COVERED (C_i = 0.0)"]
    R_Evidence -- Bukti Ambigu/Kurang --> R4["R4: Set INSUFFICIENT_EVIDENCE (C_i = 0.0, Flag Review)"]
    R_Evidence -- Ada Bukti --> R_Depth{"Evaluasi Kedalaman vs O*NET Level"}
    
    R_Depth -- "L_curr >= L_req & Asesmen Teruji" --> R3["R3: Set FULLY_COVERED (C_i = 1.0)"]
    R_Depth -- "L_curr < L_req atau Asesmen Kurang" --> R2["R2: Set PARTIAL / SUBSTANTIAL (C_i = 0.25 - 0.75)"]
    
    Start --> R_Tech{"Pemeriksaan Software Skills"}
    R_Tech -- "Hot Technology = 'Y' & Tidak di Silabus" --> R7["R7: Picu HOT_TECH_GAP Alert"]
    
    Start --> R_Zone{"Validasi Jenjang Akademik"}
    R_Zone -- "Prodi S1 vs O*NET Job Zone 5" --> R8["R8: Picu ADVANCED_PREPARATION Warning"]
```

### Rincian Aturan:
- **R1 (Not Covered):** JIKA tidak ditemukan kata kunci, CPL, CPMK, maupun topik silabus yang berkorelasi dengan elemen O\*NET, MAKA tetapkan status `NOT_COVERED`, $C_i = 0.0$, dan catat sebagai *Competency Gap*.
- **R2 (Partial Coverage & Depth Gap):** JIKA topik dibahas di silabus TETAPI $L_{curr} < L_{req}$ (berdasarkan jangkar perilaku `level_scale_anchors.csv`), MAKA tetapkan status `PARTIAL`, $C_i = 0.50$, dan tandai sebagai *Depth Gap*.
- **R3 (Full Coverage):** JIKA topik dibahas, didukung praktikum, diuji dalam evaluasi asesmen, dan memenuhi $L_{curr} \ge L_{req}$, MAKA tetapkan status `FULLY_COVERED` dan $C_i = 1.00$.
- **R4 (Insufficient Evidence):** JIKA hanya ditemukan nama mata kuliah tanpa rincian silabus/CPMK yang jelas, MAKA tetapkan status `INSUFFICIENT_EVIDENCE` (sistem tidak boleh mengasumsikan materi telah diajarkan).
- **R5 (Critical Gap Priority):** JIKA suatu elemen O\*NET memiliki $IM_i \ge 4.0$ (kategori sangat penting) DAN kurikulum memiliki $C_i \le 0.25$, MAKA klasifikasikan sebagai **`CRITICAL_GAP`** dengan prioritas rekomendasi tertinggi.
- **R6 (Hot Technology Audit):** JIKA sebuah software pada `software_skills.csv` memiliki status `Hot Technology = 'Y'` untuk pekerjaan sasaran TETAPI tidak tercantum dalam modul perkuliahan/praktikum, MAKA bangkitkan rekomendasi pemutakhiran tools teknologi perkuliahan (*Hot Tech Gap*).
- **R7 (Job Zone Validation):** JIKA kurikulum yang dievaluasi adalah jenjang Sarjana (S1) TETAPI pekerjaan sasaran memiliki `Job Zone = 5` (*requires Master/Ph.D.*), MAKA berikan notifikasi bahwa kesenjangan wajar terjadi pada kompetensi riset tingkat lanjut.

---

## 8. Alur Kerja Sistem (*End-to-End Pipeline*)

```mermaid
flowchart TD
    subgraph S1["1. Pipeline Ingesti O*NET"]
        A1["Unduh Dataset O*NET 31.0"] --> A2["Filter IT Occupations (SOC 15-xxxx)"]
        A2 --> A3["Ekstrak Knowledge, Skills, Tools, Level Anchors"]
        A3 --> A4["Bangun Knowledge Graph O*NET (Neo4j / Graph DB)"]
    end

    subgraph S2["2. Pipeline Dokumen Kurikulum"]
        B1["Dokumen Kurikulum (RPS, CPL, CPMK, Silabus)"] --> B2["Ekstraksi Teks & Metadata SKS"]
        B2 --> B3["Multilingual Embedding & Keyword Matcher"]
    end

    subgraph S3["3. Mesin Inferensi & Evaluasi"]
        A4 & B3 --> C1["Pemetaan Kandidat Bukti Pembelajaran"]
        C1 --> C2["Rule Engine (Aturan R1 - R7)"]
        C2 --> C3["Kalkulasi Skor (WCR, UCR, DAI, HTCI)"]
    end

    subgraph S4["4. Pelaporan & Rekomendasi"]
        C3 --> D1["Dashboard Visualisasi (Radar Chart & Matrix)"]
        C3 --> D2["Daftar Critical Gaps & Hot Tech Gaps"]
        C3 --> D3["Rekomendasi Pemutakhiran Kurikulum"]
    end
```

### Langkah Operasional:
1. **Ingest & Filter O\*NET:** Mengimpor tabel O\*NET, melakukan query filter terhadap pekerjaan IT (`O*NET-SOC Code LIKE '15-%'`), serta membangun relasi antar elemen.
2. **Ingest Kurikulum:** Mengurai dokumen CPL, CPMK, silabus, dan SKS mata kuliah ke dalam struktur entitas sistem.
3. **Penyelarasan Semantik (Bilingual Semantic Mapping):** Menggunakan teknik *multilingual embedding* untuk menjembatani terminologi kurikulum (Bahasa Indonesia) dengan taksonomi O\*NET (Bahasa Inggris).
4. **Verifikasi Bukti Pembelajaran:** Meninjau kecocokan bukti terhadap jangkar perilaku level kompetensi.
5. **Eksekusi Rule Engine:** Menetapkan status cakupan ($C_i$) dan skor kedalaman ($L_{curr}$).
6. **Kalkulasi Metrik:** Menghitung skor WCR, UCR, indeks kedalaman (DAI), dan gap teknologi (HTCI).
7. **Penyusunan Rekomendasi:** Menghasilkan laporan analitik per pekerjaan beserta usulan revisi silabus/mata kuliah.

---

## 9. Penyelarasan Bahasa dan Pemanfaatan NLP

Salah satu pertimbangan utama penggunaan O\*NET tunggal adalah perbedaan bahasa antara **taksonomi O\*NET (Bahasa Inggris)** dan **dokumen kurikulum Indonesia (Bahasa Indonesia)**.

### Strategi Pemetaan Semantik Terarah:
1. **Multilingual Sentence Embeddings:**
   Memanfaatkan model representasi lintas bahasa (seperti `paraphrase-multilingual-mpnet-base-v2` atau OpenAI text-embedding) untuk menghitung kesamaan semantik antara deskripsi CPMK/RPS berbahasa Indonesia dengan deskripsi elemen O\*NET berbahasa Inggris.
2. **Kamus Istilah IT Khusus (*Domain Thesaurus*):**
   Membangun tabel padanan terminologi IT lokal vs standar internasional (contoh: *"Rekayasa Perangkat Lunak"* $\leftrightarrow$ *"Software Engineering"*, *"Struktur Data"* $\leftrightarrow$ *"Data Structures"*, *"Basis Data"* $\leftrightarrow$ *"Database Management Systems"*).
3. **Pencocokan Entitas Piranti Lunak (*Named Entity Recognition - NER*):**
   Mencocokkan nama-nama software, library, dan bahasa pemrograman dari `software_skills.csv` (misal *Python, Docker, React, PostgreSQL*) langsung pada teks RPS dan silabus tanpa kendala bahasa.
4. **Human-in-the-Loop Validation:**
   Kandidat pemetaan otomatis dengan tingkat kemiripan ambang menengah ($0.65 \le \text{similarity} < 0.85$) diberi status `PENDING_REVIEW` untuk divalidasi oleh kaprodi/dosen pengampu.

---

## 10. Arsitektur Teknologi

| Lapisan Sistem | Teknologi Pilihan | Peran dan Tanggung Jawab |
|:---|:---|:---|
| **Data Ingestion & ETL** | Python, Pandas, SQLite | Ekstraksi, filtering kode SOC `15-`, dan normalisasi file CSV O\*NET 31.0. |
| **Knowledge Graph Storage** | Neo4j (Cypher) | Menyimpan graph relasi O\*NET (`Occupation` $\to$ `Element` $\to$ `Level/Anchors`) dan relasi kurikulum. |
| **Backend & Rule Engine** | Python, FastAPI | Menyediakan REST API, eksekusi aturan inferensi, dan perhitungan formula WCR. |
| **NLP & Semantic Matching** | Sentence-Transformers / LangChain | Ekstraksi teks RPS, embedding lintas bahasa, dan kalkulasi kesamaan semantik. |
| **Frontend / Antarmuka** | React / Next.js, Tailwind CSS / Vanilla CSS, Chart.js / Recharts | Dashboard evaluasi kurikulum, visualisasi radar chart keselarasan, dan audit gap. |
| **Penyimpanan Dokumen** | PostgreSQL / SQLite | Penyimpanan dokumen kurikulum, riwayat evaluasi, dan catatan validasi pakar. |

---

## 11. Modul Aplikasi yang Direncanakan

1. **IT Occupation Explorer:** Modul penelusuran katalog profesi IT O\*NET-SOC (`15-xxxx.xx`), deskripsi peran, dan daftar pekerjaan terkait.
2. **Competency Profile Viewer:** Modul penampil profil kompetensi pekerjaan (Knowledge, Skills, Software Tools, Tasks) beserta nilai Importance dan Level.
3. **Curriculum Manager:** Modul pengunggahan dan pengelolaan kurikulum, mata kuliah, SKS, CPL, CPMK, dan silabus RPS.
4. **Bilingual Competency Mapper:** Antarmuka peninjauan kecocokan materi kurikulum dengan elemen O\*NET dengan skor kemiripan semantik.
5. **Inference & Depth Engine:** Modul eksekusi aturan penalaran untuk menentukan status cakupan dan kepatuhan level kedalaman.
6. **WCR Calculator & Analytics:** Modul perhitungan skor WCR, UCR, DAI, dan HTCI secara real-time.
7. **Gap & Recommendation Explorer:** Tampilan rinci kesenjangan kurikulum (*critical gaps*, materi kurang mendalam, dan software usang) beserta rekomendasi solutif.
8. **Audit & Traceability Log:** Transparansi pembuktian (alasan sistem memberikan skor tertentu beserta kutipan silabus dan jangkar O\*NET).

---

## 12. Format Laporan Evaluasi Kurikulum

Untuk setiap pekerjaan IT yang dievaluasi, sistem menghasilkan laporan terstruktur:
1. **Ringkasan Eksekutif:**
   - Nama Pekerjaan & Kode O\*NET-SOC.
   - Nilai Akhir: **Weighted Coverage Rate (WCR)**, UCR, dan Depth Alignment Index.
   - Status Keselarasan Kurikulum.
2. **Distribusi Cakupan per Ranah:**
   - Ranah Teori (*Knowledge Coverage*).
   - Ranah Keterampilan Praktis (*Skills Coverage*).
   - Ranah Piranti Lunak (*Software & Hot Tech Coverage*).
3. **Daftar Kesenjangan Kritis (*Critical Competency Gaps*):**
   - Elemen dengan bobot tinggi ($IM \ge 4.0$) yang belum diajarkan di kurikulum.
4. **Analisis Kesenjangan Kedalaman (*Depth Gaps*):**
   - Topik yang sudah diajarkan namun kedalamannya belum memenuhi standar $L_{req}$ industri.
5. **Audit Modernitas Teknologi (*Hot Tech Gaps*):**
   - Daftar software berstatus *Hot Technology* yang absen dari silabus praktikum.
6. **Rekomendasi Aksi Perbaikan Kurikulum:**
   - Usulan penambahan materi pada mata kuliah tertentu.
   - Usulan pembaruan software praktikum di laboratorium.
   - Usulan pembuatan mata kuliah pilihan baru.

---

## 13. Manajemen Risiko dan Mitigasi

| Risiko Potensial | Dampak | Strategi Mitigasi Sistem |
|:---|:---|:---|
| **Perbedaan Bahasa (ID vs EN)** | Kesalahan pemetaan istilah lokal dengan O\*NET | Menggunakan *multilingual embeddings*, *domain-specific thesaurus*, dan validasi pakar (*Human-in-the-loop*). |
| **SKS Dianggap Kualitas Pengajaran** | Bias asumsi SKS besar pasti kompeten | Memperlakukan SKS hanya sebagai indikator intensitas waktu; evaluasi utama tetap pada CPMK, silabus, dan asesmen. |
| **Nama Mata Kuliah Terlalu Umum** | Estimasi bias berkeyakinan rendah | Mengharuskan input silabus mingguan/RPS; jika hanya ada nama MK, sistem membatasi status pada `INSUFFICIENT_EVIDENCE`. |
| **Granularitas Elemen O\*NET Berbeda** | *Knowledge* bersifat makro, sedangkan *Software* mikro | Memisahkan metrik evaluasi ke dalam domain tersendiri (*Knowledge Index*, *Skill Index*, *Software Index*) sebelum diagregasi. |
| **Skor WCR Diartikan Jaminan Kerja** | Salah paham interpretasi pengguna | Menampilkan batasan interpretasi secara eksplisit pada dashboard: WCR mengevaluasi kurikulum, bukan kemampuan lulusan. |
| **Pembaruan Database O\*NET** | Perubahan kode SOC atau bobot survei | Mencatat versi rilis database secara ketat (`O*NET 31.0`) pada setiap log evaluasi untuk menjamin reproduktifitas. |

---

## 14. Rencana Tahapan Pengembangan (Roadmap)

### Fase 1: Pra-Pemrosesan Data O\*NET (Minggu 1)
- Ekstrak dan bersihkan 6 file CSV prioritas dari O\*NET Database 31.0.
- Lakukan filter khusus untuk seluruh pekerjaan IT kelompok SOC `15-`.
- Buat skrip normalisasi skala Importance ($IM$) dan pemetaan level ($LV$).
- **Luaran:** Database relasional/graph lokal berisi master data kompetensi IT O\*NET.

### Fase 2: Struktur Data Kurikulum & Pipeline NLP (Minggu 2)
- Susun skema input data kurikulum (mata kuliah, SKS, CPL, CPMK, silabus RPS).
- Bangun modul *multilingual embedding* dan pencocokan teks kurikulum terhadap elemen O\*NET.
- **Luaran:** Modul ekstraksi teks kurikulum dan penemu kandidat relasi kompetensi.

### Fase 3: Rule Engine & Kalkulator WCR (Minggu 3)
- Implementasikan aturan penalaran R1 hingga R7.
- Implementasikan kalkulasi WCR, UCR, Depth Alignment Index, dan Hot Tech Gap.
- Uji konsistensi perhitungan menggunakan *dummy dataset* kurikulum dan verifikasi manual.
- **Luaran:** *Evaluation engine* berbasis Python yang teruji secara fungsional.

### Fase 4: Pengembangan Aplikasi Web & Visualisasi (Minggu 4 - 5)
- Bangun backend API menggunakan FastAPI.
- Bangun antarmuka dashboard menggunakan React: pemilihan occupation O\*NET, input kurikulum, visualisasi grafik keselarasan, dan audit gap.
- **Luaran:** Prototipe aplikasi web sistem pakar siap pakai.

### Fase 5: Pengujian & Validasi Ahli (Minggu 6)
- Uji sistem menggunakan dokumen kurikulum nyata dari program studi IT (misal Teknik Informatika / Sistem Informasi).
- Libatkan dosen/kaprodi untuk memvalidasi kesahihan pemetaan dan rekomendasi.
- **Luaran:** Dokumen laporan pengujian sistem dan evaluasi akurasi keselarasan kurikulum.

---

## 15. Referensi Resmi

- **O\*NET Resource Center & Database Releases:** <https://www.onetcenter.org/database.html>
- **O\*NET Online Occupational Directory:** <https://www.onetonline.org/>
- **O\*NET Content Model & Data Dictionary:** <https://www.onetcenter.org/content.html>
- **Panduan Dataset O\*NET Proyek:** [penjelasan_dataset_onet.md](file:///d:/PELAJARAN/Semester%205/KBR/Projek/data/database%20ONET/penjelasan_dataset_onet.md)

---

**Ringkasan Satu Kalimat:**  
Sistem pakar ini mengevaluasi keselarasan dan kedalaman kurikulum akademik terhadap kebutuhan industri IT menggunakan **Database O\*NET 31.0** sebagai sumber data tunggal melalui pemetaan semantik multibahasa, mesin inferensi berbasis aturan kedalaman, dan kalkulasi *Weighted Coverage Rate* (WCR) yang transparan dan dapat dijelaskan.
