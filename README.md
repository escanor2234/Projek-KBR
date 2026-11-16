# Knowledge-Based Curriculum Evaluation (KBR)

Expert system untuk menilai keselarasan draft kurikulum rumpun IT terhadap kebutuhan
kompetensi pekerjaan pada O*NET 31.0. Sistem mengekstrak mata kuliah dan CPMK dari PDF,
mengusulkan pemetaan ke elemen O*NET, menjalankan aturan SWRL R1–R8 dengan Pellet, lalu
menghitung WCR, UCR, DAI, HTCI beserta verdict per peran target.

## Status

| Bagian | Status |
| --- | --- |
| Ontologi TBox 0.3.0 | Selesai (ESCO dihapus, lapisan ahli, 11 aturan SWRL) |
| ABox O*NET | 25.934 triple, 5 okupasi, 2.250 requirement |
| Backend Flask | Selesai (unggah, ekstraksi, pemetaan, evaluasi, laporan) |
| Frontend | Landing, evaluasi manual, halaman unggah `/unggah` + validasi pemetaan |
| Pengujian | 22 test frontend, 6 test backend |
| Validasi profil OWL 2 DL | Selesai (ROBOT, subset tanpa SWRL) |
| Ground truth & artikel | Belum |

## Struktur

```text
D:\kbr\
├── ontology/                  TBox 0.3.0 (68 kelas, 11 aturan SWRL)
├── rules/                     (rencana: berkas aturan terpisah)
├── backend/                   Flask API, ekstraksi, reasoning, laporan
├── frontend/                  React 19 + Vite
├── analyses/                  hasil analisis: kursus, hasil run, laporan
├── data/database ONET/        data mentah O*NET 31.0
├── dokumen/                   lima PDF kurikulum
├── KBS-Curriculum/output/     ABox, merged TTL, laporan pemeriksaan
├── docs/img/                  gambar arsitektur, alur, jadwal
└── Rencana-Proyek-KBR.md      rencana proyek lengkap
```

## Menjalankan

### Backend

```bash
pip install -r backend/requirements.txt
python -m backend.app
```

Backend: `http://127.0.0.1:8000`. Membutuhkan Java 21 untuk Pellet.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Buka `http://localhost:5173`. Halaman unggah: `/unggah`.

Jika backend memakai alamat lain, buat `frontend/.env.local`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

### CLI

```bash
python -m backend.cli "dokumen/Buku-Pedoman-Pelaksanaan-Kurikulum-2024-TIF-V.1.0.pdf" \
  --role 15-1252.00 --threshold 0.85
```

## Arsitektur

```text
React (5 layar) → Flask → PyMuPDF (ekstraksi)
                        → rdflib (RDF analisis)
                        → frame closed-world
                        → Pellet (SWRL R1–R8)
                        → metrik & verdict
                        → Fuseki (named graph, opsional)
```

Gambar arsitektur: `docs/img/fig1-arsitektur.png`. Detail: `Rencana-Proyek-KBR.md`.

## Fuseki

Backend berjalan tanpa Fuseki (penyimpanan `analyses/`). Untuk mencerminkan setiap
analisis ke Fuseki:

```bash
mkdir db
fuseki-server --update --loc=db /kbr
```

```env
FUSEKI_URL=http://127.0.0.1:3030
FUSEKI_DATASET=kbr
```

```bash
python -m scripts.load_fuseki
```

Named graph: `urn:kbr:onet` dan `urn:kbr:analysis:{id}:{role}`.
Ekspor: `GET /api/analyses/{id}/graph?role=...`.

## API ringkas

| Method | Path | Fungsi |
| --- | --- | --- |
| POST | `/api/analyses` | Unggah PDF (`file`, `profile`, `degree`) |
| POST | `/api/analyses/{id}/suggest` | Usulan pemetaan (`role`) |
| PUT | `/api/analyses/{id}/mappings` | Validasi pemetaan |
| POST | `/api/analyses/{id}/runs` | Evaluasi per peran |
| GET | `/api/analyses/{id}/report?role=` | Laporan Markdown |
| POST | `/evaluate` | Kompatibilitas frontend lama |

## Cara kerja

1. Ekstraksi PDF per halaman (adapter TIF + generik).
2. Usulan pemetaan dari leksikon bilingual dan kemiripan teks.
3. Setiap requirement menjadi satu `CoverageAssessment` dengan fakta frame:
   jumlah bukti, level bukti, praktikum, asesmen, kualitas ekstraksi.
4. Graf (TBox + subset ABox + analisis) diserialisasi ke OWL, lalu
   `pellet.Pellet realize` menjalankan aturan dan menghasilkan kelas status.
5. Python membaca status hasil inferensi, menghitung metrik, dan menyusun laporan.
6. Bukti dan laporan disimpan di `analyses/{id}/runs/`.

## Bukti

- Verifikasi TBox: `KBS-Curriculum/output/reports/tbox_0.3.0_checks.csv`
- Pemeriksaan ETL O*NET: `KBS-Curriculum/output/reports/etl_onet_checks.csv`
- Contoh analisis: `analyses/an-20261117-caff57/` (TIF 2024, tiga peran)
- Uji aturan: `backend/tests/` dan fixture Pellet
- Catatan: `Rencana-Proyek-KBR.md`

## Batasan

- Pemetaan otomatis belum tervalidasi pakar. Status `Accepted` berasal dari ambang skor;
  validasi manual tersedia di halaman `/unggah`.
- Validasi profil OWL 2 DL dijalankan pada subset tanpa SWRL (ROBOT); aturan SWRL berada di luar profil.
- PDF hasil pindai tidak didukung.
- Verdict bersifat relatif terhadap peran target, bukan penilaian akreditasi.

## Lisensi data

O*NET 31.0, U.S. Department of Labor / ETA, CC BY 4.0.
