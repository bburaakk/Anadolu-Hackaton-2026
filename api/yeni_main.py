from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import joblib
import os

app = FastAPI(title="Besteam Predictive Transit API", version="1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DELAY_MODEL_PATH = "BEST_arrival_delay-1.joblib"
CROWD_MODEL_PATH = "BEST_crowd_estimation-2.joblib"

models = {}

@app.on_event("startup")
def load_models():
    if os.path.exists(DELAY_MODEL_PATH):
        models["delay"] = joblib.load(DELAY_MODEL_PATH)
        print("Gecikme modeli (Pipeline) başarıyla yüklendi.")

    if os.path.exists(CROWD_MODEL_PATH):
        models["crowd"] = joblib.load(CROWD_MODEL_PATH)
        print("Kalabalık modeli (Pipeline) başarıyla yüklendi.")

# ========================================================
# PYDANTIC ŞEMASI (41 Kolon - Sıranın hiç önemi yok)
# ========================================================
class TransitData(BaseModel):
    hour_of_day: int = 0
    is_weekend: int = 0
    is_peak: int = 0
    is_night: int = 0
    traffic_level: int = 0
    time_bucket: int = 0
    hour_dow_int: int = 0
    cumulative_delay_min: float = 0.0
    day_of_week: int = 0
    stop_sequence: int = 0
    distance_from_prev_km: float = 0.0
    shelter_available: int = 0
    bench_available: int = 0
    is_transfer_hub: int = 0
    is_terminal: int = 0
    stop_type: int = 0
    temperature_c: float = 0.0
    wind_speed_kmh: float = 0.0
    humidity_pct: float = 0.0
    is_raining: int = 0
    weather_condition: int = 0
    weather_severity: float = 0.0
    precip_x_wind: float = 0.0
    speed_factor: float = 0.0
    scheduled_travel_time_min: float = 0.0
    planned_duration_min: float = 0.0
    traffic_severity: float = 0.0
    condition_score: float = 0.0
    stop_hist_delay_mean: float = 0.0
    stop_hist_delay_std: float = 0.0
    line_hist_delay_mean: float = 0.0
    feels_like_c: float = 0.0
    minutes_to_next_bus: float = 0.0
    road_surface: int = 0
    transit_delay_risk: float = 0.0
    departure_delay_min: float = 0.0
    precipitation_mm: float = 0.0
    is_heavy_rain: int = 0
    passenger_demand_multiplier: float = 0.0
    visibility_km: float = 0.0
    speed_x_cum_delay: float = 0.0


# ========================================================
# X-RAY FONKSİYONU: Pipeline İçindeki Modeli Çözümler
# ========================================================
def prepare_dataframe(model, df_raw):
    # 1. Pipeline ise içinden CatBoost'u (son adımı) çıkar
    if hasattr(model, "steps"):
        cat_estimator = model.steps[-1][1]
        # Gerçek kolon isimlerini ve sırasını al
        if hasattr(model, "feature_names_in_"):
            expected_cols = list(model.feature_names_in_)
        else:
            expected_cols = list(cat_estimator.feature_names_)
    else:
        cat_estimator = model
        expected_cols = list(cat_estimator.feature_names_)

    # 2. DataFrame'i modelin TAM İSTEDİĞİ SIRAYA getir
    df_prepared = df_raw.reindex(columns=expected_cols, fill_value=0.0)

    # 3. Modelin bizzat "Kategorik" dediği kolonları bul ve korumaya al (1.0 -> "1")
    if hasattr(cat_estimator, "get_cat_feature_indices"):
        cat_indices = cat_estimator.get_cat_feature_indices()
        for idx in cat_indices:
            col_name = expected_cols[idx]
            df_prepared[col_name] = df_prepared[col_name].astype(float).astype(int).astype(str)

    return df_prepared, cat_estimator


@app.post("/predict")
def predict_transit(data: TransitData):
    if not models:
        raise HTTPException(status_code=500, detail="Modeller yüklenemedi.")

    # Gelen JSON verisini DataFrame yap
    df_raw = pd.DataFrame([data.model_dump()])
    response = {}

    try:
        # GECİKME MODELİ
        if "delay" in models:
            delay_model = models["delay"]
            # Akıllı hazırlayıcıdan geçir (Sıra ve Tipler otomatik hizalanır)
            df_delay, _ = prepare_dataframe(delay_model, df_raw)
            delay_pred = delay_model.predict(df_delay)[0]
            response["arrival_delay_min"] = max(0.0, round(float(delay_pred), 2))

        # KALABALIK MODELİ
        if "crowd" in models:
            crowd_model = models["crowd"]
            # Akıllı hazırlayıcıdan geçir
            df_crowd, _ = prepare_dataframe(crowd_model, df_raw)
            crowd_pred = crowd_model.predict(df_crowd)[0]
            response["estimated_crowd"] = int(max(0, round(float(crowd_pred), 0)))

        return response

    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Tahmin sırasında hata: {str(e)}")