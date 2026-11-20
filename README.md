<a id="top"></a>

<h1 align="center">Agro-Climate, Soil and Crop Production in the Philippines</h1>
<p align="center">ITD112 case study (Group 3): static graphics with ggplot2 (R) and Seaborn (Python)</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-0.2.0-blue?style=flat" alt="Version 0.2.0">
  <img src="https://img.shields.io/badge/platform-R%20%7C%20Python-lightgrey?style=flat" alt="Platform: R and Python">
</p>

<p align="center">
  <a href="#about">About</a> · <a href="#data-sources">Data sources</a> · <a href="#stages">Stages</a> · <a href="#contributing">Contributing</a> · <a href="#author">Author</a>
</p>

---

## About

A case study for ITD112 – IT4D: Data Visualization Techniques, topic 3 (Agriculture, Environmental Monitoring, and Crop Production). It combines daily weather, soil properties and palay/corn production for about 16 major producing provinces of the Philippines (2015–2024) and shows them with four chart types, scatterplot, line plot, heatmap and cluster map, each built in both ggplot2 and Seaborn.

## Data sources

| Source | Used for |
| --- | --- |
| [Open-Meteo Historical Weather API](https://open-meteo.com/en/docs/historical-weather-api) | Daily temperature, rainfall, evapotranspiration, solar radiation, humidity, soil moisture |
| [ISRIC SoilGrids 2.0](https://rest.isric.org/soilgrids/v2.0/docs) | Soil pH, texture, organic carbon, nitrogen, CEC, bulk density |
| [PSA OpenSTAT](https://openstat.psa.gov.ph) | Palay and corn production and area harvested by province |

API responses are fetched once and saved as CSV so the charts can be reproduced.

## Stages

| Stage | Deliverable | Status |
| --- | --- | --- |
| 1. Concept presentation | [Concept paper](stage1-concept/ITD112_IT4D_Group03_ConceptPaper.docx), [slides](stage1-concept/ITD112_IT4D_Group03_ConceptPresentation.pptx) | Drafted; member names, instructor and date still to fill in |
| 2. Data and output presentation | Dataset, R and Python code, 8 charts, HTML dashboard | Not started |
| 3. Final case study paper | PDF paper with appendices | Not started |

## Contributing

Commits follow Conventional Commits with the bumped version at the end of the subject, for example `docs: revise concept paper (v0.1.2)`. Update this README with every change.

## Author

[Jevoel16](https://github.com/Jevoel16) and Group 3, for ITD112 – IT4D: Data Visualization Techniques.

<p align="right"><a href="#top">Back to top</a></p>
