# SPORTIQ — Probability in Sports Analysis

**"Turning Sports Statistics into Probability-Based Insights"**

An interactive college academic web application demonstrating how mathematical probability, statistical distributions, and Monte Carlo simulation models are applied to sports analytics.

## Features

- **Overview Dashboard**: Illustrative sample metrics, Featured Match (`Manchester City vs Liverpool`), Outcome Distribution chart, Recent Analysis table, and Quick Access navigation.
- **Football Analytics**: Poisson goal-expectation model ($\lambda_H$, $\lambda_A$), normalized 0–10 scoreline probability matrix, interactive heatmap, and goal distribution chart.
- **Cricket Analytics**: T20 Run Chase logistic win probability model with strict cricket overs notation validation (`12.3` = 12 overs + 3 balls), probability gauge, progression chart, and Score Projection mode.
- **Basketball Analytics**: Expected home/away score, point differential, and logistic win probability analyzer.
- **Match Prediction Lab**: Before vs After adjustment panel with `"What If?"` sensitivity presets across Football, Cricket, and Basketball.
- **Probability Simulator**: Coin Toss (Law of Large Numbers), Penalty Shootout (with live 5-kick animation), Basketball Free Throws, and Monte Carlo Match Simulator.
- **Player Statistics**: Sample dataset comparison across Football, Cricket, and Basketball with radar/bar visualizations and performance indicators.
- **Interactive Demo**: Guided classroom presentation mode with auto-play, manual stepping, and fullscreen presentation mode.
- **3D Probability Lab**: Genuine interactive 3D surfaces computed from Poisson and logistic models via Plotly.js (Football 3D Surface, Cricket 3D Surface, Scoreline 3D Graph).
- **Probability vs Reality**: 10-match sample evaluation calculating Prediction Accuracy and Multiclass Brier Score with calibration chart.
- **Probability Concepts**: 8 core mathematical concepts with formulas, sports examples, and interactive widgets.
- **5 Color Themes**: Midnight Blue (default), Emerald Arena, Purple Vision, Light Arena, and Crimson Pro with `localStorage` persistence.

## Run Locally

```bash
npm install
npm run dev
```

## Verification & Production Deployment

```bash
npm ci
npm run lint
npm run typecheck
npm run test:coverage
npm run security:audit
npm run build
```

See [docs/DEPLOYMENT_AND_SECURITY.md](docs/DEPLOYMENT_AND_SECURITY.md), [Dockerfile](Dockerfile), and [deploy/nginx.conf](deploy/nginx.conf) for container deployment, Content Security Policy headers, and rollback procedures.
