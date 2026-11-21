# Demo cakupan dan kedalaman kursus O*NET

Demo memakai **10 Essential Skills untuk Data Scientists (`15-2051.00`)**. Bobot kepentingan (IM) dan target kedalaman (LV) dibaca dari `onet_elearning_ontology.ttl`. Contoh perilaku level 2, 4, dan 6 dibaca dari `data/database ONET/level_scale_anchors.csv`. Tidak perlu Protégé, reasoner, API O*NET, atau database terpisah. Skor cakupan tetap dihitung dari checklist; kedalaman dinilai terpisah dengan membandingkan level yang diisi pengguna dengan target LV O*NET.

## Jalankan di Windows

Dari folder proyek, dengan Python 3.11 atau lebih baru:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn src.main:app
```

Buka <http://127.0.0.1:8000/> untuk formulir atau <http://127.0.0.1:8000/docs> untuk mencoba API. Hentikan server dengan `Ctrl+C`.

## Uji pertama

1. Centang **Reading Comprehension** (`2.A.1.a`) dan **Critical Thinking** (`2.A.2.a`) saja.
2. Isi level kurikulum `3` untuk **Reading Comprehension** dan `7` untuk **Critical Thinking**. Centang konfirmasi peninjauan dan klik **Hitung evaluasi**.
3. Hasil yang diharapkan: **23,06% berbobot** (`100 × 8,13 / 35,25`), **20,00% tanpa bobot** (`2 / 10`), dan 8 kompetensi belum tercakup. Mathematics muncul pertama karena Importance-nya tertinggi di antara kompetensi yang tidak dicentang.
4. Pada bagian kedalaman, **Reading Comprehension** kurang **1,62 poin** dari target **4,62**, sedangkan **Critical Thinking** memenuhi target.

`GET /api/competencies` mengembalikan daftar, bobot, target level, dan contoh perilaku. `POST /api/evaluate` menerima `{"selected_ids":["2.A.1.a","2.A.2.a"],"curriculum_levels":{"2.A.1.a":3,"2.A.2.a":7},"review_complete":true}`. Isi satu level antara 0 dan 7 (maksimal dua angka desimal) untuk setiap kompetensi yang dicentang. Jika tidak ada yang diajarkan, kirim `selected_ids: []` dan `curriculum_levels: {}`.

Uji otomatis menjalankan endpoint FastAPI dengan data Turtle asli:

```powershell
.\.venv\Scripts\python.exe -m unittest -v test_demo
```
