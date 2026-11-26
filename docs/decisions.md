# Decisions

- **Results are cached, not computed live.** `ml/train.py` writes every number the site shows to `api/data/*.json`, including a precomputed what-if grid, so a demo can't fail on a slow or broken model run and the API needs no scikit-learn.
- **Time split, not random split.** Training on 2015–2022 and testing on 2023–2024 matches how the model would be used, on years it hasn't seen.
- **FastAPI and Next.js as separate apps.** ITD105 asks for a model behind a web app. The split matches the course labs, and each deploys to Vercel as its own project.
- **JavaScript, not TypeScript, in `web/`.** This is a school project, so it follows the casual-project default.
- **Recharts for charts.** It renders the interactive charts as React components; the correlation grid is plain CSS because Recharts has no heatmap.
