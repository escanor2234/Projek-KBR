# Backend Expert System KBR

Backend Flask untuk mengevaluasi kurikulum terhadap O*NET dengan aturan SWRL yang dijalankan Pellet.

## Prasyarat

- Python 3.11+
- Java 21 (untuk Pellet)
- Data: `data/database ONET`
- Ontologi: `ontology/curriculum-onet-0.3.0.ttl`
- ABox: `KBS-Curriculum/output/rdf/onet_abox.ttl`

## Menjalankan

```bash
pip install -r backend/requirements.txt
python -m backend.app
```

Server berjalan di `http://127.0.0.1:8000`. Frontend memakai URL ini secara default
atau melalui `VITE_API_BASE_URL`.

## Fuseki (opsional)

Backend memakai penyimpanan berkas di `analyses/` sebagai sumber utama. Jika Fuseki
tersedia, setiap evaluasi juga dicerminkan ke named graph.

1. Unduh Apache Jena Fuseki 6.x, ekstrak, lalu jalankan:

```bash
mkdir db
fuseki-server --update --loc=db /kbr
```

2. Set variabel lingkungan sebelum menjalankan backend:

```env
FUSEKI_URL=http://127.0.0.1:3030
FUSEKI_DATASET=kbr
```

3. Muat TBox + ABox O*NET:

```bash
python -m scripts.load_fuseki
```

4. Jalankan evaluasi seperti biasa. Named graph yang terbentuk:

- `urn:kbr:onet` — TBox 0.3.0 + ABox O*NET
- `urn:kbr:analysis:{id}:{role}` — graf analisis + hasil inferensi

5. Ekspor graf: `GET /api/analyses/{id}/graph?role=...`

Contoh query:

```sparql
SELECT * WHERE {
  GRAPH <urn:kbr:analysis:an-20261117-caff57:15-1252.00> {
    ?s a <https://example.org/ontology/curriculum-onet#AssessmentSubstantial> .
  }
} LIMIT 20
```

## Endpoint

| Method | Path | Fungsi |
| --- | --- | --- |
| GET | `/api/health` | Status |
| GET | `/api/profiles` | Profil prodi dan peran target |
| POST | `/api/analyses` | Unggah PDF (multipart: `file`, `profile`, `degree`) |
| GET | `/api/analyses/{id}` | Status dan data analisis |
| PUT | `/api/analyses/{id}/extraction` | Simpan koreksi mata kuliah |
| POST | `/api/analyses/{id}/suggest` | Usulan pemetaan (`role`) |
| PUT | `/api/analyses/{id}/mappings` | Validasi pemetaan |
| POST | `/api/analyses/{id}/runs` | Evaluasi per peran |
| GET | `/api/analyses/{id}/report?role=` | Laporan Markdown |
| POST | `/evaluate` | Kompatibilitas frontend lama |

## CLI

```bash
python -m backend.cli "dokumen/Buku-Pedoman-Pelaksanaan-Kurikulum-2024-TIF-V.1.0.pdf" \
  --role 15-1252.00 --threshold 0.85
```

## Cara kerja

1. PDF diekstrak per halaman (PyMuPDF) dengan adapter TIF dan generik.
2. Usulan pemetaan memakai leksikon bilingual + kemiripan teks.
3. Frame `CoverageAssessment` dibentuk per requirement.
4. Graf (TBox + subset ABox + analisis) diserialisasi ke OWL dan dijalankan
   `pellet.Pellet realize`.
5. Kelas hasil inferensi (`AssessmentNotCovered`, dst.) dibaca kembali, lalu
   metrik dan verdict dihitung Python.
6. Laporan Markdown disimpan di `analyses/{id}/runs/{role}.md`.

## Catatan

- Pellet berada di paket `owlready2/pellet`; backend memakai jar tersebut.
- Pemetaan otomatis belum tervalidasi pakar. Status `Accepted` pada demo
  berasal dari ambang skor; gunakan endpoint mappings untuk validasi manusia.
- Validasi profil OWL 2 DL (ROBOT) belum dijalankan.
