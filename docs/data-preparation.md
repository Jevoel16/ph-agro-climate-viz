# Data preparation

What was actually done to the data, in order. The scripts are `scripts/fetch_data.py` and `scripts/prepare_data.py`; the counts below are what `prepare_data.py` prints.

## Study provinces

The 16 provinces with the highest mean palay + corn production for 2015–2024 in PSA OpenSTAT. This list differs slightly from the concept paper's tentative list: Lanao del Sur and Pampanga ranked higher than Occidental Mindoro and Zamboanga del Sur, so they replaced them.

Each province is represented by one point in its main lowland cropland (`data/provinces.csv`), chosen by hand from the map. Two points were moved after the first fetch because SoilGrids returns no soil data there (built-up or masked land):

| Province | First point | Final point |
| --- | --- | --- |
| Isabela | 16.93, 121.77 (Cauayan) | 16.88, 121.60 |
| Sultan Kudarat | 6.63, 124.60 (Isulan) | 6.80, 124.60 |

Weather and soil for those two were fetched again at the new point, so all sources use the same coordinates.

## Acquisition

| File | Source | Rows |
| --- | --- | --- |
| `data/raw/openmeteo_daily.csv` | Open-Meteo Archive API, daily, 2015-01-01 to 2024-12-31 | 58,448 (16 × 3,653 days) |
| `data/raw/soilgrids.csv` | SoilGrids 2.0 point query, 8 properties × 3 depths | 384 (16 × 24) |
| `data/raw/psa_palay_corn.csv` | PSA OpenSTAT PXWeb API, tables 0012E4EVCP0 (production) and 0022E4EAHC0 (area harvested), annual | 4,360 (all regions and provinces) |

Each API was queried once and saved; nothing downstream calls an API. The fetch script waits between requests because of the rate limits, and it resumes from what is already saved if it stops partway.

## Cleaning

- **Missing values.** Weather: 0. Soil: 0 after moving the two points. PSA rows for the 16 provinces: 0 missing production or area after the merges below.
- **Duplicates.** Checked on province + date (weather) and province + crop + year (crops): 0 found.
- **PSA naming changes.**
  - Maguindanao was split into Maguindanao del Norte and del Sur in 2022. PSA reports the old province under "del Sur" for 2015–2023 and both halves from 2024, so the two are summed back into one Maguindanao.
  - Negros Occidental moved to the new Negros Island Region in 2024, and PSA lists that year under a footnoted name ("Negros Occidental a/"). The footnote marker is stripped so the series joins up. The 2024 corn area is about half of earlier years. Yield (production ÷ area) stays in line with earlier years (2.04 vs 2.27–2.30 t/ha), so it is kept and noted.
- **Outliers.** Yield values outside 1.5 × IQR, per crop, are flagged in `crop_panel.csv` (`yield_outlier`) and kept. There are 5 flagged rows, all Nueva Ecija palay from 2020 to 2024 (5.9–6.3 t/ha). They are real high yields from the country's most irrigated rice province, not errors.
- **Extreme soil value.** Maguindanao's organic carbon (104.7 g/kg, about 3× the next highest) is kept. Its point lies near the Liguasan Marsh, where organic-rich wetland soils are expected.

## Transformation

- **Soil units.** SoilGrids returns scaled integers; each is divided by its `d_factor` (pH ÷ 10, clay % ÷ 10, organic carbon g/kg ÷ 10, CEC ÷ 10, and so on). The three depths are combined into a 0–30 cm mean weighted by layer thickness (5, 10 and 15 cm).
- **Weather aggregation.** Daily → monthly (rain and ET0 summed, the rest averaged) → annual. Wet-season rainfall is the June–November total.
- **Yield.** Production (t) ÷ area harvested (ha), in t/ha.
- **Merge.** Crops + annual weather + soil by province and year. `crop_panel.csv` has one row per province, crop and year (320). `province_year.csv` has one row per province and year, with palay and corn yield side by side (160).
- **Standardization.** For the cluster maps, each province's 2015–2024 means are converted to z-scores (`province_profile_z.csv`): mean 0, standard deviation 1 per variable. That way rainfall in mm and pH carry equal weight in the distance.

## Processed files

| File | Rows | Used by |
| --- | --- | --- |
| `monthly_weather.csv` | 1,920 | EDA |
| `crop_panel.csv` | 320 | scatterplot, line plot |
| `province_year.csv` | 160 | heatmap, EDA table |
| `province_profile_z.csv` | 16 | cluster map |
| `eda_summary.csv` | 14 variables | dashboard EDA table |
