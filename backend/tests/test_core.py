from backend.mapping import score_element, tokens
from backend.reasoning import STATUS_CI
from backend.report import build_report


def test_glossary_match_is_strong():
    assert score_element("Mahasiswa mampu menguasai basis data", "Computers and Electronics") >= 0.9


def test_exact_label_is_strongest():
    assert score_element("This course covers Programming", "Programming") > 0.95


def test_unrelated_label_scores_low():
    assert score_element("Sejarah seni rupa", "Programming") < 0.55


def test_tokens_drop_stopwords():
    assert "dan" not in tokens("basis data dan pemrograman")
    assert "basis" in tokens("basis data dan pemrograman")


def test_status_ci_mapping():
    assert STATUS_CI["NotCovered"] == 0.0
    assert STATUS_CI["FullyCovered"] == 1.0
    assert STATUS_CI["InsufficientEvidence"] is None


def test_report_contains_verdict_and_metrics():
    analysis = {"programName": "Kurikulum Uji"}
    result = {
        "role": "15-1252.00",
        "profile": "ProfilInformatika2024",
        "verdict": "ReadyWithImprovements",
        "metrics": {
            "wcr": 66.0, "ucr": 62.0, "dai": 0.8, "htci": 61.0,
            "criticalGaps": 1, "requirements": 68,
            "hotTools": 10, "coveredHotTools": 6,
        },
        "gaps": [],
        "warnings": ["Pemetaan belum divalidasi."],
    }
    report = build_report(analysis, result)
    assert "Software Developers" in report
    assert "ReadyWithImprovements" in report
    assert "66.00%" in report
