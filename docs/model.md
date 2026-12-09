# Yield model (ITD105)

`ml/train.py` predicts palay and corn yield (t/ha) for a province and year from that year's weather and the province's soil. It runs once by hand and writes everything the site shows to `api/data/`. The API and the site only read those files.

## Data
- Input: `data/processed/crop_panel.csv`, 320 rows (16 provinces, 2 crops, 2015–2024).
- Features: 8 weather columns (annual and wet-season rain, mean and max temperature, reference evapotranspiration, solar radiation, humidity, soil moisture) and 7 soil columns from SoilGrids.
- The 5 Nueva Ecija palay rows flagged `yield_outlier` stay in. They are real PSA figures, not entry errors.

## Split
Train on 2015–2022, test on 2023–2024. A random split would let the model see a province's later years while testing on its earlier ones, which overstates accuracy for a forecast.

## Models
One set per crop, 128 training rows and 32 test rows each.

| Key | Model | Why |
| --- | --- | --- |
| `baseline` | Province average of the training years | The bar every model has to beat |
| `ridge` | Standardized ridge regression | Linear reference |
| `forest` | Random forest, 400 trees | Handles non-linear effects with little tuning |
| `boosting` | Gradient boosting, depth 2 | A second tree method to compare |

## Seeds
The random forest and gradient boosting start from a random seed, so a single run can land a little better or worse by chance. Each is trained 100 times (seeds 0–99) and every score is the mean over those runs, with the standard deviation next to it. Test-year predictions and the what-if grid are the mean of the 100 models' predictions. The baseline and ridge have no randomness, so they run once and their SD is 0.

Permutation importance runs on the seed 42 model only (20 shuffles). Repeating it for all 100 models would take far longer and the top features are the same.

The best model by mean test RMSE drives the importance chart and the what-if grid. The baseline is left out of that choice because it ignores weather, so it can't answer a what-if.

## Results (mean ± SD over 100 seeds)

| Crop | Baseline RMSE | Best model | Best RMSE | Best R² |
| --- | --- | --- | --- | --- |
| Palay | 0.275 | Random forest | 0.189 ± 0.003 | 0.941 ± 0.002 |
| Corn | 0.390 | Random forest | 0.398 ± 0.003 | 0.929 ± 0.001 |

For palay, the forest cuts the baseline error by about a third. For corn, no model beats the province average. Permutation importance puts organic carbon and sand on top for both crops. With seed 42 alone the scores were 0.190 and 0.394, inside the spread above, so that run was not unusually lucky. Soil is fixed per province, so it mostly tells the model which province it is looking at; weather moves yield much less within a province over ten years.

## What-if grid
For each province and crop, the province's mean climate is shifted by rain −30% to +30% (10% steps) and temperature +0 to +2 °C (0.5 °C steps), and the best model predicts each of the 35 cells. Trees can't extrapolate, so beyond the rainfall and temperature seen in training the predictions flatten out. Read them as "what the model learned", not a climate projection.

## Output files
| File | Contents |
| --- | --- |
| `api/data/model.json` | Metrics, test-year predictions and feature importance per crop |
| `api/data/whatif.json` | The precomputed what-if grid |
| `api/data/explorer.json` | Provinces, the crop panel, monthly weather and the correlation matrix for the explorer |
| `api/data/run.json` | Training date, seeds and row count |
| `ml/artifacts/models.joblib` | The fitted best models (not committed, rebuilt by the script) |

Running the script twice gives the same JSON, since every run uses a fixed seed. It takes about 2 minutes.
