# Evaluasi dan Ground Truth

Folder ini menyiapkan pengukuran kualitas sistem terhadap label ahli.

## Berkas

- `ground-truth-template.csv` — 25 pasangan bukti–elemen untuk dilabeli ahli.
- `ground-truth-sample.csv` — contoh format (bukan label ahli).
- `evaluate.py` — menghitung precision/recall pemetaan dan kesesuaian status.

## Protokol

1. Pilih satu kurikulum (disarankan TIF 2024) dan satu peran target.
2. Untuk setiap baris, validator mengisi:
   - `decision`: `Accept` atau `Reject`
   - `status_expected`: `NotCovered`, `Introductory`, `Partial`, `Substantial`,
     `FullyCovered`, atau `InsufficientEvidence`
   - `note`: alasan singkat
3. Jalankan evaluasi:

```bash
python evaluation/evaluate.py evaluation/ground-truth-template.csv \
  --run analyses/an-20261117-caff57/runs/15-1252.00.json
```

4. Hasil berisi precision/recall pemetaan dan persentase kesesuaian status.

## Catatan

- Template dibuat dari usulan otomatis skor tertinggi; validator tetap harus menilai
  secara independen.
- `ground-truth-sample.csv` hanya untuk menguji skrip, bukan bukti kualitas sistem.
- Target: kesesuaian status ≥ 80%, precision pemetaan ≥ 85%.
