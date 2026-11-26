"""Train the yield models once and write every result the API serves to api/data/."""
import json
from datetime import date
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import GradientBoostingRegressor, RandomForestRegressor
from sklearn.inspection import permutation_importance
from sklearn.linear_model import Ridge
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
OUT = ROOT / "api" / "data"
ARTIFACTS = Path(__file__).resolve().parent / "artifacts"

SEED = 42
TEST_YEARS = (2023, 2024)
RAIN_STEPS = [-30, -20, -10, 0, 10, 20, 30]
TEMP_STEPS = [0.0, 0.5, 1.0, 1.5, 2.0]

WEATHER = ["rain_annual_mm", "rain_wet_mm", "tmean_c", "tmax_c", "et0_annual_mm",
           "radiation_mj", "rh_pct", "soil_moisture"]
SOIL = ["soil_ph", "soil_clay_pct", "soil_sand_pct", "soil_soc_gkg", "soil_cec", "soil_n_gkg", "soil_bdod"]
FEATURES = WEATHER + SOIL

# Same labels as python/charts.py so the site and the PNGs use one vocabulary
LABELS = {
    "rain_annual_mm": "Annual rainfall", "rain_wet_mm": "Wet-season rainfall", "tmean_c": "Mean temp",
    "tmax_c": "Max temp", "et0_annual_mm": "Ref. evapotranspiration", "radiation_mj": "Solar radiation",
    "rh_pct": "Relative humidity", "soil_moisture": "Soil moisture", "soil_ph": "Soil pH",
    "soil_clay_pct": "Clay", "soil_sand_pct": "Sand", "soil_soc_gkg": "Organic carbon",
    "soil_cec": "CEC", "soil_n_gkg": "Nitrogen", "soil_bdod": "Bulk density",
    "palay_yield": "Palay yield", "corn_yield": "Corn yield",
}
CORR_COLS = ["rain_annual_mm", "rain_wet_mm", "tmean_c", "et0_annual_mm", "radiation_mj", "rh_pct",
             "soil_moisture", "soil_ph", "soil_clay_pct", "soil_soc_gkg", "soil_cec", "palay_yield", "corn_yield"]

MODEL_NAMES = {
    "baseline": "Province average",
    "ridge": "Ridge regression",
    "forest": "Random forest",
    "boosting": "Gradient boosting",
}


def time_split(panel, test_years=TEST_YEARS):
    is_test = panel["year"].isin(test_years)
    return panel[~is_test], panel[is_test]


def scores(actual, predicted):
    return {
        "mae": round(float(mean_absolute_error(actual, predicted)), 3),
        "rmse": round(float(np.sqrt(mean_squared_error(actual, predicted))), 3),
        "r2": round(float(r2_score(actual, predicted)), 3),
    }


def make_models():
    return {
        "ridge": make_pipeline(StandardScaler(), Ridge(alpha=1.0)),
        "forest": RandomForestRegressor(n_estimators=400, min_samples_leaf=2, random_state=SEED),
        "boosting": GradientBoostingRegressor(n_estimators=300, learning_rate=0.05, max_depth=2,
                                              random_state=SEED),
    }


def baseline_predict(train, rows):
    means = train.groupby("province")["yield_t_ha"].mean()
    return rows["province"].map(means).to_numpy()


def whatif_rows(climate, rain_steps=RAIN_STEPS, temp_steps=TEMP_STEPS):
    """One feature row per (rain %, temp delta) pair, applied to a province's mean climate."""
    rows = []
    for rain in rain_steps:
        for temp in temp_steps:
            row = climate.copy()
            row["rain_annual_mm"] *= 1 + rain / 100
            row["rain_wet_mm"] *= 1 + rain / 100
            row["tmean_c"] += temp
            row["tmax_c"] += temp
            rows.append(row)
    return pd.DataFrame(rows)[FEATURES]


def train_crop(panel):
    """Fit every model on one crop. Returns metrics, test predictions, the best model and its name."""
    train, test = time_split(panel)
    results = {"baseline": scores(test["yield_t_ha"], baseline_predict(train, test))}
    predictions = {"baseline": baseline_predict(train, test)}
    fitted = {}
    for key, model in make_models().items():
        model.fit(train[FEATURES], train["yield_t_ha"])
        predictions[key] = model.predict(test[FEATURES])
        results[key] = scores(test["yield_t_ha"], predictions[key])
        fitted[key] = model
    best = min(fitted, key=lambda k: results[k]["rmse"])
    return results, predictions, fitted[best], best, test


def r3(values):
    return [round(float(v), 3) for v in values]


def build(panel, province_year, monthly, provinces):
    model_out = {"crops": {}}
    whatif = {"rain_steps": RAIN_STEPS, "temp_steps": TEMP_STEPS, "cells": {}}
    models = {}

    for crop, rows in panel.groupby("crop"):
        rows = rows.sort_values(["province", "year"])
        results, predictions, best_model, best, test = train_crop(rows)
        models[crop] = best_model

        importance = permutation_importance(best_model, test[FEATURES], test["yield_t_ha"],
                                            n_repeats=20, random_state=SEED)
        ranked = sorted(zip(FEATURES, importance.importances_mean, importance.importances_std),
                        key=lambda item: item[1], reverse=True)

        model_out["crops"][crop] = {
            "best": best,
            "train_rows": int((~rows["year"].isin(TEST_YEARS)).sum()),
            "test_rows": len(test),
            "metrics": [{"model": k, "name": MODEL_NAMES[k], **v} for k, v in results.items()],
            "predictions": [
                {"province": p, "year": int(y), "actual": round(float(a), 3),
                 **{k: round(float(predictions[k][i]), 3) for k in predictions}}
                for i, (p, y, a) in enumerate(zip(test["province"], test["year"], test["yield_t_ha"]))
            ],
            "importance": [{"feature": f, "label": LABELS[f], "mean": round(float(m), 4), "std": round(float(s), 4)}
                           for f, m, s in ranked],
        }

        for province, prov_rows in rows.groupby("province"):
            climate = prov_rows[FEATURES].mean()
            grid = best_model.predict(whatif_rows(climate))
            whatif["cells"][f"{province}|{crop}"] = {
                "actual_mean": round(float(prov_rows["yield_t_ha"].mean()), 3),
                "base_rain_mm": round(float(climate["rain_annual_mm"]), 1),
                "base_tmean_c": round(float(climate["tmean_c"]), 2),
                "grid": [r3(grid[i * len(TEMP_STEPS):(i + 1) * len(TEMP_STEPS)]) for i in range(len(RAIN_STEPS))],
            }

    model_out.update({
        "seed": SEED,
        "test_years": list(TEST_YEARS),
        "features": [{"key": f, "label": LABELS[f]} for f in FEATURES],
        "model_names": MODEL_NAMES,
    })

    corr = province_year[CORR_COLS].corr()
    explorer = {
        "provinces": provinces[["province", "region", "island_group", "lat", "lon"]].to_dict("records"),
        "panel": panel[["province", "crop", "year", "yield_t_ha", "production_t", "area_ha",
                        "rain_annual_mm", "rain_wet_mm", "tmean_c", "et0_annual_mm", "island_group"]]
        .sort_values(["province", "crop", "year"]).to_dict("records"),
        "monthly": monthly[["province", "year", "month", "rain_mm", "tmean_c", "et0_mm"]].to_dict("records"),
        "correlation": {
            "variables": [{"key": c, "label": LABELS[c]} for c in CORR_COLS],
            "matrix": [r3(row) for row in corr.to_numpy()],
            "n": len(province_year),
        },
    }
    return explorer, model_out, whatif, models


def write_json(path, payload):
    path.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")


def main():
    panel = pd.read_csv(DATA / "processed" / "crop_panel.csv")
    province_year = pd.read_csv(DATA / "processed" / "province_year.csv")
    monthly = pd.read_csv(DATA / "processed" / "monthly_weather.csv")
    provinces = pd.read_csv(DATA / "provinces.csv")

    explorer, model_out, whatif, models = build(panel, province_year, monthly, provinces)

    OUT.mkdir(parents=True, exist_ok=True)
    ARTIFACTS.mkdir(parents=True, exist_ok=True)
    write_json(OUT / "explorer.json", explorer)
    write_json(OUT / "model.json", model_out)
    write_json(OUT / "whatif.json", whatif)
    write_json(OUT / "run.json", {"trained": date.today().isoformat(), "seed": SEED,
                                  "rows": len(panel), "test_years": list(TEST_YEARS)})
    joblib.dump(models, ARTIFACTS / "models.joblib")

    for crop, info in model_out["crops"].items():
        best = next(m for m in info["metrics"] if m["model"] == info["best"])
        print(f"{crop}: best {info['best']} (RMSE {best['rmse']}, R2 {best['r2']})")


if __name__ == "__main__":
    main()
