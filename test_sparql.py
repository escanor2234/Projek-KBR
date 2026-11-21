import unittest

from fastapi.testclient import TestClient

from src.main import app


class SparqlFusekiTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.client = cls.enterClassContext(TestClient(app))
        cls.status = cls.client.get("/api/sparql/status").json()
        if not cls.status.get("online"):
            raise unittest.SkipTest("Fuseki tidak berjalan di " + cls.status.get("url", "?"))

    def test_catalog(self):
        data = self.client.get("/api/sparql/queries").json()
        names = {query["name"] for query in data["queries"]}
        self.assertEqual(
            names,
            {
                "occupations", "competencies", "tasks", "task_frequency",
                "workstyles", "workcontexts", "software", "gaps", "depth",
            },
        )
        self.assertTrue(any("SELECT" in query["query"] for query in data["queries"]))

    def test_competencies_for_data_scientists(self):
        response = self.client.get(
            "/api/sparql/run",
            params={"name": "competencies", "occupation": "15-2051.00"},
        )
        self.assertEqual(response.status_code, 200)
        data = response.json()
        self.assertEqual(data["rowCount"], 161)
        self.assertEqual(data["variables"], ["occCode", "elementId", "label", "kind", "im", "lv"])
        self.assertIn("VALUES ?occCode", data["query"])
        rows = [dict(zip(data["variables"], row)) for row in data["rows"]]
        mathematics = next(row for row in rows if row["elementId"] == "2.A.1.e" and row["kind"] == "essential")
        self.assertEqual(mathematics["label"], "Mathematics")
        self.assertEqual(float(mathematics["im"]), 4.38)
        self.assertEqual(float(mathematics["lv"]), 5.0)

    def test_occupations_and_gaps(self):
        occupations = self.client.get("/api/sparql/run", params={"name": "occupations"}).json()
        self.assertEqual(occupations["rowCount"], 40)

        gaps = self.client.get(
            "/api/sparql/run",
            params={"name": "gaps", "occupation": "15-2051.00"},
        ).json()
        self.assertGreater(gaps["rowCount"], 0)
        rows = [dict(zip(gaps["variables"], row)) for row in gaps["rows"]]
        self.assertTrue(all(float(row["im"]) >= 4.0 for row in rows))
        self.assertEqual(rows[0]["label"], "Analyzing Data or Information")

    def test_tasks_workstyles_and_contexts(self):
        tasks = self.client.get(
            "/api/sparql/run",
            params={"name": "tasks", "occupation": "15-2051.00"},
        ).json()
        self.assertEqual(tasks["rowCount"], 16)
        self.assertIn("im", tasks["variables"])

        workstyles = self.client.get(
            "/api/sparql/run",
            params={"name": "workstyles", "occupation": "15-2051.00"},
        ).json()
        self.assertEqual(workstyles["rowCount"], 21)

        contexts = self.client.get(
            "/api/sparql/run",
            params={"name": "workcontexts", "occupation": "15-2051.00"},
        ).json()
        self.assertEqual(contexts["rowCount"], 55)

    def test_invalid_query(self):
        response = self.client.get("/api/sparql/run", params={"name": "tidak-ada"})
        self.assertEqual(response.status_code, 503)

    def test_frontend_root(self):
        html = self.client.get("/").text
        self.assertIn('<div id="root">', html)
        self.assertIn("/static/assets/", html)


if __name__ == "__main__":
    unittest.main(verbosity=2)
