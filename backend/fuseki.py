from __future__ import annotations

import os
import urllib.parse
import urllib.request

BASE = os.environ.get("FUSEKI_URL", "").rstrip("/")
DATASET = os.environ.get("FUSEKI_DATASET", "kbr")


def enabled() -> bool:
    return bool(BASE)


def _data_url(graph: str) -> str:
    return f"{BASE}/{DATASET}/data?graph={urllib.parse.quote(graph, safe='')}"


def push_graph(graph: str, ttl: str, timeout: int = 60) -> None:
    if not enabled():
        return
    req = urllib.request.Request(
        _data_url(graph),
        data=ttl.encode("utf-8"),
        method="PUT",
        headers={"Content-Type": "text/turtle; charset=utf-8"},
    )
    with urllib.request.urlopen(req, timeout=timeout) as response:
        if response.status not in (200, 201, 204):
            raise RuntimeError(f"Fuseki menolak graph {graph}: HTTP {response.status}")


def export_graph(graph: str, timeout: int = 30) -> str:
    if not enabled():
        raise RuntimeError("FUSEKI_URL belum diatur.")
    req = urllib.request.Request(
        _data_url(graph),
        headers={"Accept": "text/turtle"},
    )
    with urllib.request.urlopen(req, timeout=timeout) as response:
        return response.read().decode("utf-8")


def query(sparql: str, timeout: int = 30) -> str:
    if not enabled():
        raise RuntimeError("FUSEKI_URL belum diatur.")
    data = urllib.parse.urlencode({"query": sparql}).encode()
    req = urllib.request.Request(
        f"{BASE}/{DATASET}/sparql",
        data=data,
        method="POST",
        headers={"Accept": "application/sparql-results+json"},
    )
    with urllib.request.urlopen(req, timeout=timeout) as response:
        return response.read().decode("utf-8")
