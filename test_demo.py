import unittest

from fastapi.testclient import TestClient

from src.main import app


class CoverageDemoTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = cls.enterClassContext(TestClient(app))

    def test_frontend_and_competencies(self):
        self.assertIn('id="evaluation"', self.client.get("/").text)
        self.assertIn('id="depth-results"', self.client.get("/").text)
        self.assertEqual(self.client.get("/static/app.js").status_code, 200)
        data = self.client.get("/api/competencies").json()
        self.assertEqual(data["occupation"], {"code": "15-2051.00", "label": "Data Scientists"})
        weights = {item["id"]: item["importance"] for item in data["competencies"]}
        self.assertEqual(len(weights), 10)
        self.assertAlmostEqual(sum(weights.values()), 35.25)
        self.assertEqual(weights["2.A.1.a"], 3.88)
        self.assertEqual(weights["2.A.2.a"], 4.25)
        for item in data["competencies"]:
            self.assertGreaterEqual(item["required_level"], 0)
            self.assertLessEqual(item["required_level"], 7)
            self.assertEqual([anchor["level"] for anchor in item["level_anchors"]], [2, 4, 6])

    def test_two_selected(self):
        response = self.client.post("/api/evaluate", json={
            "selected_ids": ["2.A.1.a", "2.A.2.a"],
            "curriculum_levels": {"2.A.1.a": 3, "2.A.2.a": 7}, "review_complete": True,
        })
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["weighted_coverage_percent"], 23.06)
        self.assertEqual(data["unweighted_coverage_percent"], 20)
        self.assertEqual(data["selected_importance"], 8.13)
        self.assertEqual(data["total_importance"], 35.25)
        self.assertEqual(len(data["gaps"]), 8)
        self.assertEqual(data["gaps"][0]["label"], "Mathematics")
        self.assertEqual(data["depth_results"][0], {
            "id": "2.A.1.a", "label": "Reading Comprehension", "curriculum_level": 3,
            "required_level": 4.62, "shortfall": 1.62, "meets_target": False,
        })
        self.assertTrue(data["depth_results"][1]["meets_target"])

    def test_empty_all_and_duplicate_selection(self):
        all_ids = [item["id"] for item in self.client.get("/api/competencies").json()["competencies"]]
        for ids, score, count in (([], 0, 0), (all_ids, 100, 10), (["2.A.1.a"] * 2, 11.01, 1)):
            with self.subTest(ids=ids):
                data = self.client.post("/api/evaluate", json={
                    "selected_ids": ids, "curriculum_levels": dict.fromkeys(ids, 0),
                    "review_complete": True,
                }).json()
                self.assertEqual(data["weighted_coverage_percent"], score)
                self.assertEqual(data["selected_count"], count)
                self.assertEqual(len(data["depth_results"]), count)

    def test_exact_target_meets_depth_without_changing_coverage(self):
        for level, meets_target in ((4.61, False), (4.62, True)):
            with self.subTest(level=level):
                response = self.client.post("/api/evaluate", json={
                    "selected_ids": ["2.A.1.a"],
                    "curriculum_levels": {"2.A.1.a": level}, "review_complete": True,
                })
                self.assertEqual(response.status_code, 200)
                data = response.json()
                self.assertEqual(data["weighted_coverage_percent"], 11.01)
                self.assertEqual(data["depth_results"][0]["meets_target"], meets_target)

    def test_reject_incomplete_review_and_unknown_id(self):
        for payload in (
            {"selected_ids": [], "curriculum_levels": {}, "review_complete": False},
            {"selected_ids": ["unknown"], "curriculum_levels": {"unknown": 4}, "review_complete": True},
        ):
            with self.subTest(payload=payload):
                self.assertEqual(self.client.post("/api/evaluate", json=payload).status_code, 422)

    def test_reject_missing_extra_and_invalid_levels(self):
        for levels in (
            {}, {"2.A.1.a": 4, "2.A.2.a": 4}, {"2.A.1.a": 4, "unknown": 4},
            *({"2.A.1.a": value} for value in (-0.01, 7.01, 4.123, "", True, None)),
        ):
            with self.subTest(levels=levels):
                response = self.client.post("/api/evaluate", json={
                    "selected_ids": ["2.A.1.a"], "curriculum_levels": levels, "review_complete": True,
                })
                self.assertEqual(response.status_code, 422)
