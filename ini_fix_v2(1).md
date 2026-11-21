# Rancangan Ontologi O*NET dan Evaluasi Course E-Learning

**Revisi 2 — edisi bahasa diperjelas, disesuaikan dengan data O*NET 31.0 dan bidang teknologi**

Dokumen ini menjelaskan sebuah ontologi yang menghubungkan tiga hal: pekerjaan, kompetensi yang dibutuhkan pekerjaan, dan course e-learning. Data kebutuhan pekerjaan diambil dari O*NET. Data course diambil dari sistem e-learning. Keduanya dipertemukan agar sistem dapat menilai sejauh mana sebuah course benar-benar menyiapkan kompetensi yang dibutuhkan suatu pekerjaan.

Ontologi disimpan dalam format Turtle. Di dalamnya terdapat definisi kelas, relasi, aturan, dan data individu. Sebagian data O*NET berukuran sangat besar, sehingga pada praktiknya dokumen ini dibagi menjadi beberapa file: satu file untuk definisi (TBox), satu file untuk data (ABox), dan satu file contoh untuk dibuka di Protégé.

---

## 0. Ringkasan

Ontologi ini menjawab pertanyaan sederhana: *kompetensi apa yang dibutuhkan suatu pekerjaan, dan sejauh mana sebuah course mengajarkannya?*

Untuk menjawabnya, ontologi menyimpan tiga kelompok pengetahuan.

Pertama, pengetahuan tentang pekerjaan. Setiap pekerjaan memiliki elemen kompetensi, seperti skill, ability, knowledge, task, dan aktivitas kerja. Setiap elemen memiliki nilai Importance (seberapa penting) dan Level (seberapa dalam dibutuhkan).

Kedua, pengetahuan tentang pembelajaran. Setiap course memiliki skill yang diajarkan, tools yang dipakai, aktivitas belajar, dan sertifikat. Course juga dapat memiliki bukti bahwa suatu kompetensi benar-benar diajarkan, bukan hanya disebutkan.

Ketiga, pengetahuan tentang evaluasi. Dari data pekerjaan dan data course, sistem menghitung cakupan (coverage), skor berbobot, dan daftar kekurangan (gap).

Landasan formal yang dipakai adalah **SROIQ**. Istilah ini terdengar rumit, tetapi intinya: ontologi boleh memiliki relasi transitif, relasi kebalikan, kelas yang dibentuk dari individu tertentu, dan batas jumlah relasi. Penjelasan lengkapnya ada di Bagian 3.

Satu hal yang perlu dipahami sejak awal: nilai Importance dan Level **tidak ditempelkan langsung pada skill**. Nilai itu berbeda untuk setiap pekerjaan. Karena itu, nilai disimpan pada catatan penilaian (assessment) yang menghubungkan pekerjaan, elemen, dan jenis skala. Dengan cara ini, satu skill dapat memiliki nilai berbeda di pekerjaan yang berbeda tanpa saling menimpa.

### 0.1 Apa yang berubah dari versi sebelumnya

| Hal | Versi sebelumnya | Versi sekarang |
|---|---|---|
| Sumber data | CSV O*NET | File Turtle O*NET 31.0 |
| Relasi struktur | `isPartOf` hanya untuk aktivitas | `isPartOf` untuk semua elemen, domain `OnetElement` |
| Tingkat aktivitas | GWA/IWA/DWA belum tepat | GWA 41, IWA 332, DWA 2.087, ditambah `WorkActivityGroup` |
| Penilaian | Satu kelas `OccupationalAssessment` | Dua belas subkelas penilaian + kelas berbasis skala |
| Frekuensi task | Tidak ada tempat untuk kategori | Ditambah `usesCategory` dan `FrequencyCategory` |
| Relasi pekerjaan–elemen | Ditulis dua kali | Diturunkan dari rantai relasi |
| Jenis task | Kelas `TaskType`, data masih literal | Individu `TaskType`; task tanpa tipe menjadi `Unspecified` |
| Software | Flag ditempel pada tool | Dipisah menjadi `SoftwareUsage` per pekerjaan |
| Tipe data | `xsd:decimal` | `xsd:float`; tanggal menjadi `xsd:dateTime` |
| Nama skala | Individu "Importance" ambigu | IRI berbasis kode skala, mis. `:scale-IM` |
| Course | Belum operasional | Ada model course, bukti cakupan, kalibrasi, dan rumus |
| Data tidak lengkap | Belum ada kebijakan | Status `confirmed`, `notFound`, `unknown` |
| Penyimpanan | Satu file besar | TBox, ABox penuh, dan ABox contoh dipisah |
| Validasi | Belum ada | Diuji dengan parser, HermiT, dan SHACL |

### 0.2 Data yang dipakai

Dataset O*NET penuh berisi 1.016 pekerjaan dan 922.292 catatan penilaian. Jumlah itu terlalu besar untuk dibuka di Protégé. Karena itu, implementasi dibatasi pada **bidang teknologi**.

Dari 42 pekerjaan teknologi yang didaftarkan, 40 memiliki data. Dua kode lainnya, yaitu `15-1299.00` dan `15-2099.00`, tidak memiliki nilai penilaian, task, maupun software, sehingga tidak dipakai.

| Hal | Seluruh O*NET | Bidang teknologi |
|---|---:|---:|
| Pekerjaan | 1.016 | 40 (42 terdaftar) |
| Elemen O*NET | 3.006 | 2.894 |
| Catatan penilaian O*NET | 922.292 | 40.954 |
| Penilaian yang masuk ABox | — | 35.568 |
| Task | 18.838 | 837 |
| Tautan software | 31.821 | 6.715 |
| Ukuran ABox | — | 508.307 triple (23 MB) |

Mengapa 35.568, bukan 40.954? Karena ABox saat ini hanya memuat penilaian inti: ability, essential skill, transferable skill, knowledge, work activity, work style, task, dan work context. Penilaian education, training and experience, interest, dan job zone belum dimodelkan. Selisihnya sekitar 5.386 penilaian.

Angka lengkap dataset penuh ada di Lampiran A. Daftar pekerjaan teknologi ada di Lampiran E.

### 0.3 File yang dihasilkan

| File | Isi | Triple |
|---|---|---:|
| `onet_elearning_tbox.ttl` | Definisi kelas, relasi, aksioma, skala, jenis task | 559 |
| `swrl/onet_elearning_rules.ttl` | Aturan SWRL R1–R4 untuk evaluasi cakupan | 312 |
| `swrl/inferred.ttl` | Hasil inferensi Pellet pada data contoh | 4 |
| `onet_elearning_abox.ttl` | Data 40 pekerjaan teknologi | 508.307 |
| `onet_elearning_abox_sample.ttl` | Data Scientists dan dua course contoh | 38.354 |
| `onet_elearning_ontology.ttl` | TBox + ABox contoh, siap dibuka di Protégé | 38.919 |
| `generate_abox.py` | Program pembuat ABox dari folder Turtle | — |
| `README-ontology.md` | Petunjuk dan hasil validasi | — |

### 0.4 Istilah yang sering muncul

| Istilah | Arti sederhana |
|---|---|
| Kelas | Kategori, misalnya "Skill" atau "Occupation". |
| Individu | Anggota kelas, misalnya Reading Comprehension. |
| RDF/Turtle | Format teks untuk menyimpan data dalam bentuk triple. |
| OWL | Bahasa standar untuk menulis ontologi. |
| TBox | Bagian ontologi yang berisi definisi kelas dan aturan. |
| ABox | Bagian ontologi yang berisi data individu. |
| RBox | Bagian definisi yang mengatur relasi; di OWL berada dalam satu berkas dengan TBox. |
| Triple | Satu fakta yang terdiri dari subjek, predikat, dan objek. |
| IRI | Alamat unik sebuah individu, seperti alamat halaman web. |
| Reasoner | Mesin penalaran yang memeriksa konsistensi dan menyimpulkan fakta baru. |
| SPARQL | Bahasa query untuk mengambil data dari ontologi. |
| SHACL | Aturan untuk memeriksa kelengkapan dan bentuk data. |
| OWA | Asumsi dunia terbuka: fakta yang tidak ditulis belum tentu salah. |
| Cakupan (coverage) | Seberapa banyak kebutuhan kompetensi yang diajarkan course. |
| Kekurangan (gap) | Kompetensi yang belum tercakup atau kurang dalam. |
| Penilaian (assessment) | Catatan nilai Importance/Level untuk satu pekerjaan dan satu elemen. |

---

## 1. Tujuan dan batas

Ontologi ini bertujuan menjawab empat pertanyaan.

1. Kompetensi apa yang dibutuhkan suatu pekerjaan?
2. Seberapa penting kompetensi itu, dan seberapa dalam dibutuhkan?
3. Kompetensi apa yang benar-benar diajarkan sebuah course?
4. Kompetensi mana yang belum tercakup, dan mana yang perlu diprioritaskan?

Yang **tidak** dilakukan ontologi ini adalah menghitung skor dengan mesin penalaran (reasoner). Reasoner dipakai untuk memeriksa konsistensi dan menyimpulkan hubungan. Perhitungan angka, seperti bobot dan skor, dilakukan oleh SPARQL atau program Python di backend.

Ruang lingkup domainnya adalah bidang teknologi: sistem informasi, data science, machine learning, keamanan informasi, cloud, rekayasa perangkat lunak, multimedia, dan bidang terkait. Course yang dievaluasi juga dibatasi pada bidang tersebut.

---

## 2. Data O*NET

### 2.1 Bentuk data

Folder `db_31_0_turtle/` berisi O*NET 31.0 dalam format RDF/Turtle. Ada 43 file dengan total ukuran sekitar 481 MB.

Data memakai namespace resmi `https://www.onetcenter.org/rdf/schema/onet/`. Setiap individu memiliki IRI berbasis UUID, misalnya:

```text
<https://www.onetcenter.org/rdf/resources/onet/Occupation/f7df034e-b71b-11ef-8f5a-005056bdd76e>
```

Nama manusiawi tidak disimpan di IRI, tetapi di properti seperti `:title`, `:elementName`, `:task`, dan `:workplaceExample`. Kode stabil disimpan di `:onetSOCCode`, `:elementID`, `:taskID`, dan `:scaleID`.

### 2.2 CSV dan Turtle

O*NET sebenarnya berasal dari database tabular (CSV). Rilis Turtle diturunkan dari CSV tersebut. Karena itu, isinya bersesuaian, tetapi bentuk penyimpanannya berbeda.

Sebagai contoh, di CSV ada kolom `O*NET-SOC Code`, `Title`, dan `Description`. Di Turtle, ketiganya menjadi `:onetSOCCode`, `:title`, dan `:description` pada individu `Occupation`.

Perbedaan yang paling penting adalah penilaian. Di CSV, satu baris berisi pekerjaan, elemen, skala, nilai, jumlah responden, dan statistik lainnya. Di Turtle, baris itu dipecah menjadi individu penilaian yang menunjuk elemen dan skala lewat `:refersTo`. Pekerjaan menunjuk penilaian lewat `:hasRating`.

Karena itu, saat membaca Turtle, kita perlu dua langkah: membaca penilaian dari pekerjaan, lalu membaca elemen dan skala dari penilaian.

### 2.3 Pekerjaan teknologi yang dipakai

Pekerjaan dipilih berdasarkan kelompok bidang berikut.

| Bidang | Kelompok pekerjaan O*NET | Jumlah |
|---|---|---:|
| Informatika, sistem informasi, rekayasa perangkat lunak | `15-12xx` | 28 |
| Data science, AI/ML, data engineering, business intelligence | `15-20xx` | 10 |
| Manajemen sistem informasi | `11-3021` | 1 |
| Sistem komputer, IoT, cloud (sisi hardware) | `17-2061` | 1 |
| Multimedia, desain digital, game, HCI | `27-1014`, `27-1024` | 2 |

Perlu dicatat, O*NET tidak memiliki pekerjaan khusus bernama "Machine Learning" atau "Artificial Intelligence". Pekerjaan yang mewakilinya adalah Data Scientists (`15-2051`) dan Computer and Information Research Scientists (`15-1221`). Data engineering diwakili Database Architects dan Data Warehousing Specialists. Keamanan informasi diwakili Information Security Analysts, Information Security Engineers, Penetration Testers, dan Digital Forensics Analysts.

Daftar lengkap 42 pekerjaan beserta jumlah nilai penilaian ada di Lampiran E.

---

## 3. Dasar SROIQ

SROIQ adalah bahasa logika di balik OWL 2 DL. Huruf-hurufnya menjelaskan kemampuan yang boleh dipakai.

| Huruf | Arti sederhana | Dipakai untuk apa di ontologi ini |
|---|---|---|
| **S** | Relasi transitif | `isPartOf` dan `hasPart` untuk struktur elemen |
| **R** | Hierarki dan sifat relasi | subproperty, functional, asymmetric, irreflexive, rantai relasi |
| **O** | Nominal, yaitu individu tertentu | kelas `ImportanceAssessment` memakai individu `:scale-IM` |
| **I** | Relasi kebalikan | `hasOccupationalAssessment` dan `isOccupationalAssessmentOf` |
| **Q** | Batas jumlah dengan syarat kelas | satu penilaian tepat punya satu skala dan satu elemen |
| **D** | Tipe data | angka, teks, boolean, tanggal |

Huruf D dipakai untuk menyimpan nilai, tetapi **tidak** dipakai untuk membuat kelas berdasarkan angka. Jadi, ontologi tidak berisi aturan seperti "penilaian dengan Importance di atas 4 adalah penilaian prioritas tinggi". Aturan seperti itu dijalankan lewat SPARQL atau Python. Alasannya, angka O*NET adalah data, bukan definisi kelas.

Ada satu aturan teknis yang perlu diingat. Relasi yang dipakai pada batas jumlah harus **sederhana** (simple). Relasi sederhana adalah relasi yang tidak transitif dan tidak menjadi induk dari rantai relasi. Karena itu, `isPartOf` tidak boleh dipakai pada batas jumlah, sedangkan `usesScale` dan `assessesElement` boleh.

---

## 4. Kelas (TBox)

### 4.1 Apa itu kelas

Kelas adalah kategori. Misalnya, `Occupation` adalah kelas untuk pekerjaan, dan `Skill` adalah kelas untuk keterampilan.

Seorang individu dapat menjadi anggota lebih dari satu kelas. Reading Comprehension, misalnya, adalah `Skill` sekaligus `OccupationalElement` dan `OnetElement`. Ini bukan kesalahan; memang demikian definisinya.

### 4.2 Kelas yang dipakai

| Kelas | Arti | Contoh individu |
|---|---|---|
| `Occupation` | Jenis pekerjaan | Data Scientists |
| `AssessableEntity` | Sesuatu yang dapat dinilai | skill, ability, task, work context |
| `OccupationalElement` | Elemen kebutuhan pekerjaan | skill, ability, knowledge, task, work activity |
| `OnetElement` | Semua node struktur O*NET | elemen 1.A sampai 4.C |
| `OnetCategory` | Node kategori, bukan daun | `2.A.1` Foundational Areas |
| `Skill` | Keterampilan | Reading Comprehension |
| `EssentialSkill` | Skill dasar (cabang 2.A) | Critical Thinking |
| `TransferableSkill` | Skill yang dapat dipindahkan (2.B) | Complex Problem Solving |
| `Ability` | Kemampuan dasar (1.A) | Oral Comprehension |
| `Knowledge` | Pengetahuan bidang (2.C) | Administration and Management |
| `WorkStyle` | Gaya kerja (1.D) | Innovation |
| `Task` | Tugas spesifik | `:task-21823` |
| `WorkActivity` | General Work Activity / GWA | Analyzing Data or Information |
| `WorkActivityGroup` | Kategori aktivitas level 2–4 | Information Input |
| `IntermediateWorkActivity` | IWA, level 6 | Analyze data to improve operations |
| `DetailedWorkActivity` | DWA, level 7 | Analyze data to inform operational decisions |
| `WorkContext` | Kondisi kerja (4.C) | Face-to-Face Discussions |
| `SoftwareCategory` | Kategori software (2.E) | Data base user interface and query software |
| `OccupationalAssessment` | Catatan penilaian | `:rat-15-2051.00-2.A.1.a-IM` |
| `ImportanceAssessment` | Penilaian dengan skala Importance | dibentuk otomatis dari `:scale-IM` |
| `MeasurementScale` | Jenis skala | `:scale-IM`, `:scale-LV` |
| `Category` | Kategori jawaban | `:cat-ft-1` |
| `FrequencyCategory` | Kategori frekuensi task | Yearly or less |
| `WorkContextCategory` | Kategori konteks kerja | Never |
| `TaskType` | Jenis task | Core, Supplemental, Unspecified |
| `LevelScaleAnchor` | Patokan level | "Understand an apartment lease" |
| `SoftwareTool` | Produk software | Amazon Redshift |
| `SoftwareUsage` | Pemakaian software oleh pekerjaan | Data Scientists memakai Amazon Redshift |
| `ELearningCourse` | Course e-learning | contoh Data Science Fundamentals |
| `LearningTask` | Aktivitas belajar | Modul membaca laporan |
| `Certificate` | Sertifikat | Sertifikat contoh |
| `CompetencyCoverage` | Bukti cakupan course | Reading Comprehension level 4 |
| `CoverageStatus` | Status kelengkapan data | confirmed, notFound, unknown |

### 4.3 Hubungan antar kelas

Hubungan kelas dapat digambarkan seperti ini.

```text
AssessableEntity
├── OccupationalElement
│   ├── Skill
│   │   ├── EssentialSkill
│   │   └── TransferableSkill
│   ├── Ability
│   ├── Knowledge
│   ├── Task
│   └── WorkActivity
└── WorkContext

OnetElement
├── OnetCategory
├── Skill, Ability, Knowledge, WorkStyle, SoftwareCategory
├── WorkActivityGroup
├── WorkActivity
├── IntermediateWorkActivity
├── DetailedWorkActivity
└── WorkContext
```

Skill, Ability, Knowledge, dan WorkActivity memang berada di dua tempat. Mereka adalah elemen O*NET (karena itu turunan `OnetElement`) dan sekaligus sesuatu yang dapat dinilai (karena itu turunan `AssessableEntity`).

Task adalah pengecualian. Task bukan bagian dari pohon struktur O*NET. Task hanya dipetakan ke Detailed Work Activity. Karena itu, Task tidak menjadi turunan `OnetElement`.

### 4.4 Menentukan kelas dari kode elemen

Setiap elemen O*NET memiliki `elementID`, misalnya `2.A.1.a` atau `4.A.2.a.4.g.12`. Jumlah bagian pada kode menunjukkan kedalamannya.

Aturan penentuannya sebagai berikut.

| Cabang | Daun (leaf) | Kedalaman daun | Kelas daun |
|---|---|---:|---|
| `1.A` Abilities | 52 | 5 | `Ability` |
| `1.D` Work Styles | 21 | 4 | `WorkStyle` |
| `2.A` Essential Skills | 10 | 4 | `EssentialSkill` |
| `2.B` Transferable Skills | 25 | 4 | `TransferableSkill` |
| `2.C` Knowledge | 33 | 3–4 | `Knowledge` |
| `2.E` Software Skills | 134 | 4 | `SoftwareCategory` |
| `4.C` Work Context | 59 | 5–6 | `WorkContext` |

Khusus cabang `4.A` (aktivitas kerja), pembagiannya lebih rinci.

| Kedalaman | Contoh | Kelas | Jumlah |
|---|---|---|---:|
| 2 | `4.A` | `WorkActivityGroup` | 1 |
| 3 | `4.A.2` Mental Processes | `WorkActivityGroup` | 4 |
| 4 | `4.A.2.a` | `WorkActivityGroup` | 9 |
| 5 | `4.A.2.a.4` Analyzing Data or Information | `WorkActivity` (GWA) | 41 |
| 6 | `4.A.2.a.4.g` | `IntermediateWorkActivity` | 332 |
| 7 | `4.A.2.a.4.g.12` | `DetailedWorkActivity` | 2.087 |

Jumlah GWA yang benar adalah **41**, bukan 121. Angka 121 muncul jika kita menghitung kedalaman seluruh cabang O*NET, bukan hanya cabang aktivitas.

Dari 3.006 elemen, ABox inti memuat 2.894 elemen dari delapan cabang: `1.A`, `1.D`, `2.A`, `2.B`, `2.C`, `2.E`, `4.A`, dan `4.C`. Seratus dua belas elemen lainnya tidak dipakai karena bukan kebutuhan kompetensi atau bukan struktur yang dipakai evaluasi.

### 4.5 Aksioma kelas

Ada tiga aksioma kelas yang dipakai.

**SubClassOf** berarti "setiap anggota kelas A juga anggota kelas B".

```text
Skill SubClassOf OccupationalElement
```

Artinya, jika Reading Comprehension adalah Skill, maka ia juga OccupationalElement.

**EquivalentClass** berarti "kelas ini didefinisikan oleh syarat berikut".

```text
ImportanceAssessment = OccupationalAssessment
                        and usesScale value Importance
```

Artinya, setiap penilaian yang memakai skala Importance otomatis menjadi ImportanceAssessment. Kita tidak perlu menulisnya dua kali.

Hal yang sama dipakai untuk aktivitas.

```text
ActivityUnderAnalyzingData = OnetElement
                             and isPartOf value GWA_AnalyzingData
```

Karena `isPartOf` transitif, IWA dan DWA di bawah GWA tersebut juga memenuhi definisi ini.

**DisjointWith** berarti dua kelas tidak boleh memiliki anggota yang sama. Skill, Ability, Knowledge, dan Task dinyatakan saling lepas. Jika satu individu diklaim sebagai Skill sekaligus Ability, reasoner akan menyatakan ontologi tidak konsisten. Ini berguna untuk menangkap kesalahan pemetaan.

Satu hal yang sengaja tidak dilakukan: membuat kelas berdasarkan angka. Dulu pernah ada rencana membuat `HighImportanceAssessment` dengan syarat nilai di atas 4.0. Cara itu tidak dipakai karena angka O*NET adalah data, bukan definisi kelas. Pengelompokan berdasarkan nilai dilakukan lewat query.

---

## 5. Relasi (RBox)

### 5.1 Apa itu object property

Object property adalah relasi yang menghubungkan satu individu dengan individu lain. Contohnya:

```text
DataScientist hasOccupationalAssessment Assessment_DS_Reading_IM
```

Artinya, Data Scientists memiliki catatan penilaian untuk Reading Comprehension.

Berbeda dengan data property, object property tidak menghubungkan individu dengan angka atau teks.

### 5.2 Relasi penilaian

| Relasi | Dari | Ke | Arti |
|---|---|---|---|
| `hasOccupationalAssessment` | Occupation | OccupationalAssessment | pekerjaan memiliki penilaian |
| `isOccupationalAssessmentOf` | OccupationalAssessment | Occupation | kebalikannya |
| `assessesElement` | OccupationalAssessment | AssessableEntity | penilaian mengukur elemen |
| `usesScale` | OccupationalAssessment | MeasurementScale | penilaian memakai skala |
| `usesCategory` | OccupationalAssessment | Category | penilaian memakai kategori |

Mengapa penilaian tidak langsung ditempel pada skill? Karena Importance dan Level bergantung pada pekerjaan. Reading Comprehension bisa bernilai 3.88 untuk Data Scientists, tetapi berbeda untuk pekerjaan lain. Jika nilai ditempel pada skill, nilai terakhir akan menimpa nilai sebelumnya.

Dengan penilaian terpisah, kita dapat menyimpan banyak nilai untuk satu elemen tanpa kehilangan konteks. Setiap penilaian menunjuk satu pekerjaan, satu elemen, dan satu skala.

`usesCategory` diperlukan karena sebagian penilaian memakai kategori. Frekuensi task (FT), misalnya, bukan satu angka, melainkan distribusi persentase pada tujuh kategori. Tanpa `usesCategory`, distribusi itu tidak bisa disimpan.

### 5.3 Relasi struktur

| Relasi | Dari | Ke | Arti |
|---|---|---|---|
| `isPartOf` | OnetElement | OnetElement | node merupakan bagian dari node lain |
| `hasPart` | OnetElement | OnetElement | kebalikannya |

`isPartOf` bersifat transitif. Artinya, jika DWA merupakan bagian dari IWA, dan IWA merupakan bagian dari GWA, maka DWA juga merupakan bagian dari GWA. Reasoner menyimpulkan hubungan itu tanpa kita menulisnya.

Relasi ini dipakai untuk seluruh pohon elemen, bukan hanya aktivitas. Alasannya, data O*NET memberi `:memberOf` pada semua elemen, termasuk skill dan knowledge.

### 5.4 Relasi mapping

| Relasi | Dari | Ke | Arti |
|---|---|---|---|
| `relatedToWorkActivity` | OccupationalElement | WorkActivity | elemen berkaitan dengan GWA |
| `skillRelatedToWorkActivity` | Skill | WorkActivity | khusus skill |
| `transferableSkillRelatedToWorkActivity` | TransferableSkill | WorkActivity | khusus transferable skill |
| `abilityRelatedToWorkActivity` | Ability | WorkActivity | khusus ability |
| `workStyleRelatedToWorkActivity` | WorkStyle | WorkActivity | khusus work style |
| `mapsToDWA` | Task | DetailedWorkActivity | task dipetakan ke DWA |
| `hasTask` | Occupation | Task | pekerjaan memiliki task |
| `hasTaskType` | Task | TaskType | jenis task |

Relasi khusus merupakan sub-relasi (subproperty) dari `relatedToWorkActivity`. Artinya, query ke relasi umum akan ikut mengambil relasi khusus.

Semua target mapping di data O*NET adalah GWA, yaitu level 5. Karena itu, `relatedToWorkActivity` langsung menunjuk GWA. Dulu ada dugaan bahwa mapping menunjuk DWA, tetapi data 31.0 menunjukkan sebaliknya.

Mapping bukan hubungan sebab-akibat. Ia hanya mencatat bahwa O*NET mengaitkan elemen tersebut dengan aktivitas tertentu.

### 5.5 Relasi turunan

Agar tidak ada data ganda, relasi pekerjaan ke elemen tidak ditulis berulang. Relasi itu diturunkan dari penilaian.

Aturannya ditulis sebagai rantai relasi:

```text
hasAssessedElement = hasOccupationalAssessment o assessesElement
```

Artinya, jika sebuah pekerjaan memiliki penilaian, dan penilaian itu mengukur sebuah elemen, maka pekerjaan tersebut memiliki elemen itu.

Dari rantai tersebut, kita dapat menurunkan relasi yang lebih spesifik:

```text
hasSkill
hasAbility
requiresKnowledge
involvesWorkActivity
hasWorkContext
```

Contohnya, jika Data Scientists memiliki penilaian Reading Comprehension, maka Data Scientists otomatis memiliki skill Reading Comprehension. Kita tidak perlu menulis fakta itu secara manual.

Dengan cara ini, hanya ada satu sumber kebenaran, yaitu penilaian. Relasi turunan hanyalah kesimpulan.

### 5.6 Relasi course

| Relasi | Dari | Ke | Arti |
|---|---|---|---|
| `teachesSkill` | Course | Skill | course mengajarkan skill |
| `teachesKnowledge` | Course | Knowledge | course mengajarkan knowledge |
| `teachesAbility` | Course | Ability | course mengembangkan ability |
| `usesSoftwareTool` | Course | SoftwareTool | course memakai software |
| `hasLearningTask` | Course | LearningTask | course memiliki aktivitas belajar |
| `awardsCertificate` | Course | Certificate | course memberi sertifikat |
| `hasPrerequisite` | Course | Course | course memiliki prasyarat |
| `demonstratesSkill` | LearningTask | Skill | aktivitas menunjukkan penerapan skill |
| `usesToolInTask` | LearningTask | SoftwareTool | aktivitas memakai software |
| `hasCoverage` | Course | CompetencyCoverage | course memiliki bukti cakupan |
| `coverageFor` | CompetencyCoverage | AssessableEntity | cakupan untuk elemen tertentu |
| `coverageStatus` | CompetencyCoverage | CoverageStatus | status kelengkapan data |
| `evidencedBy` | CompetencyCoverage | LearningTask | bukti aktivitas belajar |

### 5.7 Relasi software

Data O*NET memisahkan tiga hal: pekerjaan, pemakaian software, dan produk software.

- Pekerjaan menunjuk pemakaian software.
- Pemakaian menunjuk produk dan kategori software.
- Produk menyimpan nama dan status hot technology.

Karena status "in demand" berlaku per pekerjaan, status itu tidak boleh ditempel pada produk. Amazon Redshift, misalnya, bisa sangat dicari untuk satu pekerjaan tetapi tidak untuk pekerjaan lain.

Karena itu, dibuat individu `SoftwareUsage`.

| Relasi | Dari | Ke | Arti |
|---|---|---|---|
| `hasSoftwareUsage` | Occupation | SoftwareUsage | pekerjaan memakai software |
| `usageOfTool` | SoftwareUsage | SoftwareTool | produk yang dipakai |
| `usageForCategory` | SoftwareUsage | SoftwareCategory | kategori software |
| `associatedWithSoftware` | Occupation | SoftwareTool | turunan dari rantai relasi |

### 5.8 Sifat relasi

Beberapa relasi memiliki sifat khusus.

| Sifat | Arti | Dipakai pada |
|---|---|---|
| Transitive | dapat diteruskan | `isPartOf`, `hasPart` |
| Functional | maksimal satu nilai | `assessesElement`, `usesScale`, `hasTaskType`, `usageOfTool` |
| Asymmetric | tidak boleh dua arah | `hasPrerequisite` |
| Irreflexive | tidak boleh menunjuk diri sendiri | `hasPrerequisite` |

Relasi yang dipakai pada batas jumlah harus sederhana. Relasi transitif dan relasi yang menjadi induk rantai tidak boleh dipakai pada batas jumlah. Karena itu, `hasSkill` tidak diberi batas jumlah, sedangkan `usesScale` diberi.

### 5.9 Batas jumlah

Batas jumlah dipakai untuk menjaga integritas data.

Setiap penilaian harus memiliki tepat satu skala dan tepat satu elemen. Setiap penilaian boleh memiliki paling banyak satu kategori. Setiap task harus memiliki tepat satu jenis. Setiap course boleh memiliki paling banyak satu sertifikat. Setiap bukti cakupan harus menunjuk tepat satu course dan tepat satu elemen.

```text
OccupationalAssessment SubClassOf
    usesScale exactly 1 MeasurementScale
    assessesElement exactly 1 AssessableEntity
    usesCategory max 1 Category

Task SubClassOf hasTaskType exactly 1 TaskType
ELearningCourse SubClassOf awardsCertificate max 1 Certificate
CompetencyCoverage SubClassOf
    coverageFor exactly 1 AssessableEntity
    coverageOfCourse exactly 1 ELearningCourse
```

Batas jumlah bekerja dengan asumsi dunia tertutup. Padahal OWL memakai asumsi dunia terbuka. Karena itu, data yang belum lengkap tidak otomatis dianggap salah; ia hanya belum diketahui. Untuk validasi yang lebih tegas, dipakai SHACL (Bagian 12).

---

## 6. Atribut data

Data property menghubungkan individu dengan nilai literal, seperti angka, teks, boolean, atau tanggal.

| Atribut | Dipakai pada | Tipe | Contoh |
|---|---|---|---|
| `hasValue` | penilaian | `xsd:float` | 3.88 |
| `hasSampleSize` | penilaian | `xsd:integer` | 8 |
| `hasStandardError` | penilaian | `xsd:float` | 0.1830 |
| `hasLowerConfidenceBound` | penilaian | `xsd:float` | 4.2664 |
| `hasUpperConfidenceBound` | penilaian | `xsd:float` | 4.9836 |
| `recommendSuppress` | penilaian | `xsd:boolean` | false |
| `notRelevant` | penilaian | `xsd:boolean` | false |
| `assessmentDate` | penilaian | `xsd:dateTime` | 2023-08-01T00:00:00 |
| `domainSource` | penilaian | `xsd:string` | Analyst |
| `hasOccupationCode` | pekerjaan | `xsd:string` | 15-2051.00 |
| `hasElementID` | elemen | `xsd:string` | 2.A.1.a |
| `hasTaskCode` | task | `xsd:integer` | 21823 |
| `hasTaskStatement` | task | `xsd:string` | Analyze, manipulate, or process ... |
| `hasScaleID` | skala | `xsd:string` | IM |
| `categoryCode` | kategori | `xsd:integer` | 1 |
| `isHotTechnology` | software | `xsd:boolean` | true |
| `inDemand` | pemakaian software | `xsd:boolean` | false |
| `coverageLevel` | bukti cakupan | `xsd:float` | 4.0 |
| `sourceIRI` | individu O*NET | `xsd:anyURI` | IRI asli |

Tipe data disesuaikan dengan data O*NET. Nilai penilaian memakai `xsd:float`, bukan `xsd:decimal`. Tanggal O*NET bertipe `xsd:date`, tetapi tipe itu tidak termasuk peta tipe data OWL 2. HermiT menolaknya. Karena itu, saat dimasukkan ke ontologi, tanggal diubah menjadi `xsd:dateTime`.

Nilai literal tidak dipakai untuk membentuk kelas. Nilai hanya dipakai untuk query dan perhitungan.

---

## 7. Skala dan kategori

### 7.1 Skala

O*NET memiliki 33 jenis skala. Ontologi ini hanya memakai sepuluh skala yang benar-benar muncul pada penilaian inti.

| Kode | Nama | Rentang | Dipakai untuk |
|---|---|---|---|
| `IM` | Importance | 1–5 | ability, skill, knowledge, work activity |
| `LV` | Level | 0–7 | ability, skill, knowledge, work activity |
| `DR` | Distinctiveness Rank | 0–10 | work style |
| `WI` | Work Styles Impact | −3–3 | work style |
| `RT` | Relevance of Task | 0–100 | task |
| `FT` | Frequency of Task | 0–100 | task (distribusi) |
| `CT` | Context | 1–3 | work context |
| `CTP` | Context (1–3) | 0–100 | work context (distribusi) |
| `CX` | Context | 1–5 | work context |
| `CXP` | Context (1–5) | 0–100 | work context (distribusi) |

Skala `IJ` juga bernama Importance, tetapi tidak dipakai pada rilis ini. Karena itu, individu skala diberi nama berdasarkan kode, bukan nama. `:scale-IM` jelas berbeda dari `:scale-IJ`.

### 7.2 Kategori

Ada dua jenis kategori.

Pertama, `FrequencyCategory` untuk frekuensi task. Kategorinya tujuh: yearly or less, more than yearly, more than monthly, more than weekly, daily, several times daily, dan hourly or more.

Kedua, `WorkContextCategory` untuk konteks kerja. Kategori ini bergantung pada elemen dan skala. Karena itu, IRI kategori menyertakan elemen, misalnya `:cat-cxp-3-4.C.1.a.2.l`. Deskripsi kategori juga diambil dari data, bukan dibuat seragam.

### 7.3 Jenis task

Data O*NET menyimpan jenis task sebagai teks: `Core` atau `Supplemental`. Sebanyak 14.071 task berjenis Core dan 4.349 berjenis Supplemental. Ada 418 task tanpa jenis.

Karena ontologi membutuhkan individu, dibuat tiga individu: `:tasktype-Core`, `:tasktype-Supplemental`, dan `:tasktype-Unspecified`. Task tanpa jenis dipetakan ke `Unspecified`.

### 7.4 Patokan level

Untuk menilai kedalaman, O*NET menyediakan patokan level (level scale anchor). Ada 483 patokan untuk 161 elemen.

Contoh untuk Oral Comprehension:

| Nilai | Patokan |
|---:|---|
| 2 | Understand a television commercial |
| 4 | Understand a coach's oral instructions for a sport |
| 6 | Understand a lecture on advanced physics |

Patokan ini dipakai untuk mengubah level course menjadi angka yang sebanding dengan Level O*NET. Tanpa patokan, perbandingan level hanya bersifat perkiraan.

---

## 8. Individu (ABox)

### 8.1 Apa itu individu

ABox berisi individu dan fakta tentang individu tersebut. Jika TBox menjelaskan bahwa `Skill` adalah kelas, ABox berisi individu seperti Reading Comprehension.

### 8.2 Penamaan individu

| Entitas | Pola IRI | Contoh |
|---|---|---|
| Pekerjaan | `:occ-<SOC>` | `:occ-15-2051.00` |
| Skill, ability, knowledge, work style, work context | `:el-<elementID>` | `:el-2.A.1.a` |
| Kategori elemen | `:elgrp-<elementID>` | `:elgrp-2.A.1` |
| GWA | `:gwa-<elementID>` | `:gwa-4.A.2.a.4` |
| IWA | `:iwa-<elementID>` | `:iwa-4.A.2.a.4.g` |
| DWA | `:dwa-<elementID>` | `:dwa-4.A.2.a.4.g.12` |
| Penilaian | `:rat-<SOC>-<elementID>-<scaleID>` | `:rat-15-2051.00-2.A.1.a-IM` |
| Task | `:task-<taskID>` | `:task-21823` |
| Skala | `:scale-<scaleID>` | `:scale-IM` |
| Kategori | `:cat-<scaleID>-<kode>` | `:cat-ft-1` |
| Jenis task | `:tasktype-<nilai>` | `:tasktype-Core` |
| Produk software | `:sw-<nama>` | `:sw-amazon-redshift` |
| Pemakaian software | `:swu-<SOC>-<nama>` | `:swu-15-2051.00-amazon-redshift` |
| Course | `:course-<nama>` | `:course-contoh-data-science` |
| Bukti cakupan | `:cov-<course>-<kode>` | `:cov-ds-reading` |

Setiap individu O*NET menyimpan `:sourceIRI` yang menunjuk IRI asli. Dengan begitu, data tetap dapat ditelusuri meskipun IRI lokalnya berbeda.

### 8.3 Pekerjaan

```turtle
:occ-15-2051.00
    a :Occupation ;
    rdfs:label "Data Scientists" ;
    :hasOccupationCode "15-2051.00" ;
    :hasDescription "Develop and implement a set of techniques ..." ;
    :hasTask :task-21823 ;
    :sourceIRI <https://www.onetcenter.org/rdf/resources/onet/Occupation/f7df034e-b71b-11ef-8f5a-005056bdd76e> .
```

### 8.4 Elemen

```turtle
:el-2.A.1.a
    a :Skill , :EssentialSkill , :OccupationalElement , :AssessableEntity , :OnetElement ;
    rdfs:label "Reading Comprehension" ;
    :hasElementID "2.A.1.a" ;
    :isPartOf :elgrp-2.A.1 ;
    :sourceIRI <https://www.onetcenter.org/rdf/resources/onet/Element/07c260d5-9119-11e8-b852-782bcb5df6ac> .
```

Tipe `Skill`, `OccupationalElement`, `AssessableEntity`, dan `OnetElement` ditulis langsung agar query tetap berjalan tanpa reasoner. Sebenarnya cukup `EssentialSkill` saja, karena sisanya dapat disimpulkan.

### 8.5 Penilaian

Nilai berikut diambil langsung dari data O*NET untuk Data Scientists.

| Elemen | Importance | Level |
|---|---:|---:|
| Reading Comprehension | 3.88 | 4.62 |
| Active Listening | 3.50 | 3.75 |
| Writing | 3.50 | 4.12 |
| Speaking | 3.62 | 3.75 |
| Mathematics | 4.38 | 5.00 |
| Science | 2.50 | 2.12 |
| Critical Thinking | 4.25 | 4.62 |
| Active Learning | 3.62 | 4.38 |
| Learning Strategies | 2.75 | 3.00 |
| Monitoring | 3.25 | 3.62 |

Contoh penyimpanannya:

```turtle
:rat-15-2051.00-2.A.1.a-IM
    a :OccupationalAssessment , :EssentialSkillAssessment ;
    :assessesElement :el-2.A.1.a ;
    :usesScale :scale-IM ;
    :hasValue "3.88"^^xsd:float .

:rat-15-2051.00-2.A.1.a-LV
    a :OccupationalAssessment , :EssentialSkillAssessment ;
    :assessesElement :el-2.A.1.a ;
    :usesScale :scale-LV ;
    :hasValue "4.62"^^xsd:float .
```

Kita tidak perlu menulis `:ImportanceAssessment` pada individu pertama. Reasoner menyimpulkannya dari `usesScale :scale-IM`.

### 8.6 Task

```turtle
:task-21823
    a :Task , :OccupationalElement , :AssessableEntity ;
    rdfs:label "Analyze, manipulate, or process large sets of data using statistical software." ;
    :hasTaskCode 21823 ;
    :hasTaskStatement "Analyze, manipulate, or process large sets of data using statistical software." ;
    :hasTaskType :tasktype-Core ;
    :mapsToDWA :dwa-4.A.2.a.4.g.12 .
```

Task 21823 adalah task Data Scientists yang dipetakan ke DWA "Analyze data to inform operational decisions or activities".

### 8.7 Software

```turtle
:sw-amazon-redshift
    a :SoftwareTool ;
    rdfs:label "Amazon Redshift" ;
    :isHotTechnology false .

:swu-15-2051.00-amazon-redshift
    a :SoftwareUsage ;
    :usageOfTool :sw-amazon-redshift ;
    :usageForCategory :el-2.E.6.f ;
    :inDemand false .
```

### 8.8 Course contoh

Course pada dokumen ini hanya contoh. Tidak ada data course nyata di folder O*NET.

```turtle
:course-contoh-data-science
    a :ELearningCourse ;
    rdfs:label "Contoh: Data Science Fundamentals" ;
    :courseProvider "Contoh Provider" ;
    :courseDurationHours "40"^^xsd:decimal ;
    :hasCoverage :cov-ds-reading .

:cov-ds-reading
    a :CompetencyCoverage ;
    :coverageOfCourse :course-contoh-data-science ;
    :coverageFor :el-2.A.1.a ;
    :coverageLevel "4.0"^^xsd:float ;
    :coverageEvidence "Modul 1: membaca laporan teknis; kuis pemahaman" ;
    :coverageStatus :status-confirmed .
```

---

## 9. Evaluasi course

### 9.1 Pertanyaan yang dijawab

Evaluasi menjawab tiga hal:

1. Berapa persen kebutuhan kompetensi yang tercakup course?
2. Kompetensi mana yang belum tercakup?
3. Dari yang belum tercakup, mana yang paling penting?

### 9.2 Data course

Course yang baik tidak cukup hanya memiliki judul dan deskripsi. Ontologi mencatat:

- skill, knowledge, dan ability yang diajarkan;
- software yang dipakai;
- aktivitas belajar;
- sertifikat;
- bukti cakupan untuk setiap kompetensi.

Bukti cakupan inilah yang membedakan "skill disebut di deskripsi" dari "skill benar-benar diajarkan".

### 9.3 Bukti cakupan

Setiap bukti cakupan (`CompetencyCoverage`) menunjuk satu course, satu elemen kompetensi, satu level, satu status, dan bukti kegiatan.

Statusnya ada tiga:

- `confirmed`: ada bukti eksplisit.
- `notFound`: sudah dicari dengan prosedur lengkap, tetapi tidak ditemukan.
- `unknown`: data course belum lengkap untuk elemen tersebut.

Pemisahan ini penting karena OWL memakai asumsi dunia terbuka. Tidak adanya fakta bukan berarti tidak diajarkan.

### 9.4 Kalibrasi level

Level course tidak boleh dibandingkan langsung dengan Level O*NET. Keduanya harus dikalibrasi lebih dulu.

Caranya, gunakan patokan level O*NET. Jika elemen memiliki patokan, pilih patokan yang paling dekat dengan capaian course. Nilai patokan itu menjadi level course.

Jika elemen tidak memiliki patokan, gunakan rubrik umum:

| Nilai | Arti |
|---:|---|
| 0 | tidak diajarkan |
| 2 | pengenalan |
| 4 | penerapan terbimbing |
| 6 | penerapan mandiri atau kompleks |
| 7 | ahli |

Dasar kalibrasi dicatat pada `coverageEvidence`, misalnya "patokan 4" atau "rubrik umum".

### 9.5 Rumus evaluasi

Bobot setiap elemen dihitung dari Importance.

```text
W_i = IM_i / jumlah seluruh IM pada elemen yang dinilai
```

Cakupan dapat dinilai dengan dua cara.

Cara pertama, biner:

```text
C_i = 1 jika status confirmed
C_i = 0 jika status notFound
```

Cara kedua, bergradasi:

```text
C_i = min(1, level course / Level O*NET)
```

Jika Level O*NET bernilai 0, cakupan dianggap 1 bila elemen tercakup, karena tidak ada kedalaman yang bisa dibandingkan.

Skor akhir:

```text
Score = jumlah (W_i x C_i)
```

Kelengkapan data:

```text
Completeness = jumlah elemen yang statusnya diketahui / jumlah seluruh elemen
```

Elemen yang statusnya `unknown` dikeluarkan dari perhitungan skor, tetapi jumlahnya dilaporkan. Dengan begitu, skor tidak menyesatkan ketika data course belum lengkap.

### 9.6 Status data dan OWA

| Status | Arti | Perlakuan |
|---|---|---|
| confirmed | ada bukti | dihitung sesuai level |
| notFound | sudah dicari, tidak ada | dihitung 0 |
| unknown | data belum lengkap | dikeluarkan dari skor |

`notFound` hanya boleh diberikan bila proses pengumpulan data course dinyatakan lengkap. Ini adalah aturan dunia tertutup di lapisan aplikasi, bukan di ontologi.

### 9.7 Contoh perhitungan

Misalkan course mengklaim tiga kompetensi: Reading Comprehension level 4, Writing level 3.5, dan Critical Thinking level 5. Sepuluh essential skill Data Scientists dipakai sebagai pembanding.

Jumlah Importance kesepuluh skill adalah 35.25.

| Elemen | IM | LV | Bobot | Level course | Cakupan | Kontribusi |
|---|---:|---:|---:|---:|---:|---:|
| Reading Comprehension | 3.88 | 4.62 | 0.1101 | 4.00 | 0.866 | 0.0953 |
| Active Listening | 3.50 | 3.75 | 0.0993 | — | 0 | 0 |
| Writing | 3.50 | 4.12 | 0.0993 | 3.50 | 0.850 | 0.0844 |
| Speaking | 3.62 | 3.75 | 0.1027 | — | 0 | 0 |
| Mathematics | 4.38 | 5.00 | 0.1243 | — | 0 | 0 |
| Science | 2.50 | 2.12 | 0.0709 | — | 0 | 0 |
| Critical Thinking | 4.25 | 4.62 | 0.1206 | 5.00 | 1.000 | 0.1206 |
| Active Learning | 3.62 | 4.38 | 0.1027 | — | 0 | 0 |
| Learning Strategies | 2.75 | 3.00 | 0.0780 | — | 0 | 0 |
| Monitoring | 3.25 | 3.62 | 0.0922 | — | 0 | 0 |
| **Total** | **35.25** | | **1.0000** | | | **0.3003** |

Skor bergradasi adalah 0.300, atau 30,0%. Jika memakai biner, skornya 0.330, atau 33,0%.

Kekurangan terbesar adalah Mathematics (IM 4.38), lalu Active Learning dan Speaking (3.62), Active Listening dan Writing (3.50), Monitoring (3.25), Learning Strategies (2.75), dan Science (2.50).

Perhatikan bahwa Science memiliki Level rendah, tetapi Importance-nya juga rendah. Ia tetap menjadi kekurangan, hanya prioritasnya rendah. Inilah alasan Importance dan Level harus dipisah.

### 9.8 Roll-up per aktivitas

Satu elemen dapat berkaitan dengan beberapa GWA. Karena itu, skor tidak boleh dijumlahkan per GWA. Yang benar adalah menghitung skor pada level elemen, lalu membuat ringkasan per GWA sebagai informasi tambahan.

Untuk ringkasan per GWA, bobot dinormalisasi ulang di dalam kelompok GWA. Jangan menjumlahkan ringkasan semua GWA untuk mendapatkan skor total.

---

## 10. Inferensi

Bagian ini menunjukkan hal-hal yang dapat disimpulkan reasoner.

### 10.1 Subclass

Fakta: Reading Comprehension adalah `Skill`.

Aksioma: `Skill` adalah `OccupationalElement`, dan `OccupationalElement` adalah `AssessableEntity`.

Hasil: Reading Comprehension juga `OccupationalElement` dan `AssessableEntity`.

### 10.2 Asal dan tujuan relasi (domain dan range)

Domain adalah asal relasi, dan range adalah tujuannya.

Fakta: Data Scientists memiliki penilaian.

Aksioma: `hasOccupationalAssessment` berdomain `Occupation` dan berrange `OccupationalAssessment`.

Hasil: Data Scientists bertipe `Occupation`, dan penilaiannya bertipe `OccupationalAssessment`.

### 10.3 Relasi kebalikan

Fakta: Data Scientists memiliki penilaian.

Hasil: Penilaian itu juga dapat dibaca sebagai milik Data Scientists melalui `isOccupationalAssessmentOf`.

### 10.4 Nominal

Fakta: Penilaian memakai `:scale-IM`.

Aksioma: `ImportanceAssessment` adalah penilaian yang memakai `:scale-IM`.

Hasil: Penilaian itu otomatis menjadi `ImportanceAssessment`.

### 10.5 Transitif

Fakta: DWA merupakan bagian dari IWA, dan IWA merupakan bagian dari GWA.

Hasil: DWA juga merupakan bagian dari GWA.

### 10.6 Rantai relasi

Fakta: Data Scientists memiliki penilaian Reading Comprehension.

Hasil: Data Scientists juga memiliki `hasAssessedElement` dan `hasSkill` ke Reading Comprehension.

### 10.7 Batas jumlah

Fakta: Setiap penilaian memiliki satu skala, satu elemen, dan paling banyak satu kategori.

Hasil: Penilaian memenuhi batas jumlah yang ditetapkan.

### 10.8 Disjointness

Jika satu individu diklaim sebagai `Skill` dan `Ability`, reasoner menyatakan ontologi tidak konsisten. Ini membantu menemukan kesalahan pemetaan.

### 10.9 Yang tidak dilakukan reasoner

Reasoner tidak menghitung skor, tidak mengurutkan kekurangan, dan tidak menyimpulkan "tidak diajarkan" hanya karena fakta tidak ada. Semua itu dilakukan oleh query dan program.

### 10.10 Aturan SWRL

Aksioma OWL tidak dapat membandingkan dua nilai data. Perbandingan `coverageLevel` dengan Level O*NET, serta Importance dengan ambang 4.0, karena itu dipindahkan ke modul SWRL terpisah: `swrl/onet_elearning_rules.ttl`. Modul ini tidak mengubah TBox SROIQ-D; ia dimuat bersama ontologi dan dijalankan Pellet.

Empat aturan yang sudah aktif:

| Kode | Premis inti | Kesimpulan |
|---|---|---|
| R1 | `confirmed` dan `coverageLevel >= Level O*NET` | `MeetsDepthRequirement` |
| R2 | `confirmed` dan `coverageLevel < Level O*NET` | `DepthGap` |
| R3 | `notFound` dan `Importance >= 4.0` | `CriticalGap` |
| R4 | `confirmed` pada elemen dengan `Importance >= 4.0` | `AddressesCriticalCompetency` |

Agar aturan tahu pekerjaan pembanding, kelas `ELearningCourse` mendapat properti `targetsOccupation`. Level dan Importance tidak disalin ke elemen; aturan tetap membaca pasangan `OccupationalAssessment` (skala `LV` dan `IM`) milik pekerjaan target.

Hasil pada dua course contoh:

| Individu | Kondisi | Hasil |
|---|---|---|
| `cov-ds-reading` | level 4.0 < Level 4.62 | `DepthGap` |
| `cov-ds-critical` | level 5.0 >= Level 4.62, Importance 4.25 | `MeetsDepthRequirement`, `AddressesCriticalCompetency` pada course |
| `cov-ds-math` | `notFound`, Importance 4.38 | `CriticalGap` |

Menjalankan ulang:

```powershell
python swrl/run_swrl.py
python swrl/test_swrl.py
```

`run_swrl.py` menggabungkan ontologi dan aturan, menjalankan Pellet, lalu menulis `swrl/inferred.ttl`. `test_swrl.py` memeriksa lima hal: R1, R2, R3, R4, dan tidak ada individu di luar yang diharapkan.

Batas yang disengaja: SWRL tidak melakukan agregasi skor dan tidak punya negasi-asumsi-tertutup. Skor WCR/DAI serta keputusan "tidak tercakup" tetap di SPARQL/Python. R5 (hot technology gap) dan R6 (job zone) belum diaktifkan karena membutuhkan status pemakaian tool dan data job zone.

---

## 11. Query SPARQL

Query dipakai untuk mengambil data yang dibutuhkan aplikasi. Query berikut dijalankan ke Fuseki oleh `src/build_index.py` dan halaman **Query SPARQL**. Berikut contoh-contoh utamanya.

### 11.1 Skill suatu pekerjaan beserta Importance dan Level

```sparql
PREFIX : <http://example.org/onet-elearning#>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>

SELECT ?element ?label ?im ?lv
WHERE {
  :occ-15-2051.00 :hasOccupationalAssessment ?imRat , ?lvRat .
  ?imRat :assessesElement ?element ;
         :usesScale :scale-IM ;
         :hasValue ?im .
  ?lvRat :assessesElement ?element ;
         :usesScale :scale-LV ;
         :hasValue ?lv .
  ?element a :Skill ;
           rdfs:label ?label .
}
ORDER BY DESC(?im)
```

### 11.2 Seluruh kompetensi yang dinilai

```sparql
PREFIX : <http://example.org/onet-elearning#>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>

SELECT ?element ?label ?type ?im ?lv
WHERE {
  VALUES ?type { :Skill :Ability :Knowledge }
  :occ-15-2051.00 :hasOccupationalAssessment ?imRat .
  ?imRat :assessesElement ?element ;
         :usesScale :scale-IM ;
         :hasValue ?im .
  ?element a ?type ;
           rdfs:label ?label .
  OPTIONAL {
    :occ-15-2051.00 :hasOccupationalAssessment ?lvRat .
    ?lvRat :assessesElement ?element ;
           :usesScale :scale-LV ;
           :hasValue ?lv .
  }
}
ORDER BY DESC(?im)
```

### 11.3 Kompetensi yang belum tercakup course

```sparql
PREFIX : <http://example.org/onet-elearning#>

SELECT ?element ?im
WHERE {
  :occ-15-2051.00 :hasOccupationalAssessment ?rat .
  ?rat :assessesElement ?element ;
       :usesScale :scale-IM ;
       :hasValue ?im .

  FILTER NOT EXISTS {
    :course-contoh-data-science :hasCoverage ?cov .
    ?cov :coverageFor ?element ;
         :coverageStatus :status-confirmed .
  }
}
ORDER BY DESC(?im)
```

### 11.4 Data untuk skor bergradasi

```sparql
PREFIX : <http://example.org/onet-elearning#>

SELECT ?element ?im ?lv ?level
       (IF(BOUND(?level) && ?level < ?lv, ?level / ?lv, 1.0) AS ?c)
WHERE {
  :occ-15-2051.00 :hasOccupationalAssessment ?imRat , ?lvRat .
  ?imRat :assessesElement ?element ;
         :usesScale :scale-IM ;
         :hasValue ?im .
  ?lvRat :assessesElement ?element ;
         :usesScale :scale-LV ;
         :hasValue ?lv .

  OPTIONAL {
    :course-contoh-data-science :hasCoverage ?cov .
    ?cov :coverageFor ?element ;
         :coverageStatus :status-confirmed ;
         :coverageLevel ?level .
  }
}
```

### 11.5 Ringkasan per GWA

```sparql
PREFIX : <http://example.org/onet-elearning#>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>

SELECT ?gwa ?gwaLabel (SUM(?im) AS ?totalIM) (COUNT(?element) AS ?elements)
WHERE {
  :occ-15-2051.00 :hasOccupationalAssessment ?rat .
  ?rat :assessesElement ?element ;
       :usesScale :scale-IM ;
       :hasValue ?im .
  ?element :relatedToWorkActivity ?gwa .
  ?gwa rdfs:label ?gwaLabel .
}
GROUP BY ?gwa ?gwaLabel
ORDER BY DESC(?totalIM)
```

### 11.6 Turunan sebuah GWA

```sparql
PREFIX : <http://example.org/onet-elearning#>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>

SELECT DISTINCT ?node ?label
WHERE {
  ?node :isPartOf+ :gwa-4.A.2.a.4 ;
        rdfs:label ?label .
}
```

### 11.7 Distribusi frekuensi task

```sparql
PREFIX : <http://example.org/onet-elearning#>

SELECT ?code ?description ?pct
WHERE {
  :occ-15-2051.00 :hasOccupationalAssessment ?rat .
  ?rat :assessesElement :task-21823 ;
       :usesScale :scale-FT ;
       :usesCategory ?cat ;
       :hasValue ?pct .
  ?cat :categoryCode ?code ;
       :categoryDescription ?description .
}
ORDER BY ?code
```

### 11.8 Task yang belum tercakup, per GWA

```sparql
PREFIX : <http://example.org/onet-elearning#>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>

SELECT ?gwa ?gwaLabel ?task ?taskLabel
WHERE {
  :occ-15-2051.00 :hasTask ?task .
  ?task :mapsToDWA ?dwa ;
        rdfs:label ?taskLabel .
  ?dwa :isPartOf+ ?gwa .
  ?gwa a :WorkActivity ;
       rdfs:label ?gwaLabel .

  FILTER NOT EXISTS {
    :course-contoh-data-science :hasCoverage ?cov .
    ?cov :coverageFor ?task ;
         :coverageStatus :status-confirmed .
  }
}
ORDER BY ?gwaLabel ?taskLabel
```

---

## 12. Validasi SHACL

OWL tidak menolak data yang salah tipe. Ia hanya menyimpulkan tipe. Karena itu, untuk memeriksa struktur data dipakai SHACL.

Contoh bentuk validasi:

```turtle
@prefix sh:   <http://www.w3.org/ns/shacl#> .
@prefix :     <http://example.org/onet-elearning#> .
@prefix xsd:  <http://www.w3.org/2001/XMLSchema#> .

:AssessmentShape
    a sh:NodeShape ;
    sh:targetClass :OccupationalAssessment ;
    sh:property [
        sh:path :usesScale ;
        sh:minCount 1 ; sh:maxCount 1 ;
        sh:class :MeasurementScale ;
    ] ;
    sh:property [
        sh:path :assessesElement ;
        sh:minCount 1 ; sh:maxCount 1 ;
        sh:class :AssessableEntity ;
    ] ;
    sh:property [
        sh:path :usesCategory ;
        sh:maxCount 1 ;
        sh:class :Category ;
    ] ;
    sh:property [
        sh:path :hasValue ;
        sh:minCount 1 ;
        sh:datatype xsd:float ;
    ] .

:TaskShape
    a sh:NodeShape ;
    sh:targetClass :Task ;
    sh:property [
        sh:path :hasTaskType ;
        sh:maxCount 1 ;
        sh:class :TaskType ;
    ] ;
    sh:property [
        sh:path :mapsToDWA ;
        sh:class :DetailedWorkActivity ;
    ] .

:CoverageShape
    a sh:NodeShape ;
    sh:targetClass :CompetencyCoverage ;
    sh:property [
        sh:path :coverageFor ;
        sh:minCount 1 ; sh:maxCount 1 ;
    ] ;
    sh:property [
        sh:path :coverageOfCourse ;
        sh:minCount 1 ; sh:maxCount 1 ;
    ] ;
    sh:property [
        sh:path :coverageStatus ;
        sh:minCount 1 ; sh:maxCount 1 ;
        sh:class :CoverageStatus ;
    ] ;
    sh:property [
        sh:path :coverageLevel ;
        sh:minInclusive 0 ; sh:maxInclusive 7 ;
    ] .
```

Pemeriksaan lain yang disarankan:

- Setiap DWA harus menjadi bagian dari IWA, dan setiap IWA menjadi bagian dari GWA.
- Setiap penilaian FT atau CXP harus memiliki kategori.
- Setiap course berstatus confirmed harus memiliki bukti.
- Tidak ada individu yang menjadi anggota dua kelas yang saling lepas.

---

## 13. Pemetaan CSV, Turtle, dan ontologi

| CSV O*NET | Turtle | Kelas atau relasi |
|---|---|---|
| `occupation_data.csv` | `Occupation.ttl` | `Occupation`, `hasTask`, `hasOccupationalAssessment` |
| `essential_skills.csv` | cabang `2.A` + `EssentialSkillsRating.ttl` | `EssentialSkill`, penilaian IM/LV |
| `transferable_skills.csv` | cabang `2.B` + `TransferableSkillsRating.ttl` | `TransferableSkill`, penilaian |
| `abilities.csv` | cabang `1.A` + `AbilitiesRating.ttl` | `Ability`, penilaian |
| `knowledge.csv` | cabang `2.C` + `KnowledgeRating.ttl` | `Knowledge`, penilaian |
| `work_activities.csv` | cabang `4.A` level 5 + `WorkActivitiesRating.ttl` | `WorkActivity`, penilaian |
| `work_styles.csv` | cabang `1.D` + `WorkStylesRating.ttl` | `WorkStyle`, penilaian DR/WI |
| `work_context.csv` | cabang `4.C` + `WorkContextRating.ttl` | `WorkContext`, penilaian CX/CXP |
| `content_model_reference.csv` | `Element.ttl` | `isPartOf`, kelas per kedalaman |
| `gwas_to_iwas_to_dwas.csv` | relasi induk cabang `4.A` | `isPartOf` |
| `task_element.csv`, `task_statements.csv` | `Task.ttl` | `Task`, `TaskType`, `mapsToDWA` |
| `task_rating.csv` | `TaskRating.ttl`, `TaskCategory.ttl` | penilaian task, `usesCategory` |
| `tasks_to_dwas.csv` | `Task.ttl` + `TaskDWALinkage.ttl` | `mapsToDWA` |
| `abilities_to_work_activities.csv` | `AbilityWorkActivityLinkage.ttl` | `abilityRelatedToWorkActivity` |
| `essential_skills_to_work_activities.csv` | `EssentialSkillWorkActivityLinkage.ttl` | `skillRelatedToWorkActivity` |
| `transferable_skills_to_work_activities.csv` | `TransferableSkillWorkActivityLinkage.ttl` | `transferableSkillRelatedToWorkActivity` |
| `work_styles_to_work_activities.csv` | `WorkStyleWorkActivityLinkage.ttl` | `workStyleRelatedToWorkActivity` |
| `software_skills.csv` | `SoftwareLinkage.ttl`, `SoftwareWorkplaceExample.ttl` | `SoftwareUsage`, `SoftwareTool` |
| `education.csv`, `training_and_experience.csv`, `job_zone.csv` | penilaian terkait | belum dimodelkan |
| `career_interest_types.csv`, `specific_interest_areas.csv` | penilaian terkait | belum dimodelkan |

Dua hal yang perlu diingat.

Pertama, arah mapping di Turtle dimulai dari elemen, bukan dari aktivitas. Elemen memiliki `:hasRelatedElement` ke catatan tautan, lalu catatan itu menunjuk target. Karena itu, pembacaan data dilakukan dua langkah.

Kedua, semua target mapping adalah GWA level 5. Jadi, relasi `relatedToWorkActivity` langsung menunjuk GWA.

---

## 14. File dan proses pembuatan

Ontologi dibagi menjadi beberapa file agar dapat dipakai sesuai kebutuhan.

| File | Isi | Ukuran |
|---|---|---:|
| `onet_elearning_tbox.ttl` | definisi kelas, relasi, aksioma, skala, jenis task | 559 triple |
| `swrl/onet_elearning_rules.ttl` | aturan SWRL R1–R4 | 312 triple |
| `onet_elearning_abox.ttl` | data 40 pekerjaan teknologi | 508.307 triple, 23 MB |
| `onet_elearning_abox_sample.ttl` | Data Scientists dan dua course contoh | 38.354 triple |
| `onet_elearning_ontology.ttl` | gabungan TBox dan ABox contoh | 38.919 triple |
| `generate_abox.py` | program pembuat ABox | — |
| `src/build_index.py` | membuat indeks JSON dari TBox + ABox | — |
| `src/sparql_client.py` | klien SPARQL ke Fuseki | — |
| `src/sparql/*.rq` | sembilan query SPARQL untuk data dan evaluasi | — |
| `scripts/fuseki-*.ps1` | setup, start, load, stop Fuseki | — |
| `src/data/index.json` | indeks 40 pekerjaan, 6.440 kompetensi, task, software | ±4 MB |
| `src/main.py` | API FastAPI | — |
| `src/web/` | halaman dan skrip frontend | — |
| `swrl/run_swrl.py` | menjalankan Pellet pada course contoh | — |

Proses pembuatannya sebagai berikut.

1. Pilih 40 pekerjaan teknologi.
2. Baca `Element.ttl`, lalu tentukan kelas setiap elemen berdasarkan kode dan kedalamannya.
3. Baca `Scale.ttl`, `TaskCategory.ttl`, dan `WorkContextCategory.ttl`.
4. Baca data software dan pemetaan task ke DWA.
5. Baca pekerjaan dan ambil daftar penilaian, task, serta software.
6. Baca delapan file penilaian inti, lalu ubah setiap baris menjadi individu penilaian.
7. Baca data task, lalu tentukan jenis task.
8. Baca pemetaan skill, ability, dan work style ke GWA.
9. Simpan tipe kelas penting secara langsung agar query tetap berjalan tanpa reasoner.
10. Periksa hasilnya dengan parser, pemeriksaan kardinalitas, dan HermiT.

Hasil pengujian:

- Semua file berhasil dibaca.
- Tidak ada penilaian yang melanggar batas jumlah.
- Tidak ada referensi yang menggantung.
- Semua task memiliki jenis.
- HermiT menyatakan ontologi contoh konsisten.
- Reasoner berhasil menyimpulkan `ImportanceAssessment` dan 86 turunan `ActivityUnderAnalyzingData`.
- Query Importance/Level, distribusi FT, ringkasan GWA, dan daftar kekurangan berjalan.

ABox penuh tidak diuji dengan HermiT karena ukurannya besar. Untuk ABox penuh, gunakan Fuseki atau GraphDB.

---

## 15. Hal yang tidak boleh disalahartikan

1. **Importance bukan Level.** Importance menunjukkan kepentingan. Level menunjukkan kedalaman yang dibutuhkan.
2. **Nilai Importance dan Level bergantung pada pekerjaan.** Karena itu, nilainya disimpan pada penilaian, bukan pada skill.
3. **Skill, ability, knowledge, dan work style berbeda.** Jangan digabung menjadi satu kelas.
4. **Task bukan work activity.** Task dipetakan ke DWA, tetapi tidak menjadi bagian pohon struktur O*NET.
5. **GWA, IWA, dan DWA adalah tingkat berbeda.** Di antara ketiganya, hanya GWA yang memiliki nilai Importance dan Level.
6. **Mapping bukan sebab-akibat.** Mapping hanya mencatat keterkaitan yang tercatat O*NET.
7. **Software bukan skill.** Software adalah alat, bukan kompetensi.
8. **Frekuensi task adalah distribusi.** FT bukan satu angka frekuensi, melainkan persentase pada tujuh kategori.
9. **Tidak tercatat bukan berarti tidak ada.** OWL memakai asumsi dunia terbuka. Gunakan status cakupan.
10. **Reasoner bukan kalkulator.** Perhitungan skor dilakukan oleh query atau program.
11. **Nilai O*NET berasal dari responden dan analis.** Nilai itu bukan pengukuran langsung kemampuan seseorang.
12. **Kalibrasi level hanya sah dengan patokan.** Tanpa patokan, perbandingan level bersifat perkiraan.
13. **Ringkasan GWA tidak untuk dijumlahkan.** Satu elemen dapat masuk beberapa GWA.

---

## 16. Tahapan implementasi

| Tahap | Kegiatan | Hasil |
|---|---|---|
| 1 | Menentukan kelas | TBox |
| 2 | Menentukan relasi dan sifatnya | RBox di dalam TBox |
| 3 | Menetapkan aksioma SROIQ | Aturan kelas, kebalikan, rantai, batas jumlah |
| 4 | Memilih pekerjaan teknologi | Daftar 40 pekerjaan |
| 5 | Membaca elemen O*NET | 2.894 individu elemen |
| 6 | Membaca penilaian | 35.568 penilaian |
| 7 | Membaca task dan software | 837 task, 6.715 pemakaian |
| 8 | Membaca mapping | 916 relasi elemen ke GWA |
| 9 | Memasukkan course | Course dan bukti cakupan |
| 10 | Menjalankan reasoner | Pemeriksaan konsistensi |
| 11 | Menyusun query | Query cakupan, skor, dan kekurangan |
| 12 | Menghubungkan backend | Perhitungan skor dan laporan |
| 13 | Menyusun aturan SWRL | R1–R4 di `swrl/onet_elearning_rules.ttl` |
| 14 | Menjalankan Pellet dan uji | `swrl/inferred.ttl` dan `swrl/test_swrl.py` |

---

## 17. Kesimpulan

Ontologi ini mempertahankan gagasan utama dari versi sebelumnya: pekerjaan, kompetensi, aktivitas, dan course dihubungkan dalam satu model; Importance dan Level disimpan terpisah; evaluasi dilakukan dengan membandingkan kebutuhan pekerjaan dan cakupan course.

Yang berubah adalah penyesuaian dengan data nyata. Data O*NET 31.0 berbentuk Turtle, bukan CSV. Penilaian tersimpan sebagai individu yang menunjuk elemen dan skala. Struktur aktivitas memiliki GWA, IWA, dan DWA pada tingkat yang berbeda. Frekuensi task membutuhkan kategori. Jenis task pada data masih berupa teks. Software memiliki pemakaian per pekerjaan.

Dengan penyesuaian itu, ontologi dapat dibuka di Protégé, diperiksa dengan HermiT, dan dipakai untuk query evaluasi. ABox penuh disimpan terpisah karena ukurannya besar, sedangkan ABox contoh disediakan untuk demonstrasi dan pengujian.

Hasil akhirnya adalah tiga hal: struktur pengetahuan yang konsisten, data yang dapat ditelusuri ke sumber O*NET, dan dasar perhitungan yang jelas untuk menilai cakupan course terhadap kebutuhan kompetensi bidang teknologi.

Lapisan SWRL menambahkan penalaran yang tidak bisa dilakukan aksioma OWL: membandingkan level course dengan Level O*NET dan Importance dengan ambang prioritas. Hasilnya adalah kelas `MeetsDepthRequirement`, `DepthGap`, `CriticalGap`, dan `AddressesCriticalCompetency`, yang diuji pada dua course contoh.

---

## 18. Aplikasi web

Aplikasi demo ada di `src/`. Frontend memakai **React + Vite** (`frontend/`)
dan hasil build-nya dilayani dari `src/web/`. Data kompetensi dibaca dari
`src/data/index.json` yang dibuat oleh `src/build_index.py` dari Fuseki,
sehingga server tidak mem-parse 508 ribu triple setiap kali start.

| Halaman/Endpoint | Isi |
|---|---|
| `/` | Form evaluasi: pilih pekerjaan, filter kategori, cari kompetensi, isi level |
| **Elemen O*NET** | Tab Task, Work Style, Work Context, dan Software |
| `GET /api/occupations` | 40 pekerjaan + statistik indeks |
| `GET /api/competencies?occupation=...` | 161 kompetensi IM/LV, task, software |
| `POST /api/evaluate` | coverage berbobot, gap, kedalaman, ringkasan per kategori, cakupan elemen pendukung |
| `GET /api/swrl` | aturan R1–R4 dan hasil Pellet pada course contoh |
| `GET /api/sparql/status` | status koneksi Fuseki |
| `GET /api/sparql/queries` | katalog query SPARQL |
| `GET /api/sparql/run?name=...&occupation=...` | hasil query live dari Fuseki |

Lima kategori yang dievaluasi adalah Essential Skill, Transferable Skill,
Knowledge, Ability, dan Work Activity. Task, Work Style, Work Context, dan
software ditampilkan di halaman **Elemen O*NET**; pemilihan dan cakupannya
dilakukan di tabel **Evaluasi Course** dan dilaporkan terpisah dari skor IM/LV.

Menjalankan:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\scripts\fuseki-setup.ps1
.\.venv\Scripts\python.exe src\build_index.py
cd frontend
npm install
npm run build
cd ..
.\.venv\Scripts\python.exe -m uvicorn src.main:app
```

`build_index.py` menjalankan query dari `src/sparql/` ke dataset Fuseki
`http://127.0.0.1:3030/onet`, lalu menulis `src/data/index.json`. Halaman
**Query SPARQL** menjalankan query yang sama secara live dan menampilkan teks
query beserta tabel hasilnya. Script `scripts/fuseki-start.ps1`,
`fuseki-load.ps1`, dan `fuseki-stop.ps1` disediakan untuk Windows.

---

## Lampiran A — Rekap statistik

Angka berikut menggambarkan dataset O*NET 31.0 secara penuh. Angka untuk implementasi bidang teknologi ada di Bagian 0.2.

| Kelompok | Jumlah |
|---|---:|
| Pekerjaan | 1.016 |
| Elemen | 3.006 (3.000 relasi induk, 6 akar, 7 tingkat) |
| Elemen yang dipakai | 2.894 (8 cabang) |
| GWA / IWA / DWA | 41 / 332 / 2.087 |
| Kelompok aktivitas | 14 (tingkat 2–4) |
| Task | 18.838 (Core 14.071, Supplemental 4.349, tanpa jenis 418) |
| Tautan task–DWA | 24.087 |
| Tautan software / produk | 31.821 / 8.753 |
| Skala / kategori FT / kategori konteks | 33 / 7 / 281 |
| Patokan level | 483 untuk 161 elemen |
| Catatan penilaian | 922.292 |
| Ukuran folder data | 481 MB |

## Lampiran B — Skala yang dipakai per jenis penilaian

Tabel ini menunjukkan jenis skala pada setiap keluarga penilaian O*NET. ABox yang dibangkitkan memakai delapan jenis pertama; sisanya belum dimodelkan.

| Jenis penilaian | Skala |
|---|---|
| AbilitiesRating | IM, LV |
| EssentialSkillsRating | IM, LV |
| TransferableSkillsRating | IM, LV |
| KnowledgeRating | IM, LV |
| WorkActivitiesRating | IM, LV |
| TaskRating | IM, RT, FT (+ TaskCategory) |
| WorkContextRating | CX, CXP (+ WorkContextCategory) |
| WorkStylesRating | DR, WI |
| EducationRating | IM, RL (+ EducationCategory) |
| TrainingAndExperienceRating | OJ, PT, RW (+ kategori) |
| CareerInterestTypesRating | IH, OI |
| SpecificInterestAreasRating | DS, OI |
| JobZoneRating | — (atribut job zone) |

## Lampiran C — Checklist SROIQ

Checklist ini dipakai untuk memastikan kelima komponen SROIQ benar-benar diterapkan, dan tidak ada aturan yang saling bertabrakan.

- [x] S: `isPartOf` dan `hasPart` bersifat transitif.
- [x] R: subproperty mapping; Functional (`assessesElement`, `usesScale`, `hasTaskType`, `usageOfTool`); Asymmetric dan Irreflexive (`hasPrerequisite`); rantai relasi (`hasAssessedElement`, `associatedWithSoftware`).
- [x] O: nominal `:scale-IM`, `:scale-LV`, `:scale-FT`, `:scale-RT`, `:scale-CX`, `:scale-CXP`, `:gwa-4.A.2.a.4`.
- [x] I: pasangan kebalikan `hasOccupationalAssessment`–`isOccupationalAssessmentOf`, `isPartOf`–`hasPart`, `hasCoverage`–`coverageOfCourse`.
- [x] Q: `=1 usesScale`, `=1 assessesElement`, `≤1 usesCategory`, `=1 hasTaskType`, `≤1 awardsCertificate`, `=1 coverageFor`, `=1 coverageOfCourse`.
- [x] Tidak ada batas jumlah pada relasi transitif atau non-simple.
- [x] Tidak ada relasi sederhana yang menjadi induk relasi non-simple.
- [x] Kelas elemen dan subkelas penilaian dinyatakan saling lepas.

## Lampiran D — Kerangka Turtle (TBox, RBox, ABox contoh)

Kode berikut adalah kerangka ringkas untuk memahami bentuk ontologi. File yang dipakai sebenarnya adalah `onet_elearning_tbox.ttl` (547 triple), `onet_elearning_abox.ttl`, dan `onet_elearning_ontology.ttl`. Kerangka ini memuat enam skala inti; file TBox lengkap memuat sepuluh skala (termasuk `DR`, `WI`, `CT`, dan `CTP`).

```turtle
@prefix :      <http://example.org/onet-elearning#> .
@prefix owl:   <http://www.w3.org/2002/07/owl#> .
@prefix rdf:   <http://www.w3.org/1999/02/22-rdf-syntax-ns#> .
@prefix rdfs:  <http://www.w3.org/2000/01/rdf-schema#> .
@prefix xsd:   <http://www.w3.org/2001/XMLSchema#> .
@prefix dcterms: <http://purl.org/dc/terms/> .

<http://example.org/onet-elearning>
    a owl:Ontology ;
    owl:versionInfo "2.0" ;
    dcterms:source <https://www.onetcenter.org/rdf/resources/onet/> ;
    :onetRelease "31.0" ;
    rdfs:comment "Ontologi evaluasi O*NET 31.0 dan e-learning course." .

# ============================================================
# TBOX — KELAS
# ============================================================

:Occupation a owl:Class .
:AssessableEntity a owl:Class .
:OccupationalElement a owl:Class ; rdfs:subClassOf :AssessableEntity .
:OnetElement a owl:Class .

:OnetCategory a owl:Class ; rdfs:subClassOf :OnetElement .

:Skill a owl:Class ;
    rdfs:subClassOf :OccupationalElement , :OnetElement .
:EssentialSkill a owl:Class ; rdfs:subClassOf :Skill .
:TransferableSkill a owl:Class ; rdfs:subClassOf :Skill .

:Ability a owl:Class ;
    rdfs:subClassOf :OccupationalElement , :OnetElement .

:Knowledge a owl:Class ;
    rdfs:subClassOf :OccupationalElement , :OnetElement .

:Task a owl:Class ;
    rdfs:subClassOf :OccupationalElement .

:WorkActivity a owl:Class ;
    rdfs:subClassOf :OccupationalElement , :OnetElement .

:WorkActivityGroup a owl:Class ; rdfs:subClassOf :OnetElement .
:IntermediateWorkActivity a owl:Class ; rdfs:subClassOf :OnetElement .
:DetailedWorkActivity a owl:Class ; rdfs:subClassOf :OnetElement .

:WorkStyle a owl:Class ;
    rdfs:subClassOf :AssessableEntity , :OnetElement .

:WorkContext a owl:Class ;
    rdfs:subClassOf :AssessableEntity , :OnetElement .

:SoftwareCategory a owl:Class ; rdfs:subClassOf :OnetElement .

[] a owl:AllDisjointClasses ;
   owl:members (
       :Skill :Ability :Knowledge :Task :WorkActivity
       :WorkActivityGroup :IntermediateWorkActivity :DetailedWorkActivity
       :WorkStyle :WorkContext :SoftwareCategory :OnetCategory
   ) .

:MeasurementScale a owl:Class .
:Category a owl:Class .
:FrequencyCategory a owl:Class ; rdfs:subClassOf :Category .
:WorkContextCategory a owl:Class ; rdfs:subClassOf :Category .
:TaskType a owl:Class .
:LevelScaleAnchor a owl:Class .

:OccupationalAssessment a owl:Class ;
    rdfs:subClassOf
        [ a owl:Restriction ;
          owl:onProperty :assessesElement ;
          owl:qualifiedCardinality "1"^^xsd:nonNegativeInteger ;
          owl:onClass :AssessableEntity ] ,
        [ a owl:Restriction ;
          owl:onProperty :usesScale ;
          owl:qualifiedCardinality "1"^^xsd:nonNegativeInteger ;
          owl:onClass :MeasurementScale ] ,
        [ a owl:Restriction ;
          owl:onProperty :usesCategory ;
          owl:maxQualifiedCardinality "1"^^xsd:nonNegativeInteger ;
          owl:onClass :Category ] .

:AbilityAssessment a owl:Class ; rdfs:subClassOf :OccupationalAssessment .
:EssentialSkillAssessment a owl:Class ; rdfs:subClassOf :OccupationalAssessment .
:TransferableSkillAssessment a owl:Class ; rdfs:subClassOf :OccupationalAssessment .
:KnowledgeAssessment a owl:Class ; rdfs:subClassOf :OccupationalAssessment .
:WorkActivityAssessment a owl:Class ; rdfs:subClassOf :OccupationalAssessment .
:WorkStyleAssessment a owl:Class ; rdfs:subClassOf :OccupationalAssessment .
:TaskAssessment a owl:Class ; rdfs:subClassOf :OccupationalAssessment .
:WorkContextAssessment a owl:Class ; rdfs:subClassOf :OccupationalAssessment .
:EducationAssessment a owl:Class ; rdfs:subClassOf :OccupationalAssessment .
:TrainingAndExperienceAssessment a owl:Class ; rdfs:subClassOf :OccupationalAssessment .
:InterestAssessment a owl:Class ; rdfs:subClassOf :OccupationalAssessment .
:JobZoneAssessment a owl:Class ; rdfs:subClassOf :OccupationalAssessment .

[] a owl:AllDisjointClasses ;
   owl:members (
       :AbilityAssessment :EssentialSkillAssessment :TransferableSkillAssessment
       :KnowledgeAssessment :WorkActivityAssessment :WorkStyleAssessment
       :TaskAssessment :WorkContextAssessment :EducationAssessment
       :TrainingAndExperienceAssessment :InterestAssessment :JobZoneAssessment
   ) .

:ImportanceAssessment owl:equivalentClass [
    a owl:Class ;
    owl:intersectionOf (
        :OccupationalAssessment
        [ a owl:Restriction ; owl:onProperty :usesScale ; owl:hasValue :scale-IM ]
    )
] .

:LevelAssessment owl:equivalentClass [
    a owl:Class ;
    owl:intersectionOf (
        :OccupationalAssessment
        [ a owl:Restriction ; owl:onProperty :usesScale ; owl:hasValue :scale-LV ]
    )
] .

:FrequencyOfTaskAssessment owl:equivalentClass [
    a owl:Class ;
    owl:intersectionOf (
        :OccupationalAssessment
        [ a owl:Restriction ; owl:onProperty :usesScale ; owl:hasValue :scale-FT ]
    )
] .

:RelevanceOfTaskAssessment owl:equivalentClass [
    a owl:Class ;
    owl:intersectionOf (
        :OccupationalAssessment
        [ a owl:Restriction ; owl:onProperty :usesScale ; owl:hasValue :scale-RT ]
    )
] .

:ContextLevelAssessment owl:equivalentClass [
    a owl:Class ;
    owl:intersectionOf (
        :OccupationalAssessment
        [ a owl:Restriction ; owl:onProperty :usesScale ; owl:hasValue :scale-CX ]
    )
] .

:ContextCategoryAssessment owl:equivalentClass [
    a owl:Class ;
    owl:intersectionOf (
        :OccupationalAssessment
        [ a owl:Restriction ; owl:onProperty :usesScale ; owl:hasValue :scale-CXP ]
    )
] .

:ActivityUnderAnalyzingData owl:equivalentClass [
    a owl:Class ;
    owl:intersectionOf (
        :OnetElement
        [ a owl:Restriction ; owl:onProperty :isPartOf ; owl:hasValue :gwa-4.A.2.a.4 ]
    )
] .

:SoftwareTool a owl:Class .
:SoftwareUsage a owl:Class .
:ELearningCourse a owl:Class .
:LearningTask a owl:Class .
:Certificate a owl:Class .
:CompetencyCoverage a owl:Class .
:CoverageStatus a owl:Class .

:CompetencyCoverage rdfs:subClassOf
    [ a owl:Restriction ;
      owl:onProperty :coverageFor ;
      owl:qualifiedCardinality "1"^^xsd:nonNegativeInteger ;
      owl:onClass :AssessableEntity ] ,
    [ a owl:Restriction ;
      owl:onProperty :coverageOfCourse ;
      owl:qualifiedCardinality "1"^^xsd:nonNegativeInteger ;
      owl:onClass :ELearningCourse ] .

:ELearningCourse rdfs:subClassOf
    [ a owl:Restriction ;
      owl:onProperty :awardsCertificate ;
      owl:maxQualifiedCardinality "1"^^xsd:nonNegativeInteger ;
      owl:onClass :Certificate ] .

:Task rdfs:subClassOf
    [ a owl:Restriction ;
      owl:onProperty :hasTaskType ;
      owl:qualifiedCardinality "1"^^xsd:nonNegativeInteger ;
      owl:onClass :TaskType ] .

# ============================================================
# RBOX — OBJECT PROPERTY
# ============================================================

:hasOccupationalAssessment a owl:ObjectProperty ;
    rdfs:domain :Occupation ;
    rdfs:range :OccupationalAssessment ;
    owl:inverseOf :isOccupationalAssessmentOf .

:isOccupationalAssessmentOf a owl:ObjectProperty ;
    rdfs:domain :OccupationalAssessment ;
    rdfs:range :Occupation .

:assessesElement a owl:ObjectProperty , owl:FunctionalProperty ;
    rdfs:domain :OccupationalAssessment ;
    rdfs:range :AssessableEntity .

:usesScale a owl:ObjectProperty , owl:FunctionalProperty ;
    rdfs:domain :OccupationalAssessment ;
    rdfs:range :MeasurementScale .

:usesCategory a owl:ObjectProperty ;
    rdfs:domain :OccupationalAssessment ;
    rdfs:range :Category .

:isPartOf a owl:ObjectProperty , owl:TransitiveProperty ;
    rdfs:domain :OnetElement ;
    rdfs:range :OnetElement ;
    owl:inverseOf :hasPart .

:hasPart a owl:ObjectProperty , owl:TransitiveProperty ;
    rdfs:domain :OnetElement ;
    rdfs:range :OnetElement .

:hasAssessedElement a owl:ObjectProperty ;
    owl:propertyChainAxiom ( :hasOccupationalAssessment :assessesElement ) .

:hasSkill a owl:ObjectProperty ;
    rdfs:subPropertyOf :hasAssessedElement ;
    rdfs:domain :Occupation ; rdfs:range :Skill .

:hasAbility a owl:ObjectProperty ;
    rdfs:subPropertyOf :hasAssessedElement ;
    rdfs:domain :Occupation ; rdfs:range :Ability .

:requiresKnowledge a owl:ObjectProperty ;
    rdfs:subPropertyOf :hasAssessedElement ;
    rdfs:domain :Occupation ; rdfs:range :Knowledge .

:involvesWorkActivity a owl:ObjectProperty ;
    rdfs:subPropertyOf :hasAssessedElement ;
    rdfs:domain :Occupation ; rdfs:range :WorkActivity .

:hasWorkContext a owl:ObjectProperty ;
    rdfs:subPropertyOf :hasAssessedElement ;
    rdfs:domain :Occupation ; rdfs:range :WorkContext .

:hasTask a owl:ObjectProperty ;
    rdfs:domain :Occupation ; rdfs:range :Task .

:hasTaskType a owl:ObjectProperty , owl:FunctionalProperty ;
    rdfs:domain :Task ; rdfs:range :TaskType .

:relatedToWorkActivity a owl:ObjectProperty ;
    rdfs:domain :OccupationalElement ;
    rdfs:range :WorkActivity .

:skillRelatedToWorkActivity a owl:ObjectProperty ;
    rdfs:subPropertyOf :relatedToWorkActivity ;
    rdfs:domain :Skill ; rdfs:range :WorkActivity .

:transferableSkillRelatedToWorkActivity a owl:ObjectProperty ;
    rdfs:subPropertyOf :relatedToWorkActivity ;
    rdfs:domain :TransferableSkill ; rdfs:range :WorkActivity .

:abilityRelatedToWorkActivity a owl:ObjectProperty ;
    rdfs:subPropertyOf :relatedToWorkActivity ;
    rdfs:domain :Ability ; rdfs:range :WorkActivity .

:workStyleRelatedToWorkActivity a owl:ObjectProperty ;
    rdfs:subPropertyOf :relatedToWorkActivity ;
    rdfs:domain :WorkStyle ; rdfs:range :WorkActivity .

:mapsToDWA a owl:ObjectProperty ;
    rdfs:domain :Task ; rdfs:range :DetailedWorkActivity .

:hasSoftwareUsage a owl:ObjectProperty ;
    rdfs:domain :Occupation ; rdfs:range :SoftwareUsage .

:usageOfTool a owl:ObjectProperty , owl:FunctionalProperty ;
    rdfs:domain :SoftwareUsage ; rdfs:range :SoftwareTool .

:usageForCategory a owl:ObjectProperty ;
    rdfs:domain :SoftwareUsage ; rdfs:range :SoftwareCategory .

:associatedWithSoftware a owl:ObjectProperty ;
    owl:propertyChainAxiom ( :hasSoftwareUsage :usageOfTool ) .

:teachesSkill a owl:ObjectProperty ;
    rdfs:domain :ELearningCourse ; rdfs:range :Skill .

:teachesKnowledge a owl:ObjectProperty ;
    rdfs:domain :ELearningCourse ; rdfs:range :Knowledge .

:teachesAbility a owl:ObjectProperty ;
    rdfs:domain :ELearningCourse ; rdfs:range :Ability .

:usesSoftwareTool a owl:ObjectProperty ;
    rdfs:domain :ELearningCourse ; rdfs:range :SoftwareTool .

:hasLearningTask a owl:ObjectProperty ;
    rdfs:domain :ELearningCourse ; rdfs:range :LearningTask .

:awardsCertificate a owl:ObjectProperty ;
    rdfs:domain :ELearningCourse ; rdfs:range :Certificate .

:hasPrerequisite a owl:ObjectProperty , owl:AsymmetricProperty , owl:IrreflexiveProperty ;
    rdfs:domain :ELearningCourse ; rdfs:range :ELearningCourse .

:demonstratesSkill a owl:ObjectProperty ;
    rdfs:domain :LearningTask ; rdfs:range :Skill .

:usesToolInTask a owl:ObjectProperty ;
    rdfs:domain :LearningTask ; rdfs:range :SoftwareTool .

:hasCoverage a owl:ObjectProperty ;
    rdfs:domain :ELearningCourse ; rdfs:range :CompetencyCoverage ;
    owl:inverseOf :coverageOfCourse .

:coverageOfCourse a owl:ObjectProperty ;
    rdfs:domain :CompetencyCoverage ; rdfs:range :ELearningCourse .

:coverageFor a owl:ObjectProperty ;
    rdfs:domain :CompetencyCoverage ; rdfs:range :AssessableEntity .

:evidencedBy a owl:ObjectProperty ;
    rdfs:domain :CompetencyCoverage ; rdfs:range :LearningTask .

:coverageStatus a owl:ObjectProperty ;
    rdfs:domain :CompetencyCoverage ; rdfs:range :CoverageStatus .

:anchorForElement a owl:ObjectProperty ;
    rdfs:domain :LevelScaleAnchor ; rdfs:range :AssessableEntity .

:anchorForScale a owl:ObjectProperty ;
    rdfs:domain :LevelScaleAnchor ; rdfs:range :MeasurementScale .

# ============================================================
# RBOX — DATA PROPERTY
# ============================================================

:hasValue a owl:DatatypeProperty ;
    rdfs:domain :OccupationalAssessment ; rdfs:range xsd:float .
:hasSampleSize a owl:DatatypeProperty ;
    rdfs:domain :OccupationalAssessment ; rdfs:range xsd:integer .
:hasStandardError a owl:DatatypeProperty ;
    rdfs:domain :OccupationalAssessment ; rdfs:range xsd:float .
:hasLowerConfidenceBound a owl:DatatypeProperty ;
    rdfs:domain :OccupationalAssessment ; rdfs:range xsd:float .
:hasUpperConfidenceBound a owl:DatatypeProperty ;
    rdfs:domain :OccupationalAssessment ; rdfs:range xsd:float .
:recommendSuppress a owl:DatatypeProperty ;
    rdfs:domain :OccupationalAssessment ; rdfs:range xsd:boolean .
:notRelevant a owl:DatatypeProperty ;
    rdfs:domain :OccupationalAssessment ; rdfs:range xsd:boolean .
:assessmentDate a owl:DatatypeProperty ;
    rdfs:domain :OccupationalAssessment ; rdfs:range xsd:dateTime .
:domainSource a owl:DatatypeProperty ;
    rdfs:domain :OccupationalAssessment ; rdfs:range xsd:string .

:hasOccupationCode a owl:DatatypeProperty ;
    rdfs:domain :Occupation ; rdfs:range xsd:string .
:hasTitle a owl:DatatypeProperty ; rdfs:range xsd:string .
:hasDescription a owl:DatatypeProperty ; rdfs:range xsd:string .
:hasElementID a owl:DatatypeProperty ;
    rdfs:domain :OnetElement ; rdfs:range xsd:string .
:hasTaskCode a owl:DatatypeProperty ;
    rdfs:domain :Task ; rdfs:range xsd:integer .
:hasTaskStatement a owl:DatatypeProperty ;
    rdfs:domain :Task ; rdfs:range xsd:string .
:hasScaleID a owl:DatatypeProperty ;
    rdfs:domain :MeasurementScale ; rdfs:range xsd:string .
:hasScaleName a owl:DatatypeProperty ;
    rdfs:domain :MeasurementScale ; rdfs:range xsd:string .
:scaleMinimum a owl:DatatypeProperty ;
    rdfs:domain :MeasurementScale ; rdfs:range xsd:integer .
:scaleMaximum a owl:DatatypeProperty ;
    rdfs:domain :MeasurementScale ; rdfs:range xsd:integer .
:categoryCode a owl:DatatypeProperty ;
    rdfs:domain :Category ; rdfs:range xsd:integer .
:categoryDescription a owl:DatatypeProperty ;
    rdfs:domain :Category ; rdfs:range xsd:string .
:anchorValue a owl:DatatypeProperty ;
    rdfs:domain :LevelScaleAnchor ; rdfs:range xsd:integer .
:anchorDescription a owl:DatatypeProperty ;
    rdfs:domain :LevelScaleAnchor ; rdfs:range xsd:string .
:isHotTechnology a owl:DatatypeProperty ;
    rdfs:domain :SoftwareTool ; rdfs:range xsd:boolean .
:inDemand a owl:DatatypeProperty ;
    rdfs:domain :SoftwareUsage ; rdfs:range xsd:boolean .

:courseTitle a owl:DatatypeProperty ;
    rdfs:domain :ELearningCourse ; rdfs:range xsd:string .
:courseProvider a owl:DatatypeProperty ;
    rdfs:domain :ELearningCourse ; rdfs:range xsd:string .
:courseUrl a owl:DatatypeProperty ;
    rdfs:domain :ELearningCourse ; rdfs:range xsd:anyURI .
:courseDurationHours a owl:DatatypeProperty ;
    rdfs:domain :ELearningCourse ; rdfs:range xsd:decimal .
:coverageLevel a owl:DatatypeProperty ;
    rdfs:domain :CompetencyCoverage ; rdfs:range xsd:float .
:coverageEvidence a owl:DatatypeProperty ;
    rdfs:domain :CompetencyCoverage ; rdfs:range xsd:string .

:sourceIRI a owl:DatatypeProperty ; rdfs:range xsd:anyURI .
:onetRelease a owl:DatatypeProperty ; rdfs:range xsd:string .

# ============================================================
# ABOX — SKALA, KATEGORI, TASK TYPE
# ============================================================

:scale-IM a :MeasurementScale ;
    rdfs:label "Importance" ;
    :hasScaleID "IM" ; :scaleMinimum 1 ; :scaleMaximum 5 .

:scale-LV a :MeasurementScale ;
    rdfs:label "Level" ;
    :hasScaleID "LV" ; :scaleMinimum 0 ; :scaleMaximum 7 .

:scale-DR a :MeasurementScale ;
    rdfs:label "Distinctiveness Rank" ;
    :hasScaleID "DR" ; :scaleMinimum 0 ; :scaleMaximum 10 .

:scale-WI a :MeasurementScale ;
    rdfs:label "Work Styles Impact" ;
    :hasScaleID "WI" ; :scaleMinimum -3 ; :scaleMaximum 3 .

:scale-CT a :MeasurementScale ;
    rdfs:label "Context" ;
    :hasScaleID "CT" ; :scaleMinimum 1 ; :scaleMaximum 3 .

:scale-CTP a :MeasurementScale ;
    rdfs:label "Context (Categories 1-3)" ;
    :hasScaleID "CTP" ; :scaleMinimum 0 ; :scaleMaximum 100 .

:scale-FT a :MeasurementScale ;
    rdfs:label "Frequency of Task (Categories 1-7)" ;
    :hasScaleID "FT" ; :scaleMinimum 0 ; :scaleMaximum 100 .

:scale-RT a :MeasurementScale ;
    rdfs:label "Relevance of Task" ;
    :hasScaleID "RT" ; :scaleMinimum 0 ; :scaleMaximum 100 .

:scale-CX a :MeasurementScale ;
    rdfs:label "Context" ;
    :hasScaleID "CX" ; :scaleMinimum 1 ; :scaleMaximum 5 .

:scale-CXP a :MeasurementScale ;
    rdfs:label "Context (Categories 1-5)" ;
    :hasScaleID "CXP" ; :scaleMinimum 0 ; :scaleMaximum 100 .

:cat-ft-1 a :FrequencyCategory ;
    :categoryCode 1 ;
    :categoryDescription "Yearly or less" .

:tasktype-Core a :TaskType ; rdfs:label "Core" .
:tasktype-Supplemental a :TaskType ; rdfs:label "Supplemental" .
:tasktype-Unspecified a :TaskType ; rdfs:label "Unspecified" .

:anchor-1.A.1.a.1-4 a :LevelScaleAnchor ;
    :anchorValue 4 ;
    :anchorDescription "Understand a coach's oral instructions for a sport" ;
    :anchorForElement :el-1.A.1.a.1 ;
    :anchorForScale :scale-LV .

# ============================================================
# ABOX — CONTOH
# ============================================================

:occ-15-2051.00 a :Occupation ;
    rdfs:label "Data Scientists" ;
    :hasOccupationCode "15-2051.00" ;
    :hasSoftwareUsage :swu-15-2051.00-amazon-redshift ;
    :hasTask :task-21823 ;
    :hasOccupationalAssessment
        :rat-15-2051.00-2.A.1.a-IM ,
        :rat-15-2051.00-2.A.1.a-LV ;
    :sourceIRI <https://www.onetcenter.org/rdf/resources/onet/Occupation/f7df034e-b71b-11ef-8f5a-005056bdd76e> .

:el-2.A.1.a a :Skill , :EssentialSkill ;
    rdfs:label "Reading Comprehension" ;
    :hasElementID "2.A.1.a" ;
    :isPartOf :elgrp-2.A.1 .

:elgrp-2.A.1 a :OnetCategory ;
    rdfs:label "Foundational Areas" ;
    :hasElementID "2.A.1" .

:el-1.A.1.a.1 a :Ability ;
    rdfs:label "Oral Comprehension" ;
    :hasElementID "1.A.1.a.1" ;
    :isPartOf :elgrp-1.A.1.a .

:elgrp-1.A.1.a a :OnetCategory ;
    rdfs:label "Verbal Abilities" ;
    :hasElementID "1.A.1.a" .

:gwa-4.A.2.a.4 a :WorkActivity ;
    rdfs:label "Analyzing Data or Information" ;
    :hasElementID "4.A.2.a.4" .

:iwa-4.A.2.a.4.g a :IntermediateWorkActivity ;
    rdfs:label "Analyze data to improve operations." ;
    :hasElementID "4.A.2.a.4.g" ;
    :isPartOf :gwa-4.A.2.a.4 .

:dwa-4.A.2.a.4.g.12 a :DetailedWorkActivity ;
    rdfs:label "Analyze data to inform operational decisions or activities." ;
    :hasElementID "4.A.2.a.4.g.12" ;
    :isPartOf :iwa-4.A.2.a.4.g .

:task-21823 a :Task ;
    rdfs:label "Analyze, manipulate, or process large sets of data using statistical software." ;
    :hasTaskCode 21823 ;
    :hasTaskType :tasktype-Core ;
    :mapsToDWA :dwa-4.A.2.a.4.g.12 .

:rat-15-2051.00-2.A.1.a-IM a :OccupationalAssessment , :EssentialSkillAssessment ;
    :assessesElement :el-2.A.1.a ;
    :usesScale :scale-IM ;
    :hasValue "3.88"^^xsd:float .
    # n, standardError, CI bounds, domainSource, dateUpdated, dan sourceIRI
    # diisi oleh pipeline dari baris EssentialSkillsRating yang sama.

:rat-15-2051.00-2.A.1.a-LV a :OccupationalAssessment , :EssentialSkillAssessment ;
    :assessesElement :el-2.A.1.a ;
    :usesScale :scale-LV ;
    :hasValue "4.62"^^xsd:float .

:el-2.E.6.f a :SoftwareCategory ;
    rdfs:label "Data base user interface and query software" .

:sw-amazon-redshift a :SoftwareTool ;
    rdfs:label "Amazon Redshift" ;
    :isHotTechnology false .

:swu-15-2051.00-amazon-redshift a :SoftwareUsage ;
    :usageOfTool :sw-amazon-redshift ;
    :usageForCategory :el-2.E.6.f ;
    :inDemand false .

:course-ids-101 a :ELearningCourse ;
    rdfs:label "Contoh: Introduction to Data Science" ;
    :courseProvider "Contoh Provider" ;
    :courseDurationHours "40"^^xsd:decimal ;
    :hasCoverage :cov-ids-101-2.A.1.a .

:cov-ids-101-2.A.1.a a :CompetencyCoverage ;
    :coverageOfCourse :course-ids-101 ;
    :coverageFor :el-2.A.1.a ;
    :coverageLevel "4.0"^^xsd:float ;
    :coverageEvidence "Modul 2: membaca laporan teknis; kuis pemahaman" ;
    :coverageStatus :status-confirmed .

:status-confirmed a :CoverageStatus ; rdfs:label "confirmed" .
:status-notFound a :CoverageStatus ; rdfs:label "not found" .
:status-unknown a :CoverageStatus ; rdfs:label "unknown" .
```

---

## Lampiran E — Occupation dalam scope teknologi

42 terdaftar; **40 berisi data**. `15-1299.00` dan `15-2099.00` dilewati karena tidak memiliki nilai penilaian, task, maupun software.

| Kode SOC | Pekerjaan | Nilai |
|---|---|---:|
| 11-3021.00 | Computer and Information Systems Managers | 988 |
| 15-1211.00 | Computer Systems Analysts | 1.035 |
| 15-1211.01 | Health Informatics Specialists | 990 |
| 15-1212.00 | Information Security Analysts | 934 |
| 15-1221.00 | Computer and Information Research Scientists | 970 |
| 15-1231.00 | Computer Network Support Specialists | 1.069 |
| 15-1232.00 | Computer User Support Specialists | 981 |
| 15-1241.00 | Computer Network Architects | 1.134 |
| 15-1241.01 | Telecommunications Engineering Specialists | 1.071 |
| 15-1242.00 | Database Administrators | 999 |
| 15-1243.00 | Database Architects | 1.062 |
| 15-1243.01 | Data Warehousing Specialists | 999 |
| 15-1244.00 | Network and Computer Systems Administrators | 1.017 |
| 15-1251.00 | Computer Programmers | 988 |
| 15-1252.00 | Software Developers | 990 |
| 15-1253.00 | Software Quality Assurance Analysts and Testers | 1.080 |
| 15-1254.00 | Web Developers | 1.080 |
| 15-1255.00 | Web and Digital Interface Designers | 1.107 |
| 15-1255.01 | Video Game Designers | 1.053 |
| 15-1299.00 | Computer Occupations, All Other | 0 |
| 15-1299.01 | Web Administrators | 1.152 |
| 15-1299.02 | Geographic Information Systems Technologists and Technicians | 1.098 |
| 15-1299.03 | Document Management Specialists | 1.044 |
| 15-1299.04 | Penetration Testers | 1.035 |
| 15-1299.05 | Information Security Engineers | 1.017 |
| 15-1299.06 | Digital Forensics Analysts | 1.017 |
| 15-1299.07 | Blockchain Engineers | 990 |
| 15-1299.08 | Computer Systems Engineers/Architects | 1.089 |
| 15-1299.09 | Information Technology Project Managers | 1.026 |
| 15-2011.00 | Actuaries | 972 |
| 15-2021.00 | Mathematicians | 945 |
| 15-2031.00 | Operations Research Analysts | 990 |
| 15-2041.00 | Statisticians | 1.008 |
| 15-2041.01 | Biostatisticians | 1.062 |
| 15-2051.00 | Data Scientists | 981 |
| 15-2051.01 | Business Intelligence Analysts | 990 |
| 15-2051.02 | Clinical Data Managers | 1.024 |
| 15-2099.00 | Mathematical Science Occupations, All Other | 0 |
| 15-2099.01 | Bioinformatics Technicians | 1.006 |
| 17-2061.00 | Computer Hardware Engineers | 999 |
| 27-1014.00 | Special Effects Artists and Animators | 954 |
| 27-1024.00 | Graphic Designers | 1.008 |
| **Total** | **42 terdaftar / 40 berisi data** | **40.954** |

Catatan: jumlah 40.954 adalah seluruh nilai penilaian O*NET untuk pekerjaan tersebut. ABox yang dibangkitkan memuat **35.568 penilaian** karena penilaian Education, Training & Experience, Interest, dan JobZone belum dimodelkan.


