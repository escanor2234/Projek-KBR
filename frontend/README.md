# Knowledge-Based Curriculum

Frontend sistem pakar untuk mengevaluasi keselarasan kurikulum akademik dengan kebutuhan kompetensi pekerjaan IT. Sistem menilai **kurikulum**, bukan kemampuan individu mahasiswa, dan menghasilkan laporan Markdown dengan WCR, status cakupan per kompetensi, bukti, kesenjangan kritis, serta rekomendasi.

Spesifikasi perilaku mengikuti `../Rencana-Proyek-KBR.md`. Data kompetensi diturunkan dari dataset O*NET 31.0 di folder `../data` tanpa mengubah berkas sumber.

## Menjalankan

Prasyarat: Node.js 20+ dan Python 3.10+ (hanya untuk regenerasi katalog).

```bash
npm install
npm run dev
```

Perintah lain:

```bash
npm run build      # typecheck + build produksi
npm run preview    # pratinjau hasil build
npm run lint
npm run test
npm run catalog    # regenerasi katalog dari dataset
```

## Mode demo dan mode API

- **Demo lokal (default):** jika `VITE_API_BASE_URL` kosong, evaluasi berjalan di browser memakai demo engine deterministik. Seluruh hasil ditandai `DEMO` dan tidak pernah dipalsukan sebagai hasil backend.
- **API backend:** set variabel berikut sebelum build, lalu sediakan endpoint yang menerima `POST` berisi `EvaluationRequest` dan mengembalikan minimal `{ "reportMarkdown": "..." }`.

```env
VITE_API_BASE_URL=http://localhost:8000
VITE_API_EVALUATE_PATH=/evaluate
```

Jika API dikonfigurasi tetapi gagal atau timeout (60 detik), aplikasi menampilkan error dan **tidak** diam-diam beralih ke demo engine. Salin `.env.example` menjadi `.env.local` untuk mulai.

## Halaman unggah PDF

Rute `/unggah` memakai backend Flask untuk mengekstrak PDF, mengusulkan pemetaan,
menjalankan SWRL (Pellet), dan menampilkan laporan Markdown.

```bash
pip install -r backend/requirements.txt
python -m backend.app
```

Backend berjalan di `http://127.0.0.1:8000`. Jika alamat berbeda, set:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

Endpoint yang dipakai: `POST /api/analyses`, `POST /api/analyses/{id}/runs`,
dan `GET /api/analyses/{id}/report?role=...`. Detail ada di `backend/README.md`.

## Katalog pekerjaan

```bash
npm run catalog
```

Skrip `scripts/build_catalog.py` membaca `../data/database ONET`, lalu menulis:

- `src/data/occupations.json` — 36 profil O*NET.
- `src/data/catalog-meta.json` — versi, cakupan ekstraksi, lisensi, SHA-256 berkas sumber, jumlah profil, dan catatan validasi.

Bobot dihitung dari Importance O*NET yang dinormalisasi per pekerjaan. Kompetensi tanpa bobot tidak diberi nilai nol; kompetensi tersebut dilaporkan terpisah sebagai `MISSING`.

Dua profil O*NET dilewati karena tidak memiliki data Importance/Level: `15-1299.00` dan `15-2099.00`.

## Aturan inferensi

| Aturan | Makna |
| --- | --- |
| R1 | Tidak ada bukti relevan; kompetensi dianggap belum tercakup. |
| R2 | Hanya ada kandidat cocok sebagian; skor dibatasi 0,25 dan perlu tinjauan. |
| R3 | Bukti konsep + materi + asesmen/praktik; skor 0,75. |
| R4 | Kurikulum belum menyediakan bukti apa pun; kompetensi tidak dapat dinilai. |
| R5 | Bukti terdeteksi mengandung negasi; status `NEEDS_REVIEW`, tanpa skor. |

Skor `1,00` tidak pernah diberikan otomatis karena kedalaman bukti terhadap target Level O*NET memerlukan validasi pakar. Semua pemetaan occupation–competency berstatus `UNVERIFIED`.

WCR dihitung hanya atas kompetensi yang dapat dinilai dan memiliki bobot:

```text
WCR = (Σ w_i × C_i) / (Σ w_i) × 100%
```

Metrik pendamping (coverage rate tanpa bobot, evidence completeness, confidence) selalu dilaporkan agar keterbatasan hasil terlihat.

## Struktur utama

```text
src/
  components/
    app/          form pekerjaan, mata kuliah, dan input bukti
    landing/      hero, diagram pengetahuan, tentang, cara kerja
    layout/       header, footer, scroll manager
    output/       panel hasil dan renderer Markdown
    ui/           tombol, field, badge, alert, reveal
  content/        teks About Me yang dapat diedit
  data/           katalog hasil generasi
  hooks/          useEvaluation
  lib/
    evaluation/   teks, bobot, coverage, metrik, rekomendasi, laporan
    catalog.ts    pemuatan katalog
    validation.ts validasi form
  pages/          LandingPage, ApplicationPage
  types/          tipe katalog, request, hasil, dan laporan
tests/            unit test bobot, coverage, metrik, laporan, validasi
```

## Catatan teknis

- UI dan laporan menggunakan Bahasa Indonesia; istilah teknis seperti WCR dan nama kompetensi sumber tetap dipertahankan.
- Pencocokan bukti memakai tokenisasi, glosarium bilingual, deteksi negasi, dan sinyal praktik. Kemiripan kata kunci hanya menghasilkan kandidat, bukan bukti cakupan.
- Data About Me berada di `src/content/site.ts` dan perlu diganti sebelum publikasi.
- Chunk `ApplicationPage` berukuran besar karena memuat katalog lengkap; halaman landing tetap ringan melalui pemisahan route dengan `React.lazy`.
- Hasil evaluasi adalah alat bantu akademik, bukan probabilitas diterima kerja atau jaminan kompetensi lulusan.
