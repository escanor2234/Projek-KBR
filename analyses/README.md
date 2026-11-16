# Analisis Tersimpan

Contoh analisis dari `dokumen/Buku-Pedoman-Pelaksanaan-Kurikulum-2024-TIF-V.1.0.pdf`
(100 halaman, 66 mata kuliah) dengan profil Informatika S1.

| Peran | Verdict | WCR | UCR | DAI | HTCI | Critical gap |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Software Developers (`15-1252.00`) | NotReady | 32,66 | 33,82 | 0,44 | 9,87 | 0 |
| Data Scientists (`15-2051.00`) | NotReady | 34,63 | 33,82 | 0,47 | 23,64 | 0 |
| Computer Systems Analysts (`15-1211.00`) | NotReady | 32,16 | 33,82 | 0,41 | 11,76 | 0 |

Berkas per peran:

- `runs/{role}.json` — status, gap, metrik, marker SWRL
- `runs/{role}.md` — laporan Markdown
- `courses.json` — hasil ekstraksi
- `meta.json` — metadata analisis

## Catatan penting

Angka di atas dihasilkan dari **pemetaan otomatis** dengan ambang 0,85 dan belum
divalidasi pakar. Nilai rendah pada WCR/UCR terutama disebabkan oleh cakupan bukti
yang belum dipetakan, bukan otomatis berarti kompetensi tidak diajarkan. Gunakan
endpoint `PUT /api/analyses/{id}/mappings` untuk validasi manusia, lalu jalankan ulang.

Verdict bersifat relatif terhadap peran target, bukan penilaian akreditasi.
