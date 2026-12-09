import sys
import unittest
from pathlib import Path

import numpy as np
import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "ml"))
import train  # noqa: E402


def panel_rows():
    rows = []
    for province, level in [("A", 3.0), ("B", 5.0)]:
        for year in range(2015, 2025):
            rows.append({"province": province, "year": year, "yield_t_ha": level + (year - 2015) * 0.1})
    return pd.DataFrame(rows)


class TimeSplitTest(unittest.TestCase):
    def test_holds_out_the_last_two_years(self):
        train_rows, test_rows = train.time_split(panel_rows())
        self.assertEqual(sorted(test_rows["year"].unique()), [2023, 2024])
        self.assertEqual(train_rows["year"].max(), 2022)
        self.assertEqual(len(train_rows) + len(test_rows), 20)


class BaselineTest(unittest.TestCase):
    def test_predicts_each_province_training_mean(self):
        train_rows, test_rows = train.time_split(panel_rows())
        predicted = train.baseline_predict(train_rows, test_rows)
        self.assertAlmostEqual(predicted[0], 3.35)
        self.assertAlmostEqual(predicted[-1], 5.35)


class ScoresTest(unittest.TestCase):
    def test_perfect_prediction(self):
        self.assertEqual(train.scores([1, 2, 3], [1, 2, 3]), {"mae": 0.0, "rmse": 0.0, "r2": 1.0})

    def test_constant_error(self):
        result = train.scores([1, 2, 3], [2, 3, 4])
        self.assertEqual(result["mae"], 1.0)
        self.assertEqual(result["rmse"], 1.0)


class SummarizeTest(unittest.TestCase):
    def test_mean_and_sd_across_runs(self):
        runs = [{"mae": 1.0, "rmse": 2.0, "r2": 0.5}, {"mae": 3.0, "rmse": 4.0, "r2": 0.7}]
        self.assertEqual(train.summarize(runs), {"mae": 2.0, "mae_sd": 1.0, "rmse": 3.0, "rmse_sd": 1.0,
                                                 "r2": 0.6, "r2_sd": 0.1})

    def test_single_run_has_no_spread(self):
        result = train.summarize([{"mae": 1.0, "rmse": 2.0, "r2": 0.5}])
        self.assertEqual((result["mae_sd"], result["rmse_sd"], result["r2_sd"]), (0.0, 0.0, 0.0))


class TrainCropTest(unittest.TestCase):
    def test_only_seeded_models_vary_across_seeds(self):
        rows = panel_rows()
        rng = np.random.default_rng(0)
        for feature in train.FEATURES:
            rows[feature] = rng.normal(size=len(rows))
        results, predictions, best_models, best, test = train.train_crop(rows, seeds=[1, 2, 3])
        self.assertEqual(results["baseline"]["rmse_sd"], 0.0)
        self.assertEqual(results["ridge"]["rmse_sd"], 0.0)
        self.assertIn(best, ("ridge", "forest", "boosting"))
        self.assertEqual(len(predictions["forest"]), len(test))
        if best in train.SEEDED:
            self.assertEqual(sorted(best_models), [1, 2, 3])


class WhatIfRowsTest(unittest.TestCase):
    def test_scales_rain_and_shifts_temperature(self):
        climate = pd.Series({f: 1.0 for f in train.FEATURES})
        climate["rain_annual_mm"] = 2000.0
        climate["tmean_c"] = 27.0
        rows = train.whatif_rows(climate, rain_steps=[-10, 20], temp_steps=[0.0, 1.5])
        self.assertEqual(len(rows), 4)
        self.assertEqual(list(rows["rain_annual_mm"]), [1800.0, 1800.0, 2400.0, 2400.0])
        self.assertEqual(list(rows["tmean_c"]), [27.0, 28.5, 27.0, 28.5])
        self.assertEqual(list(rows.columns), train.FEATURES)


if __name__ == "__main__":
    unittest.main()
