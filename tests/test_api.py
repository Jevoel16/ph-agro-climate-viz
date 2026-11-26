import re
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "api"))
import main  # noqa: E402


class PanelTest(unittest.TestCase):
    def test_filters_by_province_and_crop(self):
        rows = main.panel_rows("Isabela", "Corn")
        self.assertEqual(len(rows), 10)
        self.assertTrue(all(r["province"] == "Isabela" and r["crop"] == "Corn" for r in rows))

    def test_no_filter_returns_every_row(self):
        self.assertEqual(len(main.panel_rows()), 320)

    def test_unknown_province_is_not_found(self):
        with self.assertRaises(main.NotFound):
            main.panel_rows("Atlantis")

    def test_unknown_crop_is_invalid(self):
        with self.assertRaises(main.Invalid):
            main.panel_rows(crop="Wheat")


class MonthlyTest(unittest.TestCase):
    def test_ten_years_of_months(self):
        self.assertEqual(len(main.monthly_rows("Isabela")), 120)


class WhatIfTest(unittest.TestCase):
    def test_unchanged_scenario_has_zero_change(self):
        cell = main.whatif_cell("Isabela", "Palay", 0, 0.0)
        self.assertEqual(cell["change"], 0)
        self.assertEqual(cell["predicted"], cell["unchanged"])

    def test_reads_the_matching_grid_cell(self):
        cell = main.whatif_cell("Isabela", "Palay", -30, 2.0)
        grid = main.WHATIF["cells"]["Isabela|Palay"]["grid"]
        self.assertEqual(cell["predicted"], grid[0][-1])

    def test_rejects_a_step_not_in_the_grid(self):
        with self.assertRaises(main.Invalid):
            main.whatif_cell("Isabela", "Palay", 15, 0.0)
        with self.assertRaises(main.Invalid):
            main.whatif_cell("Isabela", "Palay", 0, 0.7)


class CorsTest(unittest.TestCase):
    def test_local_default_has_no_pattern(self):
        settings = main.cors_settings({})
        self.assertEqual(settings["allow_origins"], ["http://localhost:4112"])
        self.assertIsNone(settings["allow_origin_regex"])

    def test_pattern_matches_previews_but_not_other_sites(self):
        pattern = main.cors_settings({"ALLOWED_ORIGIN_REGEX": r"https://ph-agro-climate-viz-.*\.vercel\.app"})["allow_origin_regex"]
        self.assertTrue(re.fullmatch(pattern, "https://ph-agro-climate-viz-git-main-jevoel16.vercel.app"))
        self.assertIsNone(re.fullmatch(pattern, "https://ph-agro-climate-viz-x.vercel.app.evil.com"))


if __name__ == "__main__":
    unittest.main()
