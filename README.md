# 🚌 Sivas Smart Stop — AI-Powered Public Transit App

**Sivas Smart Stop** is an end-to-end intelligent transportation platform that brings a city's bus network directly to the commuters' fingertips through a real-time, interactive application. Machine learning models predict bus arrival delays and passenger crowding at every stop, streaming these predictions directly onto a live map — turning raw transit data into a seamless and predictable daily commute.

> *Evolved from a hackathon prototype into a fully deployed, real-world transit application built for the daily commuter.*

---

## The Problem

Urban bus networks suffer from two compounding pain points that erode rider trust: **unpredictable delays** and **surprise overcrowding**. Passengers typically have no reliable way to anticipate either — they simply wait at the stop and hope. Transit operators, meanwhile, lack the real-time decision support to intervene proactively.

Sivas Smart Stop addresses both by putting predictive power directly into the hands of the passengers.

---

## What We Built

### 🧠 Three ML Models Running in Production

We trained and evaluated **eight model variants per task** — Ridge, Random Forest, Gradient Boosting, XGBoost, LightGBM, CatBoost, a Weighted Blend ensemble, and a Stacking ensemble — selecting the best performer for each:

| Task | Type | Target | Metric |
|---|---|---|---|
| Arrival Delay Prediction | Regression | `delay_min` | MAE |
| Passenger Crowding Estimation | Regression | `passengers_waiting` | RMSE |
| Crowding Level Classification | Multi-class | `crowding_level` | Weighted F1 |

XGBoost and LightGBM hyperparameters were optimized using **Optuna** (25 trials each). The final models are serialized and served live via a FastAPI backend.

### ⚡ A FastAPI Backend That Thinks in Milliseconds

A lightweight Python API sits between the frontend application and the ML models. It validates every incoming request with Pydantic, converts it to a model-ready DataFrame, runs inference, and returns a structured prediction — instantly updating the user interface. Two endpoints power the core application:

```
POST /predict/delay   →  { predicted_delay_min, status }
POST /predict/crowd   →  { predicted_passengers_waiting, crowding_level }
```

### 🗺️ A Live Interactive Map Built in React

The frontend is built specifically for users on the go. When passengers open the app, they see a live map of the city. Buses are tracked and displayed dynamically, adjusting their Estimated Times of Arrival (ETAs) based on current traffic conditions and our AI delay predictions.

A key piece of the architecture is `payloadBuilder.js` — a dedicated module that translates live environmental state (traffic level, precipitation, wind, historical stop averages, time of day) into the exact 41-feature payload the ML model expects. This decouples the UI from the model schema and makes the real-time system incredibly resilient.

When a user taps any stop on the map, a **StopInfoCard** slides up showing the predicted crowding bar chart and the smart ETA. On desktop, this lives in a clean side panel. On mobile, it emerges as a native-feeling **Bottom Sheet** — ensuring the live map always stays visible so users never lose their context.

---

## What Makes It Rigorous

**No data leakage.** Every feature that is unknowable at inference time — dwell time, boarding counts, alighting counts, occupancy percentage — is explicitly excluded from training. A `reality_check()` guard runs at every inference call and raises an error if a leaky feature appears in the live production payload.

**Trip-aware train/test split.** Rather than splitting rows randomly (which would allow stop-level leakage across folds), we split on `trip_id`. Every stop record belonging to a given trip lands entirely in train *or* test — never both.

**Cross-validation inside Optuna.** Hyperparameter search uses a trip-aware CV loop, not standard k-fold, ensuring the optimization signal is perfectly consistent with how the models perform in the real world.

---

## Architecture at a Glance

```
User opens the app and views the map
        │
        ▼
React Frontend
  · Displays live map with active bus locations
  · payloadBuilder assembles 41-feature live payload
        │
        ▼ HTTP POST
FastAPI Backend
  · Pydantic validation
  · Joblib model inference
        │
        ▼
Best ML Model (.joblib)
  · Returns delay + crowd predictions
        │
        ▼
UI updates · Bus ETAs refresh · StopInfoCard displays live data
```

---

## Data

The models were initially trained on **March 2025** operational data from the Sivas municipal bus network, spanning five source tables to understand historical patterns before going live:

- `bus_stops.csv` — stop metadata (type, infrastructure, location)
- `bus_trips.csv` — trip-level signals (scheduled duration, departure delay, speed factor, traffic)
- `stop_arrivals.csv` — observed per-stop arrival records
- `passenger_flow.csv` — historical hourly flow aggregates
- `weather_observations.csv` — hourly station-level weather readings

Feature engineering produces **41 model inputs** covering time-of-day signals, weather severity scores, road surface conditions, real-time trip signals, historical stop and line averages, and passenger flow aggregates — all computed dynamically as the user interacts with the app.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Machine Learning | Python · scikit-learn · XGBoost · LightGBM · CatBoost · Optuna · Pandas |
| Backend | FastAPI · Pydantic · Joblib · Uvicorn |
| Frontend | React.js · Tailwind CSS · Custom SVG Engine |

---

*Sivas Smart Stop — making every commute smarter, one prediction at a time.*