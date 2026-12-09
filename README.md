<a id="top"></a>

<h1 align="center">Agro-Climate, Soil and Crop Production in the Philippines</h1>
<p align="center">ITD112 case study (Group 3) and ITD105 final project: charts in ggplot2 and Seaborn, a yield model and a Next.js + FastAPI site</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-1.2.1-blue?style=flat" alt="Version 1.2.1">
  <img src="https://img.shields.io/badge/platform-R%20%7C%20Python-lightgrey?style=flat" alt="Platform: R and Python">
</p>

<p align="center">
  <a href="#about">About</a> · <a href="#data-sources">Data sources</a> · <a href="#run-it">Run it</a> · <a href="#deploy">Deploy</a> · <a href="#stages">Stages</a> · <a href="#contributing">Contributing</a> · <a href="#author">Author</a>
</p>

---

## About

A case study for ITD112 – IT4D: Data Visualization Techniques, topic 3 (Agriculture, Environmental Monitoring, and Crop Production). It combines daily weather, soil properties and palay/corn production for the 16 top producing provinces of the Philippines (2015–2024) and shows them with four chart types, scatterplot, line plot, heatmap and cluster map, each built in both ggplot2 and Seaborn.

For ITD105 the same data trains a yield model, and a Next.js site with a FastAPI backend lets you explore the data, check how the model did on 2023–2024 and try what-if rain and temperature changes.

## Data sources

| Source | Used for |
| --- | --- |
| [Open-Meteo Historical Weather API](https://open-meteo.com/en/docs/historical-weather-api) | Daily temperature, rainfall, evapotranspiration, solar radiation, humidity, soil moisture |
| [ISRIC SoilGrids 2.0](https://rest.isric.org/soilgrids/v2.0/docs) | Soil pH, texture, organic carbon, nitrogen, CEC, bulk density |
| [PSA OpenSTAT](https://openstat.psa.gov.ph) | Palay and corn production and area harvested by province |

API responses are fetched once and saved as CSV so the charts can be reproduced. What was cleaned, merged and why is in [docs/data-preparation.md](docs/data-preparation.md).

## Run it

Python 3.13 and R 4.6 with ggplot2, pheatmap and readr.

```sh
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt

python scripts/prepare_data.py   # rebuild data/processed from data/raw
python python/charts.py          # 4 Seaborn PNGs in outputs/python
Rscript r/charts.R               # 4 ggplot2/pheatmap PNGs in outputs/r
python -m unittest discover -s tests
```

The yield models for ITD105 train once and save every result as JSON in `api/data`, so nothing trains during a demo. The random forest and gradient boosting are trained on 100 seeds (0–99), and the scores the site shows are the mean ± SD over those runs. To retrain:

```sh
pip install -r ml/requirements.txt
python ml/train.py               # writes api/data/*.json, about 2 min
```

The API serves those files on port 4113 ([docs/api.md](docs/api.md)):

```sh
pip install -r api/requirements.txt
uvicorn main:app --app-dir api --port 4113
```

The site needs Node 26. With the API running, start it on port 4112:

```sh
cd web
npm install
npm run dev
```

`python scripts/fetch_data.py` downloads the raw data again. It is slow (rate limits) and only needed to refresh `data/raw`.

To open the dashboard, serve the project folder and visit `http://localhost:4114/dashboard/`:

```sh
python -m http.server 4114
```

| Folder | Contents |
| --- | --- |
| `data/raw`, `data/processed` | API downloads as fetched; cleaned CSVs both languages read |
| `scripts` | Fetch and preparation scripts |
| `python`, `r` | Chart code for each language |
| `outputs` | The 8 chart PNGs |
| `ml` | Yield model training, see [docs/model.md](docs/model.md) |
| `api` | FastAPI app over the cached results; `api/data` holds the JSON |
| `dashboard` | Stage 2 dashboard (static HTML) |
| `web` | Next.js site: overview, explorer, model, what-if and the ITD112 charts with interpretations, R vs Python comparison and findings |

## Deploy

The site is live at [itd112.jevoelorbilla.dev](https://itd112.jevoelorbilla.dev/), with the API under [/api](https://itd112.jevoelorbilla.dev/api/health).

One Vercel project at the repo root, deployed on push to `main`. [vercel.json](vercel.json) uses Vercel Services: `web` (Next.js, Node 26) serves the pages and `api` (FastAPI, Python 3.13 from `api/.python-version`) answers `/api/*` on the same domain. In Vercel, set Root Directory to the repo root and the framework preset to Services. There are no environment variables to set. For a presentation, run both locally and nothing needs the internet.

## Stages

| Stage | Deliverable | Status |
| --- | --- | --- |
| 1. Concept presentation | Concept paper and slides (kept outside the repo) | Presented November 28, 2026 |
| 2. Data and output presentation | [Dataset](data), [R](r/charts.R) and [Python](python/charts.py) code, [8 charts](outputs), [dashboard](dashboard/index.html) | Done |
| 3. Final case study paper | PDF paper with appendices | Not started |
| ITD105 final | [Model](docs/model.md), [API](docs/api.md) and [site](web) | Done; live at [itd112.jevoelorbilla.dev](https://itd112.jevoelorbilla.dev/) |

## Contributing

Commits follow Conventional Commits with the bumped version at the end of the subject, for example `docs: revise concept paper (v0.1.2)`. Update this README with every change.

## Author

[Jevoel16](https://github.com/Jevoel16) and Group 3, for ITD112 – IT4D: Data Visualization Techniques.

<p align="right"><a href="#top">Back to top</a></p>
