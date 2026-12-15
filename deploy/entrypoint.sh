#!/usr/bin/env bash
# Menyalakan Fuseki, memuat ontologi jika dataset masih kosong, lalu uvicorn.
set -euo pipefail

DATA_DIR="${FUSEKI_DATA:-/data/fuseki}"
MARKER="/data/.ontology-loaded"
mkdir -p "$DATA_DIR"

/opt/fuseki/fuseki-server --loc="$DATA_DIR" --update --port=3030 /onet &
FUSEKI_PID=$!

echo "[entrypoint] menunggu Fuseki di 127.0.0.1:3030 ..."
ready=0
for _ in $(seq 1 90); do
  if curl -fsS -H 'Accept: application/sparql-results+json' \
      "http://127.0.0.1:3030/onet/sparql?query=ASK%7B%7D" >/dev/null 2>&1; then
    ready=1
    break
  fi
  if ! kill -0 "$FUSEKI_PID" 2>/dev/null; then
    echo "[entrypoint] Fuseki berhenti sebelum siap" >&2
    exit 1
  fi
  sleep 1
done
if [ "$ready" != "1" ]; then
  echo "[entrypoint] Fuseki tidak merespons dalam 90 detik" >&2
  exit 1
fi

if [ ! -f "$MARKER" ]; then
  echo "[entrypoint] memuat ontologi ke Fuseki ..."
  curl -fsS -X POST -H 'Content-Type: text/turtle' \
    --data-binary @/app/onet_elearning_ontology.ttl \
    "http://127.0.0.1:3030/onet/data" >/dev/null
  curl -fsS -X POST -H 'Content-Type: text/turtle' \
    --data-binary @/app/onet_elearning_abox.ttl \
    "http://127.0.0.1:3030/onet/data" >/dev/null
  touch "$MARKER"
  echo "[entrypoint] ontologi selesai dimuat"
fi

exec python3 -m uvicorn src.main:app --host 0.0.0.0 --port 8000
