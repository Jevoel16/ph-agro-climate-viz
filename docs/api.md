# API

FastAPI app in `api/main.py`. It reads the JSON files in `api/data` once at startup and answers GET requests from them. Locally it runs on port 4113:

```sh
pip install -r api/requirements.txt
uvicorn main:app --app-dir api --port 4113
```

Every route lives under `/api`, the same path it has on Vercel, where the site and API share one domain. In local dev, `next dev` on port 4112 forwards `/api/*` to uvicorn, so the site never calls another origin and the API needs no CORS.

Errors always look like this, with status 404 for an unknown province or route and 422 for a bad parameter:

```json
{ "error": { "code": "not_found", "message": "No province named 'Atlantis'." } }
```

## GET /api/health
```json
{ "status": "ok", "trained": "2026-12-09" }
```

## GET /api/run
Training date, number of seeds, reference seed, row count and test years.
```json
{ "trained": "2026-12-09", "seeds": 100, "reference_seed": 42, "rows": 320, "test_years": [2023, 2024] }
```

## GET /api/provinces
```json
[{ "province": "Isabela", "region": "Cagayan Valley", "island_group": "Luzon", "lat": 16.88, "lon": 121.6 }]
```

## GET /api/panel?province=Isabela&crop=Corn
Both parameters are optional. `crop` is `Palay` or `Corn`.
```json
[{ "province": "Isabela", "crop": "Corn", "year": 2015, "yield_t_ha": 4.33, "production_t": 1118942.0,
   "area_ha": 258424.0, "rain_annual_mm": 2425.7, "rain_wet_mm": 1218.1, "tmean_c": 25.36,
   "et0_annual_mm": 1295.44, "island_group": "Luzon" }]
```

## GET /api/monthly?province=Isabela
120 rows, one per month from 2015 to 2024.
```json
[{ "province": "Isabela", "year": 2015, "month": 1, "rain_mm": 159.6, "tmean_c": 21.135, "et0_mm": 65.87 }]
```

## GET /api/correlation
Pearson r over the 160 province-years, in the order of `variables`.
```json
{ "variables": [{ "key": "rain_annual_mm", "label": "Annual rainfall" }], "matrix": [[1.0, 0.93]], "n": 160 }
```

## GET /api/model
Everything from training: per crop the best model, metrics for all four models (mean and SD over the seeds), mean test-year predictions and permutation importance of the seed 42 model.
```json
{ "crops": { "Palay": { "best": "forest", "train_rows": 128, "test_rows": 32,
  "metrics": [{ "model": "forest", "name": "Random forest", "mae": 0.157, "mae_sd": 0.002,
    "rmse": 0.189, "rmse_sd": 0.003, "r2": 0.941, "r2_sd": 0.002 }],
  "predictions": [{ "province": "Isabela", "year": 2023, "actual": 4.9, "baseline": 4.6, "forest": 4.8 }],
  "importance": [{ "feature": "soil_soc_gkg", "label": "Organic carbon", "mean": 0.4273, "std": 0.05 }] } },
  "seeds": 100, "reference_seed": 42, "test_years": [2023, 2024], "features": [], "model_names": {} }
```

## GET /api/whatif/grid
```json
{ "rain_steps": [-30, -20, -10, 0, 10, 20, 30], "temp_steps": [0.0, 0.5, 1.0, 1.5, 2.0] }
```

## GET /api/whatif?province=Isabela&crop=Palay&rain_pct=-20&temp_delta=1
`rain_pct` and `temp_delta` must be values from `/whatif/grid`.
```json
{ "province": "Isabela", "crop": "Palay", "rain_pct": -20, "temp_delta": 1.0, "predicted": 4.589,
  "unchanged": 4.599, "change": -0.01, "actual_mean": 4.706, "base_rain_mm": 2689.0,
  "base_tmean_c": 25.93, "model": "forest" }
```
