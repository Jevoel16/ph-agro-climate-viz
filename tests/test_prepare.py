import sys
import unittest
from pathlib import Path

import pandas as pd

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))
import prepare_data as prep  # noqa: E402

PROVINCES = pd.DataFrame({
    "province": ["Maguindanao", "Negros Occidental"],
    "psa_name": ["Maguindanao", "Negros Occidental"],
})


def psa_row(geo, year, measure, value, crop="Palay"):
    return {"geolocation": geo, "crop": crop, "year": year, "measure": measure, "value": value}


class CleanPsaTest(unittest.TestCase):
    def test_merges_maguindanao_split_and_footnoted_names(self):
        raw = pd.DataFrame([
            psa_row("....Maguindanao del Sur", 2023, "production_t", 600.0),
            psa_row("....Maguindanao del Sur", 2023, "area_ha", 150.0),
            psa_row("....Maguindanao del Norte", 2023, "production_t", None),
            psa_row("....Maguindanao del Norte", 2023, "area_ha", None),
            psa_row("....Maguindanao del Sur", 2024, "production_t", 300.0),
            psa_row("....Maguindanao del Sur", 2024, "area_ha", 100.0),
            psa_row("....Maguindanao del Norte", 2024, "production_t", 200.0),
            psa_row("....Maguindanao del Norte", 2024, "area_ha", 100.0),
            psa_row("....Negros Occidental a/", 2024, "production_t", 400.0),
            psa_row("....Negros Occidental a/", 2024, "area_ha", 100.0),
            psa_row("..REGION VI (WESTERN VISAYAS)", 2024, "production_t", 9999.0),
        ])
        out = prep.clean_psa(raw, PROVINCES).set_index(["province", "year"])
        self.assertEqual(out.loc[("Maguindanao", 2023), "production_t"], 600.0)
        self.assertEqual(out.loc[("Maguindanao", 2024), "production_t"], 500.0)
        self.assertEqual(out.loc[("Maguindanao", 2024), "yield_t_ha"], 2.5)
        self.assertEqual(out.loc[("Negros Occidental", 2024), "yield_t_ha"], 4.0)
        self.assertEqual(len(out), 3)

    def test_yield_is_missing_when_area_is_zero(self):
        result = prep.add_yield(pd.Series([10.0, 10.0]), pd.Series([4.0, 0.0]))
        self.assertEqual(result.iloc[0], 2.5)
        self.assertTrue(pd.isna(result.iloc[1]))


class SoilTest(unittest.TestCase):
    def test_converts_units_and_weights_by_depth(self):
        raw = pd.DataFrame({
            "province": ["A"] * 3,
            "property": ["phh2o"] * 3,
            "depth": ["0-5cm", "5-15cm", "15-30cm"],
            "mapped_value": [60, 60, 66],
            "d_factor": [10, 10, 10],
        })
        out = prep.convert_soil(raw)
        # (6.0*5 + 6.0*10 + 6.6*15) / 30
        self.assertAlmostEqual(out.loc[0, "soil_ph"], 6.3)

    def test_point_with_no_soil_data_stays_missing(self):
        raw = pd.DataFrame({
            "province": ["A"] * 3,
            "property": ["phh2o"] * 3,
            "depth": ["0-5cm", "5-15cm", "15-30cm"],
            "mapped_value": [None, None, None],
            "d_factor": [10, 10, 10],
        })
        self.assertTrue(pd.isna(prep.convert_soil(raw).loc[0, "soil_ph"]))


class WeatherTest(unittest.TestCase):
    def daily(self):
        dates = ["2020-01-01", "2020-01-02", "2020-06-01", "2020-11-30", "2020-12-01"]
        return pd.DataFrame({
            "province": ["A"] * 5,
            "date": dates,
            "precipitation_sum": [1.0, 2.0, 10.0, 20.0, 5.0],
            "temperature_2m_mean": [26.0, 28.0, 30.0, 30.0, 26.0],
            "temperature_2m_max": [30.0] * 5,
            "temperature_2m_min": [22.0] * 5,
            "et0_fao_evapotranspiration": [3.0] * 5,
            "shortwave_radiation_sum": [18.0] * 5,
            "relative_humidity_2m_mean": [80.0] * 5,
            "soil_moisture_0_to_7cm_mean": [0.3] * 5,
        })

    def test_monthly_sums_rain_and_averages_temperature(self):
        monthly = prep.monthly_weather(self.daily()).set_index("month")
        self.assertEqual(monthly.loc[1, "rain_mm"], 3.0)
        self.assertEqual(monthly.loc[1, "tmean_c"], 27.0)
        self.assertEqual(monthly.loc[1, "et0_mm"], 6.0)

    def test_annual_splits_out_wet_season_rain(self):
        annual = prep.annual_weather(prep.monthly_weather(self.daily()))
        self.assertEqual(annual.loc[0, "rain_annual_mm"], 38.0)
        self.assertEqual(annual.loc[0, "rain_wet_mm"], 30.0)


class OutlierTest(unittest.TestCase):
    def test_flags_only_values_beyond_iqr_fences(self):
        flags = prep.flag_iqr_outliers(pd.Series([4.0, 4.1, 4.2, 4.3, 4.4, 9.0]))
        self.assertEqual(flags.tolist(), [False, False, False, False, False, True])

    def test_zscore_has_zero_mean(self):
        z = prep.zscore(pd.DataFrame({"a": [1.0, 2.0, 3.0]}), ["a"])
        self.assertEqual(z["a"].tolist(), [-1.0, 0.0, 1.0])


if __name__ == "__main__":
    unittest.main()
