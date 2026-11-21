"""Jalankan aturan SWRL untuk ontologi evaluasi course O*NET.

Alur:
1. Gabungkan ``onet_elearning_ontology.ttl`` dengan ``swrl/onet_elearning_rules.ttl``.
2. Simpan sementara sebagai N-Triples agar dapat dibaca owlready2.
3. Jalankan Pellet (sudah dibundel owlready2) untuk menurunkan kelas hasil aturan.
4. Tulis kelas hasil inferensi ke ``swrl/inferred.ttl`` dan cetak ringkasannya.

Jalankan dari akar proyek:

    python swrl/run_swrl.py
"""

from __future__ import annotations

import os
import sys
import tempfile
import time
from pathlib import Path

from rdflib import RDF, Graph, URIRef

try:
    import owlready2.reasoning as _reasoning
    from owlready2 import get_ontology, sync_reasoner_pellet
except ImportError as exc:  # pragma: no cover - pesan ramah untuk pengguna
    raise SystemExit(
        "owlready2 belum terpasang. Jalankan: python -m pip install owlready2"
    ) from exc


ROOT = Path(__file__).resolve().parent.parent
ONTOLOGY = ROOT / "onet_elearning_ontology.ttl"
RULES = Path(__file__).resolve().parent / "onet_elearning_rules.ttl"
OUTPUT = Path(__file__).resolve().parent / "inferred.ttl"

NS = "http://example.org/onet-elearning#"
INFERRED_CLASSES = (
    "MeetsDepthRequirement",
    "DepthGap",
    "CriticalGap",
    "AddressesCriticalCompetency",
)

# Owlready2 0.51 membawa jena-arq "fixed" yang tiga kelasnya dikompilasi
# dengan Java 25, sehingga gagal di Java 21. Jar Jena 2.10.0 asli di depan
# classpath membuat Pellet tetap kompatibel.
PELLET_COMPAT = Path(__file__).resolve().parent / "lib" / "jena-arq-2.10.0.jar"
if PELLET_COMPAT.is_file():
    _reasoning._PELLET_CLASSPATH = os.pathsep.join(
        (str(PELLET_COMPAT), _reasoning._PELLET_CLASSPATH)
    )


def merge_graphs() -> Graph:
    """Gabungkan ontologi dan modul aturan menjadi satu graf."""
    graph = Graph()
    graph.parse(ONTOLOGY, format="turtle")

    rules = Graph()
    rules.parse(RULES, format="turtle")

    # Buang header owl:Ontology milik modul aturan agar owlready2 hanya
    # melihat satu ontologi induk.
    for ontology in list(rules.subjects(RDF.type, URIRef("http://www.w3.org/2002/07/owl#Ontology"))):
        rules.remove((ontology, None, None))

    for triple in rules:
        graph.add(triple)
    return graph


def run_swrl() -> dict[str, list[str]]:
    """Muat ontologi + aturan, jalankan Pellet, kembalikan instance per kelas."""
    graph = merge_graphs()

    handle = tempfile.NamedTemporaryFile(suffix=".nt", delete=False)
    temporary = Path(handle.name)
    handle.close()
    try:
        graph.serialize(destination=temporary, format="nt", encoding="utf-8")

        onto = get_ontology(str(temporary)).load()
        rules = list(onto.rules())
        print(f"Aturan SWRL termuat: {len(rules)}")
        for rule in rules:
            print(f"  - {rule.label.first() if rule.label else rule.name}")

        started = time.time()
        with onto:
            sync_reasoner_pellet(
                infer_property_values=False,
                infer_data_property_values=True,
                debug=0,
            )
        print(f"Pellet selesai dalam {time.time() - started:.1f} detik")

        inferred: dict[str, list[str]] = {}
        for name in INFERRED_CLASSES:
            cls = getattr(onto, name)
            inferred[name] = sorted(
                individual.iri for individual in cls.instances() if individual.iri
            )
        return inferred
    finally:
        temporary.unlink(missing_ok=True)


def local_name(iri: str) -> str:
    return iri.rsplit("#", 1)[-1]


def write_output(inferred: dict[str, list[str]]) -> None:
    graph = Graph()
    graph.bind("", NS)
    for name, individuals in inferred.items():
        for iri in individuals:
            graph.add((URIRef(iri), RDF.type, URIRef(f"{NS}{name}")))
    graph.serialize(destination=OUTPUT, format="turtle")
    print(f"Hasil inferensi ditulis ke {OUTPUT.relative_to(ROOT)}")


def main() -> int:
    inferred = run_swrl()
    write_output(inferred)

    print("\nRingkasan inferensi:")
    for name in INFERRED_CLASSES:
        values = inferred[name]
        print(f"  {name}: {len(values)}")
        for iri in values:
            print(f"    - {local_name(iri)}")

    expected = {
        "MeetsDepthRequirement": {"cov-ds-critical"},
        "DepthGap": {"cov-ds-reading"},
        "CriticalGap": {"cov-ds-math"},
        "AddressesCriticalCompetency": {"course-contoh-data-science"},
    }
    failures = {
        name: sorted({local_name(iri) for iri in inferred[name]} ^ wanted)
        for name, wanted in expected.items()
        if {local_name(iri) for iri in inferred[name]} != wanted
    }
    if failures:
        print("\nPERINGATAN: hasil tidak sama dengan yang diharapkan:")
        for name, difference in failures.items():
            print(f"  {name}: selisih {difference}")
        return 1
    print("\nSemua hasil sesuai harapan.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
