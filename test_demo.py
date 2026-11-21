import unittest

from fastapi.testclient import TestClient

from src.main import app


class CoverageDemoTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = cls.enterClassContext(TestClient(app))
        cls.occupation = "15-2051.00"
        cls.competencies = cls.client.get(
            f"/api/competencies?occupation={cls.occupation}"
        ).json()["competencies"]
        cls.by_id = {row["id"]: row for row in cls.competencies}
        cls.total_importance = sum(row["importance"] for row in cls.competencies)

    def test_frontend_and_occupations(self):
        html = self.client.get("/").text
        self.assertIn('<div id="root">', html)
        self.assertIn("/static/assets/", html)
        import re
        asset = re.search(r'src="(/static/assets/[^"]+\.js)"', html)
        self.assertIsNotNone(asset)
        self.assertEqual(self.client.get(asset.group(1)).status_code, 200)

        payload = self.client.get("/api/occupations").json()
        self.assertEqual(payload["meta"]["occupationCount"], 40)
        self.assertEqual(len(payload["occupations"]), 40)
        self.assertIn("15-2051.00", {row["code"] for row in payload["occupations"]})

    def test_competencies_cover_five_kinds(self):
        data = self.client.get(f"/api/competencies?occupation={self.occupation}").json()
        self.assertEqual(data["occupation"]["label"], "Data Scientists")
        self.assertEqual(len(data["competencies"]), 161)
        self.assertEqual(
            {row["kind"] for row in data["competencies"]},
            {"essential", "transferable", "knowledge", "ability", "activity"},
        )
        self.assertEqual(data["competencies"][0]["kind"], "essential")
        self.assertEqual(self.by_id["2.A.1.a"]["importance"], 3.88)
        self.assertEqual(self.by_id["2.A.1.a"]["required_level"], 4.62)
        self.assertEqual([a["level"] for a in self.by_id["2.A.1.a"]["anchors"]], [2, 4, 6])
        self.assertEqual(len(data["tasks"]), 16)
        self.assertEqual(len(data["workstyles"]), 21)
        self.assertEqual(len(data["workcontexts"]), 55)
        self.assertEqual(len(data["software"]), 87)
        self.assertEqual(data["tasks"][0]["importance"], 4.33)
        self.assertTrue(any(tool["hot"] for tool in data["software"]))

    def test_evaluate_reading_and_critical_thinking(self):
        response = self.client.post("/api/evaluate", json={
            "occupation": self.occupation,
            "selected_ids": ["2.A.1.a", "2.A.2.a"],
            "curriculum_levels": {"2.A.1.a": 3, "2.A.2.a": 7},
            "review_complete": True,
        })
        self.assertEqual(response.status_code, 200)
        data = response.json()
        expected_importance = 3.88 + 4.25
        self.assertEqual(data["selected_count"], 2)
        self.assertEqual(data["total_count"], 161)
        self.assertEqual(data["selected_importance"], round(expected_importance, 2))
        self.assertAlmostEqual(
            data["weighted_coverage_percent"],
            round(100 * expected_importance / self.total_importance, 2),
        )
        self.assertAlmostEqual(
            data["unweighted_coverage_percent"],
            round(100 * 2 / 161, 2),
        )
        self.assertEqual(len(data["gaps"]), 159)
        self.assertEqual(
            [row["importance"] for row in data["gaps"]],
            sorted((row["importance"] for row in data["gaps"]), reverse=True),
        )
        essential_gaps = [row for row in data["gaps"] if row["kind"] == "essential"]
        self.assertEqual(essential_gaps[0]["label"], "Mathematics")
        self.assertGreater(len(data["critical_gaps"]), 0)

        depth = {row["id"]: row for row in data["depth_results"]}
        self.assertEqual(depth["2.A.1.a"]["shortfall"], 1.62)
        self.assertFalse(depth["2.A.1.a"]["meets_target"])
        self.assertTrue(depth["2.A.2.a"]["meets_target"])
        self.assertEqual(data["swrl"], {
            "MeetsDepthRequirement": 1,
            "DepthGap": 1,
            "CriticalGap": len(data["critical_gaps"]),
        })
        kinds = {row["key"]: row for row in data["by_kind"]}
        self.assertEqual(kinds["essential"]["selected"], 2)
        self.assertEqual(kinds["essential"]["total"], 10)

    def test_empty_all_and_duplicate_selection(self):
        empty = self.client.post("/api/evaluate", json={
            "occupation": self.occupation,
            "selected_ids": [],
            "curriculum_levels": {},
            "review_complete": True,
        }).json()
        self.assertEqual(empty["weighted_coverage_percent"], 0)
        self.assertEqual(empty["unweighted_coverage_percent"], 0)
        self.assertEqual(empty["depth_results"], [])

        all_ids = [row["id"] for row in self.competencies]
        full = self.client.post("/api/evaluate", json={
            "occupation": self.occupation,
            "selected_ids": all_ids,
            "curriculum_levels": {row["id"]: 0 for row in self.competencies},
            "review_complete": True,
        }).json()
        self.assertEqual(full["weighted_coverage_percent"], 100)
        self.assertEqual(full["unweighted_coverage_percent"], 100)
        self.assertEqual(full["selected_count"], 161)

        duplicate = self.client.post("/api/evaluate", json={
            "occupation": self.occupation,
            "selected_ids": ["2.A.1.a", "2.A.1.a"],
            "curriculum_levels": {"2.A.1.a": 4},
            "review_complete": True,
        }).json()
        self.assertEqual(duplicate["selected_count"], 1)
        self.assertEqual(len(duplicate["depth_results"]), 1)

    def test_reject_incomplete_review_and_unknown_values(self):
        cases = (
            {"occupation": self.occupation, "selected_ids": [], "curriculum_levels": {}, "review_complete": False},
            {"occupation": "00-0000.00", "selected_ids": [], "curriculum_levels": {}, "review_complete": True},
            {"occupation": self.occupation, "selected_ids": ["unknown"], "curriculum_levels": {"unknown": 4}, "review_complete": True},
            {"occupation": self.occupation, "selected_ids": ["2.A.1.a"], "curriculum_levels": {}, "review_complete": True},
            {"occupation": self.occupation, "selected_ids": ["2.A.1.a"], "curriculum_levels": {"2.A.1.a": 4, "2.A.2.a": 4}, "review_complete": True},
        )
        for payload in cases:
            with self.subTest(payload=payload):
                self.assertIn(
                    self.client.post("/api/evaluate", json=payload).status_code,
                    (404, 422),
                )

    def test_reject_invalid_levels(self):
        for value in (-0.01, 7.01, 4.123, "", True, None):
            with self.subTest(value=value):
                response = self.client.post("/api/evaluate", json={
                    "occupation": self.occupation,
                    "selected_ids": ["2.A.1.a"],
                    "curriculum_levels": {"2.A.1.a": value},
                    "review_complete": True,
                })
                self.assertEqual(response.status_code, 422)

    def test_swrl_sample(self):
        data = self.client.get("/api/swrl").json()
        self.assertTrue(data["available"])
        self.assertEqual(data["course"]["individual"], "course-contoh-data-science")
        self.assertEqual(data["target"]["code"], "15-2051.00")
        self.assertEqual(len(data["rules"]), 4)
        types = {row["label"]: row["type"] for row in data["results"]}
        self.assertEqual(types["Reading Comprehension"], "DepthGap")
        self.assertEqual(types["Critical Thinking"], "MeetsDepthRequirement")
        self.assertEqual(types["Mathematics"], "CriticalGap")

    def test_support_elements(self):
        response = self.client.post("/api/evaluate", json={
            "occupation": self.occupation,
            "selected_ids": [],
            "curriculum_levels": {},
            "covered_ids": ["task-21823", "1.D.3.c", "sw-amazon-web-services-aws-software"],
            "review_complete": True,
        })
        self.assertEqual(response.status_code, 200)
        support = {row["key"]: row for row in response.json()["support"]}
        self.assertEqual(support["task"]["covered"], 1)
        self.assertEqual(support["task"]["total"], 16)
        self.assertEqual(support["workstyle"]["covered"], 1)
        self.assertEqual(support["workcontext"]["covered"], 0)
        self.assertEqual(support["software"]["covered"], 1)

        unknown = self.client.post("/api/evaluate", json={
            "occupation": self.occupation,
            "selected_ids": [],
            "curriculum_levels": {},
            "covered_ids": ["tidak-ada"],
            "review_complete": True,
        })
        self.assertEqual(unknown.status_code, 422)


if __name__ == "__main__":
    unittest.main(verbosity=2)
