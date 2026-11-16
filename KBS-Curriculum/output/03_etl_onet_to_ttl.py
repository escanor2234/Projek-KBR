#!/usr/bin/env python3
"""
Tahap 5 | ETL O*NET -> RDF/Turtle (ABox) sesuai ontologi v0.2.2 + validasi otomatis.

Input : data/processed/onet/*.csv (tahap 3) dan ontology/curriculum-onet-0.3.0.ttl (TBox, tidak diubah)
Output: output/rdf/onet_abox.ttl           (hanya individual; mengimpor TBox lewat owl:imports)
        output/rdf/kb_onet_merged.ttl      (TBox + ABox, untuk dibuka langsung di Protege / uji reasoner)
        output/reports/etl_onet_checks.csv (hasil semua pemeriksaan)
        output/reports/sparql/*.rq         (contoh query yang sudah diuji)

Pakai:  python 03_etl_onet_to_ttl.py --base KBS-Curriculum [--reason]

Keputusan desain (bukan fakta sumber):
  * IRI deterministik dari ID asli O*NET:  https://example.org/kb/onet/<jenis>/<kunci>
  * Requirement Ability bertipe ces:ElementRequirement (ontologi belum punya AbilityRequirement).
  * Kategori software tidak dimuat (belum ada property); tetap ada di CSV.
  * ces:sampleSize tidak diisi (N skala IM dan LV berbeda pada sebagian baris).
  * ces:hasRequirement (kebalikan forOccupation) ditulis eksplisit agar SPARQL tanpa reasoner tetap bisa dipakai.
  * Provenansi: ces:onetRelease pada tiap individual + rdfs:comment berisi nama file dan nomor baris sumber.
"""
import argparse
import hashlib
import re
import sys
import time
import unicodedata
from collections import defaultdict
from decimal import Decimal
from pathlib import Path

import pandas as pd
from rdflib import Graph, Literal, Namespace, URIRef, BNode, RDF, RDFS, OWL, XSD
from rdflib.namespace import SKOS

CES = Namespace("https://example.org/ontology/curriculum-onet#")
TBOX_IRI = URIRef("https://example.org/ontology/curriculum-onet")
ABOX_IRI = URIRef("https://example.org/kb/onet")
KB = "https://example.org/kb/onet/"
NS = {
    "occ": Namespace(KB + "occupation/"),
    "elem": Namespace(KB + "element/"),
    "req": Namespace(KB + "requirement/"),
    "task": Namespace(KB + "task/"),
    "treq": Namespace(KB + "task-requirement/"),
    "tool": Namespace(KB + "tool/"),
    "sreq": Namespace(KB + "tool-requirement/"),
}

ELEMENT_CLASS = {
    "EssentialSkill": "EssentialSkillElement",
    "TransferableSkill": "TransferableSkillElement",
    "Knowledge": "KnowledgeElement",
    "Ability": "AbilityElement",
    "WorkActivity": "WorkActivityElement",
}
REQ_CLASS = {
    "EssentialSkill": "SkillRequirement",
    "TransferableSkill": "SkillRequirement",
    "Knowledge": "KnowledgeRequirement",
    "WorkActivity": "WorkActivityRequirement",
    "Ability": "ElementRequirement",          # AbilityRequirement tidak ada di ontologi v0.2.2
}


def rd(path):
    return pd.read_csv(path, dtype=str, keep_default_na=False, encoding="utf-8-sig")


def slug(name):
    s = unicodedata.normalize("NFKD", name).encode("ascii", "ignore").decode().lower()
    s = s.replace("+", "-plus-").replace("#", "-sharp-")
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-") or "tool"


def tool_key(name):
    return f"{slug(name)}-{hashlib.md5(name.encode('utf-8')).hexdigest()[:8]}"


def yn(v, field):
    if v == "Y":
        return True
    if v == "N":
        return False
    raise ValueError(f"nilai {field} bukan Y/N: {v!r}")


def dec(v):
    return Literal(v, datatype=XSD.decimal)


# --------------------------------------------------------------------------- build
def build(P: Path, tbox: Graph):
    g = Graph()
    for k, ns in NS.items():
        g.bind(k, ns)
    g.bind("ces", CES)
    g.bind("skos", SKOS)
    g.bind("owl", OWL)
    g.bind("xsd", XSD)

    occ = rd(P / "onet_occupations.csv")
    el = rd(P / "onet_elements.csv")
    req = rd(P / "onet_requirements.csv")
    tasks = rd(P / "onet_tasks.csv")
    treq = rd(P / "onet_task_requirements.csv")
    sw = rd(P / "onet_software.csv")
    versions = set(occ["dataset_version"]) | set(req["dataset_version"]) | set(sw["dataset_version"])
    if len(versions) != 1:
        sys.exit(f"Versi dataset tidak seragam: {versions}")
    VER = Literal(versions.pop())
    title = dict(zip(occ["onet_soc_code"], occ["title"]))

    def common(s, cls, comment=None):
        g.add((s, RDF.type, CES[cls]))
        g.add((s, CES.onetRelease, VER))
        if comment:
            g.add((s, RDFS.comment, Literal(comment, lang="id")))

    # ontologi header ABox
    g.add((ABOX_IRI, RDF.type, OWL.Ontology))
    g.add((ABOX_IRI, OWL.imports, TBOX_IRI))
    g.add((ABOX_IRI, CES.onetRelease, VER))

    # occupation
    for r in occ.itertuples():
        s = NS["occ"][r.onet_soc_code]
        common(s, "OnetOccupation",
               f"Sumber: occupation_data.csv baris {r.source_row_occupation_data}; "
               f"job_zones.csv baris {r.source_row_job_zone}.")
        g.add((s, RDFS.label, Literal(r.title, lang="en")))
        if r.description:
            g.add((s, SKOS.definition, Literal(r.description, lang="en")))
        g.add((s, CES.onetSocCode, Literal(r.onet_soc_code)))
        jz = CES[f"JobZone{r.job_zone}"]
        if (jz, RDF.type, CES.JobZone) not in tbox:
            sys.exit(f"JobZone {r.job_zone} tidak ada di ontologi")
        g.add((s, CES.hasJobZone, jz))

    # elemen
    for r in el.itertuples():
        s = NS["elem"][r.element_id]
        common(s, ELEMENT_CLASS[r.element_type],
               f"Sumber: content_model_reference.csv (Element ID {r.element_id}); dipakai di {r.source_file}.")
        g.add((s, RDFS.label, Literal(r.element_name, lang="en")))
        if r.description:
            g.add((s, SKOS.definition, Literal(r.description, lang="en")))
        g.add((s, CES.onetElementId, Literal(r.element_id)))

    # requirement elemen
    for r in req.itertuples():
        s = NS["req"][f"{r.onet_soc_code}_{r.element_id}"]
        common(s, REQ_CLASS[r.element_type],
               f"Sumber: {r.source_file} baris {r.source_row_importance} (IM), {r.source_row_level} (LV).")
        g.add((s, RDFS.label, Literal(f"{title[r.onet_soc_code]} - {r.element_name}", lang="en")))
        g.add((s, CES.forOccupation, NS["occ"][r.onet_soc_code]))
        g.add((NS["occ"][r.onet_soc_code], CES.hasRequirement, s))
        g.add((s, CES.forElement, NS["elem"][r.element_id]))
        g.add((s, CES.importanceValue, dec(r.importance_value)))
        g.add((s, CES.levelValue, dec(r.level_value)))
        g.add((s, CES.notRelevant, Literal(yn(r.not_relevant, "not_relevant"))))
        flags = [x for x in (r.importance_recommend_suppress, r.level_recommend_suppress) if x]
        if "Y" in flags:
            g.add((s, CES.recommendSuppress, Literal(True)))
        elif flags:
            g.add((s, CES.recommendSuppress, Literal(False)))
        # tidak ada flag sama sekali -> properti tidak ditulis (opsional di ontologi)

    # task
    for r in tasks.itertuples():
        s = NS["task"][r.task_id]
        common(s, "TaskStatement", f"Sumber: task_statements.csv baris {r.source_row_task_statements}.")
        g.add((s, RDFS.label, Literal(r.task_text, lang="en")))
        g.add((s, CES.taskId, Literal(r.task_id)))
        g.add((s, CES.taskType, Literal(r.task_type)))

    # task requirement
    for r in treq.itertuples():
        s = NS["treq"][f"{r.onet_soc_code}_{r.task_id}"]
        common(s, "TaskRequirement",
               f"Sumber: task_ratings.csv baris {r.source_row_importance} (IM), {r.source_row_relevance} (RT).")
        g.add((s, RDFS.label, Literal(f"{title[r.onet_soc_code]} - task {r.task_id}", lang="en")))
        g.add((s, CES.forOccupation, NS["occ"][r.onet_soc_code]))
        g.add((NS["occ"][r.onet_soc_code], CES.hasRequirement, s))
        g.add((s, CES.forTask, NS["task"][r.task_id]))
        g.add((s, CES.taskImportance, dec(r.task_importance)))
        g.add((s, CES.taskRelevance, dec(r.task_relevance_percent)))

    # software
    seen, key_of = {}, {}
    for name in sw["tool_name"].unique():
        k = tool_key(name)
        if k in seen and seen[k] != name:
            sys.exit(f"Tabrakan IRI alat: {name!r} vs {seen[k]!r}")
        seen[k] = name
        key_of[name] = k
        s = NS["tool"][k]
        common(s, "SoftwareTool", "Sumber: software_skills.csv (kolom Workplace Example).")
        g.add((s, RDFS.label, Literal(name, lang="en")))
    for r in sw.itertuples():
        s = NS["sreq"][f"{r.onet_soc_code}_{key_of[r.tool_name]}"]
        common(s, "SoftwareRequirement", f"Sumber: software_skills.csv baris {r.source_row_software_skills}.")
        g.add((s, RDFS.label, Literal(f"{title[r.onet_soc_code]} - {r.tool_name}", lang="en")))
        g.add((s, CES.forOccupation, NS["occ"][r.onet_soc_code]))
        g.add((NS["occ"][r.onet_soc_code], CES.hasRequirement, s))
        g.add((s, CES.forSoftware, NS["tool"][key_of[r.tool_name]]))
        g.add((s, CES.isHotTechnology, Literal(yn(r.hot_technology, "hot_technology"))))
        g.add((s, CES.isInDemand, Literal(yn(r.in_demand, "in_demand"))))

    return g, dict(occ=occ, el=el, req=req, tasks=tasks, treq=treq, sw=sw, key_of=key_of)


# --------------------------------------------------------------------------- validasi
def validate(abox: Graph, tbox: Graph, D: dict, R: Path, chk):
    merged = Graph()
    for t in tbox:
        merged.add(t)
    for t in abox:
        if t[0] != ABOX_IRI:          # header ABox (owl:imports) tidak ikut: gabungan = satu ontologi tanpa import
            merged.add(t)
    for p, ns in tbox.namespaces():
        merged.bind(p, ns)

    def sup(c):
        return {x for x in tbox.transitive_objects(c, RDFS.subClassOf) if isinstance(x, URIRef)}

    types = defaultdict(set)
    for s, o in abox.subject_objects(RDF.type):
        if isinstance(o, URIRef) and o != OWL.Ontology:
            types[s].add(o)
    all_types = {s: set().union(*[sup(t) for t in ts]) for s, ts in types.items()}
    indiv = set(types)
    # JobZone individual ada di TBox
    for jz in set(abox.objects(None, CES.hasJobZone)):
        all_types.setdefault(jz, set()).update(tbox.objects(jz, RDF.type))

    # 1) jumlah individual vs CSV
    def count(cls):
        return sum(1 for s in indiv if CES[cls] in types[s])
    exp = [("OnetOccupation", len(D["occ"])), ("TaskStatement", len(D["tasks"])),
           ("TaskRequirement", len(D["treq"])), ("SoftwareTool", D["sw"]["tool_name"].nunique()),
           ("SoftwareRequirement", len(D["sw"]))]
    for cls, n in exp:
        chk(f"individual {cls}", f"{count(cls)} (CSV: {n})", count(cls) == n)
    for et, cls in ELEMENT_CLASS.items():
        n = int((D["el"]["element_type"] == et).sum())
        chk(f"individual {cls}", f"{count(cls)} (CSV: {n})", count(cls) == n)
    for rc in ("SkillRequirement", "KnowledgeRequirement", "WorkActivityRequirement", "ElementRequirement"):
        n = int(D["req"]["element_type"].map(REQ_CLASS).eq(rc).sum())
        got = sum(1 for s in indiv if types[s] == {CES[rc]})
        chk(f"individual {rc} (tipe tepat)", f"{got} (CSV: {n})", got == n)
    chk("total requirement elemen", f"{sum(1 for s in indiv if all_types[s] & {CES.ElementRequirement})} (CSV: {len(D['req'])})",
        sum(1 for s in indiv if CES.ElementRequirement in all_types[s]) == len(D["req"]))

    # 2) tiap individual tepat satu tipe kelas
    multi = [s for s in indiv if len(types[s]) != 1]
    chk("individual dengan != 1 tipe", len(multi), not multi)

    # 3) property fungsional <= 1 nilai
    func = {p for p in tbox.subjects(RDF.type, OWL.FunctionalProperty)}
    viol = 0
    for s in indiv:
        for p in func:
            if len(list(abox.objects(s, p))) > 1:
                viol += 1
    chk("pelanggaran functional property", viol, viol == 0)

    # 4) domain & range
    dom_bad, rng_bad, unknown_p = 0, 0, set()
    bounds = {}
    for dt in ("ImportanceScale", "LevelScale", "PercentValue"):
        u = CES[dt]
        for eq in tbox.objects(u, OWL.equivalentClass):
            lo = hi = None
            for f in tbox.items(tbox.value(eq, OWL.withRestrictions)):
                a = tbox.value(f, XSD.minInclusive)
                b = tbox.value(f, XSD.maxInclusive)
                lo = Decimal(str(a)) if a is not None else lo
                hi = Decimal(str(b)) if b is not None else hi
            bounds[u] = (lo, hi)
    for s, p, o in abox:
        if p in (RDF.type, RDFS.label, RDFS.comment, SKOS.definition, CES.onetRelease, OWL.imports):
            continue
        if not str(p).startswith(str(CES)):
            continue
        if (p, RDF.type, None) not in tbox:
            unknown_p.add(p)
            continue
        for d in tbox.objects(p, RDFS.domain):
            if isinstance(d, URIRef) and d not in all_types.get(s, set()):
                dom_bad += 1
        for r in tbox.objects(p, RDFS.range):
            if not isinstance(r, URIRef):
                continue
            if isinstance(o, Literal):
                if r in bounds:
                    lo, hi = bounds[r]
                    v = Decimal(str(o))
                    if o.datatype != XSD.decimal or not (lo <= v <= hi):
                        rng_bad += 1
                elif r == XSD.string:
                    if o.datatype not in (None, XSD.string):
                        rng_bad += 1
                elif o.datatype != r:
                    rng_bad += 1
            else:
                if r not in all_types.get(o, set()):
                    rng_bad += 1
    chk("property ces: yang dipakai tapi tidak ada di ontologi", len(unknown_p), not unknown_p,
        ",".join(sorted(str(p) for p in unknown_p)))
    chk("pelanggaran domain", dom_bad, dom_bad == 0)
    chk("pelanggaran range (termasuk batas skala dari ontologi)", rng_bad, rng_bad == 0,
        "batas: " + "; ".join(f"{str(k).split('#')[1]}={v[0]}..{v[1]}" for k, v in bounds.items()))

    # 5) restriksi class (qualifiedCardinality / allValuesFrom)
    OWLQ, OWLA = OWL.qualifiedCardinality, OWL.allValuesFrom
    q_bad = a_bad = skipped = 0
    for s in indiv:
        for c in all_types[s]:
            for rs in tbox.objects(c, RDFS.subClassOf):
                if not isinstance(rs, BNode):
                    continue
                p = tbox.value(rs, OWL.onProperty)
                if p is None:
                    continue
                if tbox.value(rs, OWLQ) is not None:
                    n = int(tbox.value(rs, OWLQ))
                    oc = tbox.value(rs, OWL.onClass)
                    vals = [o for o in abox.objects(s, p) if oc in all_types.get(o, set())]
                    if len(vals) != n:
                        q_bad += 1
                elif tbox.value(rs, OWLA) is not None:
                    cls = tbox.value(rs, OWLA)
                    for o in abox.objects(s, p):
                        if cls not in all_types.get(o, set()):
                            a_bad += 1
                else:
                    skipped += 1
    chk("pelanggaran qualifiedCardinality", q_bad, q_bad == 0)
    chk("pelanggaran allValuesFrom", a_bad, a_bad == 0)
    chk("restriksi jenis lain pada class individual (tidak diperiksa skrip)", skipped, True,
        "dicek oleh reasoner bila --reason")

    # 6) kunci unik (hasKey)
    for prop, cls in ((CES.onetSocCode, "OnetOccupation"), (CES.onetElementId, "OnetElement")):
        subj = [s for s in indiv if CES[cls] in all_types[s]]
        vals = [str(abox.value(s, prop)) for s in subj]
        chk(f"kunci {prop.split('#')[1]} unik", f"{len(set(vals))}/{len(vals)}", len(set(vals)) == len(vals))

    # 7) uji telusur TTL -> baris CSV mentah
    raw = {}
    bad = 0
    n_checked = 0
    for s in indiv:
        if CES.ElementRequirement not in all_types[s]:
            continue
        cm = str(abox.value(s, RDFS.comment))
        m = re.search(r"Sumber: (\S+) baris (\d+) \(IM\), (\d+) \(LV\)", cm)
        f, ri, rl = m.group(1), int(m.group(2)), int(m.group(3))
        d = raw.setdefault(f, rd(R / f))
        code = str(abox.value(abox.value(s, CES.forOccupation), CES.onetSocCode))
        eid = str(abox.value(abox.value(s, CES.forElement), CES.onetElementId))
        for row, sid, prop in ((ri, "IM", CES.importanceValue), (rl, "LV", CES.levelValue)):
            x = d.iloc[row - 2]
            n_checked += 1
            if not (x["O*NET-SOC Code"] == code and x["Element ID"] == eid and x["Scale ID"] == sid
                    and Decimal(x["Data Value"]) == Decimal(str(abox.value(s, prop)))):
                bad += 1
        nr = d.iloc[rl - 2]["Not Relevant"]
        if nr != ("Y" if bool(abox.value(s, CES.notRelevant).toPython()) else "N"):
            bad += 1
    chk("uji telusur requirement TTL -> CSV mentah", bad, bad == 0,
        f"{n_checked} nilai IM/LV + flag Not Relevant dicocokkan ke baris sumber")
    bad = 0
    tr = rd(R / "task_ratings.csv")
    for s in indiv:
        if CES.TaskRequirement not in types[s]:
            continue
        m = re.search(r"baris (\d+) \(IM\), (\d+) \(RT\)", str(abox.value(s, RDFS.comment)))
        for row, sid, prop in ((int(m.group(1)), "IM", CES.taskImportance), (int(m.group(2)), "RT", CES.taskRelevance)):
            x = tr.iloc[row - 2]
            if not (x["Scale ID"] == sid and Decimal(x["Data Value"]) == Decimal(str(abox.value(s, prop)))
                    and x["Task ID"] == str(abox.value(abox.value(s, CES.forTask), CES.taskId))):
                bad += 1
    chk("uji telusur task requirement TTL -> task_ratings.csv", bad, bad == 0)
    return merged


SPARQL = {
    "q1_requirement_per_occupation.rq": """PREFIX ces: <https://example.org/ontology/curriculum-onet#>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
# Jumlah requirement elemen per occupation, dipisah menurut flag Not Relevant
SELECT ?title ?notRelevant (COUNT(?r) AS ?jumlah) WHERE {
  ?occ ces:hasRequirement ?r ; rdfs:label ?title .
  ?r ces:forElement ?e ; ces:notRelevant ?notRelevant .
} GROUP BY ?title ?notRelevant ORDER BY ?title ?notRelevant
""",
    "q2_top_knowledge_data_scientists.rq": """PREFIX ces: <https://example.org/ontology/curriculum-onet#>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
# 10 elemen Knowledge terpenting untuk Data Scientists (15-2051.00), mengabaikan yang Not Relevant
SELECT ?kode ?pengetahuan ?importance ?level WHERE {
  ?occ ces:onetSocCode "15-2051.00" ; ces:hasRequirement ?r .
  ?r ces:forElement ?e ; ces:importanceValue ?importance ; ces:levelValue ?level ; ces:notRelevant false .
  ?e a ces:KnowledgeElement ; ces:onetElementId ?kode ; rdfs:label ?pengetahuan .
} ORDER BY DESC(?importance) LIMIT 10
""",
    "q3_hot_technology_software_developers.rq": """PREFIX ces: <https://example.org/ontology/curriculum-onet#>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
# Alat Hot Technology untuk Software Developers (15-1252.00)
SELECT ?alat WHERE {
  ?occ ces:onetSocCode "15-1252.00" ; ces:hasRequirement ?r .
  ?r ces:forSoftware ?t ; ces:isHotTechnology true .
  ?t rdfs:label ?alat .
} ORDER BY ?alat
""",
}


def run_sparql(merged: Graph, D: dict, out: Path, chk):
    out.mkdir(parents=True, exist_ok=True)
    for name, q in SPARQL.items():
        (out / name).write_text(q, encoding="utf-8")
    req = D["req"]
    r1 = {(str(r[0]), bool(r[1].toPython())): int(r[2]) for r in merged.query(SPARQL["q1_requirement_per_occupation.rq"])}
    exp = {}
    for (code, nr), n in req.groupby(["onet_soc_code", "not_relevant"]).size().items():
        title = D["occ"].set_index("onet_soc_code").loc[code, "title"]
        exp[(title, nr == "Y")] = int(n)
    chk("SPARQL q1 = hitungan pandas (per occupation x notRelevant)", f"{len(r1)} kelompok", r1 == exp)
    r2 = list(merged.query(SPARQL["q2_top_knowledge_data_scientists.rq"]))
    ds = req[(req["onet_soc_code"] == "15-2051.00") & (req["element_type"] == "Knowledge") & (req["not_relevant"] == "N")]
    top = ds.assign(v=ds["importance_value"].astype(float)).sort_values("v", ascending=False).head(10)
    chk("SPARQL q2 top-10 Knowledge Data Scientists = pandas",
        f"{len(r2)} baris; nilai tertinggi {r2[0][2] if r2 else '-'}",
        len(r2) == 10 and [float(r[2]) for r in r2] == list(top["v"]))
    r3 = {str(r[0]) for r in merged.query(SPARQL["q3_hot_technology_software_developers.rq"])}
    sw = D["sw"]
    e3 = set(sw[(sw["onet_soc_code"] == "15-1252.00") & (sw["hot_technology"] == "Y")]["tool_name"])
    chk("SPARQL q3 Hot Technology Software Developers = pandas", f"{len(r3)} alat", r3 == e3)
    return r2


def run_hermit(merged_path: Path, chk):
    try:
        from owlready2 import get_ontology, sync_reasoner_hermit, default_world
        from owlready2 import OwlReadyInconsistentOntologyError
    except ImportError:
        chk("HermiT", "dilewati", True, "pip install owlready2 (butuh Java)")
        return
    tmp = merged_path.with_suffix(".owl")
    g = Graph()
    g.parse(merged_path, format="turtle")
    g.serialize(tmp, format="xml")
    t0 = time.time()
    try:
        onto = get_ontology(tmp.resolve().as_uri()).load()
        with onto:
            sync_reasoner_hermit(infer_property_values=False)
        unsat = [str(c) for c in default_world.inconsistent_classes()]
        chk("HermiT: konsistensi TBox + ABox", f"konsisten ({time.time() - t0:.0f} dtk)", not unsat,
            f"class tidak satisfiable: {unsat}" if unsat else "tidak ada class tidak satisfiable")
    except OwlReadyInconsistentOntologyError:
        chk("HermiT: konsistensi TBox + ABox", "TIDAK KONSISTEN", False)
    finally:
        tmp.unlink(missing_ok=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default="KBS-Curriculum")
    ap.add_argument("--reason", action="store_true", help="jalankan HermiT pada hasil gabungan")
    a = ap.parse_args()
    base = Path(a.base).resolve()
    P, RAW = base / "data/processed/onet", base / "data/raw/onet"
    RDF_OUT, REP = base / "output/rdf", base / "output/reports"
    RDF_OUT.mkdir(parents=True, exist_ok=True)
    REP.mkdir(parents=True, exist_ok=True)

    tbox = Graph()
    tbox.parse(base / "ontology/curriculum-onet-0.3.0.ttl", format="turtle")
    checks = []

    def chk(name, value, ok=True, note=""):
        checks.append(dict(pemeriksaan=name, nilai=value, status="OK" if ok else "PERIKSA", catatan=note))

    ver = str(tbox.value(TBOX_IRI, OWL.versionInfo))
    chk("versi TBox", ver, ver == "0.2.2", "harus 0.2.2 (memuat ces:notRelevant)")
    chk("ces:notRelevant ada di TBox", int((CES.notRelevant, RDF.type, OWL.DatatypeProperty) in tbox),
        (CES.notRelevant, RDF.type, OWL.DatatypeProperty) in tbox)

    abox, D = build(P, tbox)
    abox.serialize(RDF_OUT / "onet_abox.ttl", format="turtle")
    chk("triple ABox", len(abox), True)
    merged = validate(abox, tbox, D, RAW, chk)
    merged.serialize(RDF_OUT / "kb_onet_merged.ttl", format="turtle")
    chk("triple gabungan (TBox + ABox)", len(merged), True)

    # parse ulang file hasil tulis (bukan graf di memori)
    re_abox = Graph()
    re_abox.parse(RDF_OUT / "onet_abox.ttl", format="turtle")
    chk("parse ulang onet_abox.ttl", f"{len(re_abox)} triple", len(re_abox) == len(abox))
    re_m = Graph()
    re_m.parse(RDF_OUT / "kb_onet_merged.ttl", format="turtle")
    run_sparql(re_m, D, REP / "sparql", chk)
    if a.reason:
        run_hermit(RDF_OUT / "kb_onet_merged.ttl", chk)

    df = pd.DataFrame(checks)
    df.to_csv(REP / "etl_onet_checks.csv", index=False, encoding="utf-8-sig")
    print(df.to_string(index=False, max_colwidth=80))
    bad = int((df["status"] != "OK").sum())
    print(f"\nPemeriksaan: {len(df)} | PERIKSA: {bad}")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
