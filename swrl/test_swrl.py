"""Uji aturan SWRL pada data contoh ontologi.

Jalankan dari akar proyek:

    python swrl/test_swrl.py

Uji ini memakai Pellet (melalui owlready2) dan membutuhkan Java.
"""

from __future__ import annotations

import unittest
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))

from run_swrl import run_swrl  # noqa: E402


class SwrlInferenceTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.inferred = run_swrl()

    def names(self, class_name: str) -> set[str]:
        return {
            iri.rsplit("#", 1)[-1]
            for iri in self.inferred[class_name]
        }

    def test_depth_gap_for_reading_comprehension(self) -> None:
        # level course 4.0 < Level O*NET 4.62
        self.assertIn("cov-ds-reading", self.names("DepthGap"))
        self.assertNotIn("cov-ds-reading", self.names("MeetsDepthRequirement"))

    def test_meets_depth_for_critical_thinking(self) -> None:
        # level course 5.0 >= Level O*NET 4.62
        self.assertIn("cov-ds-critical", self.names("MeetsDepthRequirement"))
        self.assertNotIn("cov-ds-critical", self.names("DepthGap"))

    def test_critical_gap_for_high_importance_not_found(self) -> None:
        # Mathematics: notFound, Importance 4.38 >= 4.0
        self.assertIn("cov-ds-math", self.names("CriticalGap"))

    def test_course_addresses_critical_competency(self) -> None:
        # Critical Thinking: confirmed, Importance 4.25 >= 4.0
        self.assertIn("course-contoh-data-science", self.names("AddressesCriticalCompetency"))

    def test_only_expected_individuals_are_inferred(self) -> None:
        self.assertEqual(self.names("DepthGap"), {"cov-ds-reading"})
        self.assertEqual(self.names("MeetsDepthRequirement"), {"cov-ds-critical"})
        self.assertEqual(self.names("CriticalGap"), {"cov-ds-math"})
        self.assertEqual(
            self.names("AddressesCriticalCompetency"),
            {"course-contoh-data-science"},
        )


if __name__ == "__main__":
    unittest.main(verbosity=2)
