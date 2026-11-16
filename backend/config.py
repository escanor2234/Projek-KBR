from __future__ import annotations

from pathlib import Path

BASE = Path(__file__).resolve().parent.parent
TBOX = BASE / "ontology" / "curriculum-onet-0.3.0.ttl"
ABOX = BASE / "KBS-Curriculum" / "output" / "rdf" / "onet_abox.ttl"
ANALYSES = BASE / "analyses"
PELLET_TIMEOUT = 600

PROFILES = {
    "ProfilInformatika2024": {
        "label": "Informatika S1",
        "degree": "DegreeS1",
        "roles": ["15-1252.00", "15-1211.00", "15-1242.00"],
    },
    "ProfilSistemInformasi2024": {
        "label": "Sistem Informasi S1",
        "degree": "DegreeS1",
        "roles": ["15-1211.00", "15-2051.01", "15-1242.00"],
    },
    "ProfilTeknologiInformasi2024": {
        "label": "Teknologi Informasi S1",
        "degree": "DegreeS1",
        "roles": ["15-1252.00", "15-1212.00", "15-1244.00"],
    },
    "ProfilSainsData2024": {
        "label": "Sains Data S1",
        "degree": "DegreeS1",
        "roles": ["15-2051.00", "15-2051.01", "15-2041.00"],
    },
}

DEGREE_LEVELS = {"D3": "DegreeD3", "D4": "DegreeD4", "S1": "DegreeS1"}

POLICY = {
    "wcrTarget": 70.0,
    "ucrTarget": 60.0,
    "htciTarget": 60.0,
    "daiTarget": 0.8,
    "maxCriticalGap": 0,
    "autoAcceptMin": 0.85,
    "pendingMin": 0.65,
}

# rubrik bukti: field -> level
EVIDENCE_LEVEL = {
    "cpl": 2.0,
    "cpmk": 3.0,
    "materi": 2.0,
    "rps": 2.0,
    "praktikum": 4.0,
    "asesmen": 3.0,
    "nama": 1.0,
}
