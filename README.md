# Evaluasi Cakupan Course O*NET

Sistem pakar untuk menilai keselarasan course e-learning dengan kebutuhan
kompetensi pekerjaan IT. Sumber kebutuhan kerja: **O*NET 31.0**. Penalaran
memakai **Apache Jena Fuseki (SPARQL)** untuk data ontologi dan **Pellet
(SWRL)** untuk aturan evaluasi.

## Arsitektur

```text
TBox + ABox (.ttl)
      ↓  load
Fuseki TDB2  →  SPARQL (src/sparql/*.rq)
      ↓
src/data/index.json  →  FastAPI  →  UI
      ↓
Pellet + SWRL (swrl/onet_elearning_rules.ttl)
```

- **Fuseki** menyimpan dataset persisten di `data/fuseki/onet`.
- **`src/build_index.py`** menjalankan query SPARQL, bukan menelusuri triple satu per satu.
- **UI** memakai `index.json` agar cepat, dan halaman **Query SPARQL** menjalankan query live ke Fuseki.
- **SWRL** dijalankan terpisah dengan Pellet.

## Prasyarat

- Python 3.11 atau lebih baru.
- Java 21 atau lebih baru.
- Apache Jena Fuseki 6.x. Script setup mencari folder
  `~/Downloads/apache-jena-fuseki-6.2.0/apache-jena-fuseki-6.2.0`, atau terima
  path lewat `-Source`.

## Menjalankan

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt

# sekali saja: salin Fuseki, start, lalu muat ontologi
.\scripts\fuseki-setup.ps1

# jika PowerShell memblokir script:
# powershell -ExecutionPolicy Bypass -File .\scripts\fuseki-setup.ps1

# bangun indeks dari query SPARQL
.\.venv\Scripts\python.exe src\build_index.py

# bangun frontend React
cd frontend
npm install
npm run build
cd ..

# jalankan aplikasi
.\.venv\Scripts\python.exe -m uvicorn src.main:app
```

Jika Fuseki sudah berjalan dan dataset sudah dimuat:

```powershell
.\scripts\fuseki-start.ps1
.\.venv\Scripts\python.exe src\build_index.py
.\.venv\Scripts\python.exe -m uvicorn src.main:app
```

Buka <http://127.0.0.1:8000/>. Endpoint Fuseki: `http://127.0.0.1:3030/onet`.
UI Fuseki: `http://127.0.0.1:3030`.

## Frontend React

Sumber frontend ada di `frontend/` (React 19.3.1 + Vite 6.4.6 + TypeScript
5.7.3). Hasil build ditulis ke `src/web/` dan dilayani FastAPI.

```powershell
cd frontend
npm install
npm run build        # produksi ke ../src/web
npm run dev          # development di http://127.0.0.1:5173, proxy /api ke 8000
```

Setelah mengubah React, jalankan `npm run build` agar FastAPI menyajikan versi
terbaru. Untuk pengembangan cepat, gunakan `npm run dev` dan buka port 5173.

Hentikan Fuseki dengan:

```powershell
.\scripts\fuseki-stop.ps1
```

## Halaman

| Halaman | Isi |
|---|---|
| **Evaluasi Course** | Seluruh elemen O*NET (161 kompetensi IM/LV + elemen pendukung); centang, isi level, lihat hasil |
| **Elemen O*NET** | Tampilan detail tab Task, Work Style, Work Context, Software (tanpa checkbox) |
| **Query SPARQL** | Katalog query, teks query, hasil langsung dari Fuseki (disembunyikan sementara) |

Tabel kompetensi memuat 161 elemen IM/LV per pekerjaan: Essential Skill,
Transferable Skill, Knowledge, Ability, dan Work Activity. Tabel evaluasi juga
menampilkan elemen pendukung (Task, Work Style, Work Context, Software) — untuk
Data Scientists ada 179 elemen pendukung. Hanya kompetensi IM/LV yang masuk
skor berbobot; elemen pendukung dihitung sebagai cakupan terpisah.

Contoh: Data Scientists, Reading Comprehension level 3 + Critical Thinking
level 7 → **2,12% coverage berbobot** (IM 8,13 dari 384,07), **1,24% tanpa
bobot** (2 dari 161), 16 gap kritis, dan Reading Comprehension kurang 1,62 dari
target 4,62.

## Query SPARQL

| File | Isi |
|---|---|
| `src/sparql/occupations.rq` | 40 pekerjaan |
| `src/sparql/competencies.rq` | IM/LV + kategori per pekerjaan |
| `src/sparql/tasks.rq` | task + IM + Relevance of Task |
| `src/sparql/task_frequency.rq` | distribusi Frequency of Task |
| `src/sparql/workstyles.rq` | work style + DR + WI |
| `src/sparql/workcontexts.rq` | work context + CX |
| `src/sparql/software.rq` | software + hot technology + in demand |
| `src/sparql/gaps.rq` | gap kritis (IM ≥ 4, belum tercakup) |
| `src/sparql/depth.rq` | level course vs Level O*NET |

Query berparameter memakai penanda `# {{OCCUPATION}}` yang diganti
`VALUES ?occCode { "..." }` oleh `src/sparql_client.py`.

## API

| Endpoint | Isi |
|---|---|
| `GET /api/occupations` | 40 pekerjaan + statistik indeks |
| `GET /api/competencies?occupation=15-2051.00` | kompetensi, task, work style, work context, software |
| `POST /api/evaluate` | coverage berbobot, gap, kedalaman, ringkasan kategori, cakupan elemen pendukung |
| `GET /api/swrl` | aturan R1–R4 dan hasil Pellet |
| `GET /api/sparql/status` | status Fuseki |
| `GET /api/sparql/queries` | katalog query |
| `GET /api/sparql/run?name=competencies&occupation=15-2051.00` | hasil query live |

Contoh evaluasi:

```json
{
  "occupation": "15-2051.00",
  "selected_ids": ["2.A.1.a", "2.A.2.a"],
  "curriculum_levels": {"2.A.1.a": 3, "2.A.2.a": 7},
  "covered_ids": ["task-21823", "1.D.3.c"],
  "review_complete": true
}
```

Skor berbobot memakai 161 kompetensi IM/LV. `covered_ids` menandai task,
work style, work context, atau software yang dicakup; hasilnya muncul sebagai
`support` (jumlah dan persentase per jenis), terpisah dari skor kompetensi.

## Uji

```powershell
.\.venv\Scripts\python.exe -m unittest -v test_demo
.\.venv\Scripts\python.exe -m unittest -v test_sparql
.\.venv\Scripts\python.exe swrl\test_swrl.py
```

`test_sparql` otomatis di-skip jika Fuseki tidak berjalan.

## SWRL

Aturan R1–R4 ada di `swrl/onet_elearning_rules.ttl`:

```powershell
.\.venv\Scripts\python.exe swrl\run_swrl.py
.\.venv\Scripts\python.exe swrl\test_swrl.py
```

Penjelasan aturan dan kompatibilitas Java ada di [`swrl/README.md`](swrl/README.md).

## Struktur

| Path | Isi |
|---|---|
| `onet_elearning_tbox.ttl` | TBox/RBox: kelas, relasi, aksioma SROIQ |
| `onet_elearning_abox.ttl` | ABox penuh: 40 pekerjaan, 508.307 triple |
| `onet_elearning_ontology.ttl` | TBox + ABox contoh + dua course |
| `src/build_index.py` | pembuat indeks dari Fuseki |
| `src/data/index.json` | indeks hasil SPARQL (dibuat oleh `build_index.py`) |
| `src/sparql_client.py` | klien SPARQL |
| `src/sparql/` | tujuh file query |
| `src/main.py` | FastAPI |
| `src/web/` | hasil build React (dilayani FastAPI) |
| `frontend/` | sumber React + Vite |
| `swrl/` | aturan, runner Pellet, test |
| `scripts/` | setup/start/stop/load Fuseki |
| `data/database ONET/` | CSV O*NET 31.0 |
| `data/fuseki/` | database TDB2 (di-gitignore) |
| `tools/fuseki/` | distribusi Fuseki (di-gitignore) |
| `dokumen/` | PDF kurikulum (referensi) |

Dokumen rancangan ontologi ada di `ini_fix_v2(1).md`.
