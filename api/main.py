from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import joblib
import os

app = FastAPI(title="Besteam Predictive Transit API", version="1.0")

# --- CORS AYARLARI (YENİ EKLENDİ) ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Geliştirme aşamasında her yere izin verir
    allow_credentials=True,
    allow_methods=["*"],  # POST, GET, OPTIONS vb. tüm metodlara izin verir
    allow_headers=["*"],  # Tüm header'lara izin verir
)
# -----------------------------------

# Modellerin yolları
DELAY_MODEL_PATH = "BEST_arrival_delay (2).joblib"
CROWD_MODEL_PATH = "BEST_crowd_estimation (1).joblib"

models = {}

@app.on_event("startup")
def load_models():
    if os.path.exists(DELAY_MODEL_PATH):
        models["delay"] = joblib.load(DELAY_MODEL_PATH)
        print("Gecikme modeli başarıyla yüklendi.")

    if os.path.exists(CROWD_MODEL_PATH):
        models["crowd"] = joblib.load(CROWD_MODEL_PATH)
        print("Kalabalık modeli başarıyla yüklendi.")

# Pydantic Şeması (Sıranın burada bir önemi yok, veriyi almak için kullanıyoruz)
class TransitData(BaseModel):
    stop_sequence: int
    hour_of_day: int
    is_weekend: int
    is_peak: int
    is_night: int
    hour_dow_int: int
    temperature_c: float
    wind_speed_kmh: float
    humidity_pct: float
    is_raining: int
    cumulative_delay_min: float
    speed_factor: float
    distance_from_prev_km: float
    scheduled_travel_time_min: float
    shelter_available: int
    bench_available: int
    is_transfer_hub: int
    is_terminal: int
    weather_severity: float
    traffic_severity: float
    condition_score: float
    precip_x_wind: float
    planned_duration_min: float
    stop_hist_delay_mean: float
    stop_hist_delay_std: float
    line_hist_delay_mean: float

    # Kategorikler
    stop_type: int
    day_of_week: int
    time_bucket: int
    weather_condition: int
    traffic_level: int

# Modelin eğitim sırasında gördüğü EKSİKSİZ VE SIRALI kolon listesi
EXPECTED_COLUMNS = [
    # 26 Sayısal Kolon
    "stop_sequence", "hour_of_day", "is_weekend", "is_peak", "is_night", "hour_dow_int",
    "temperature_c", "wind_speed_kmh", "humidity_pct", "is_raining", "cumulative_delay_min",
    "speed_factor", "distance_from_prev_km", "scheduled_travel_time_min", "shelter_available",
    "bench_available", "is_transfer_hub", "is_terminal", "weather_severity", "traffic_severity",
    "condition_score", "precip_x_wind", "planned_duration_min", "stop_hist_delay_mean",
    "stop_hist_delay_std", "line_hist_delay_mean",

    # 5 Kategorik Kolon
    "stop_type", "day_of_week", "time_bucket", "weather_condition", "traffic_level"
]

@app.post("/predict")
def predict_transit(data: TransitData):
    if not models:
        raise HTTPException(status_code=500, detail="Modeller yüklenemedi.")

    # 1. Veriyi Pandas DF'e çevir
    df = pd.DataFrame([data.model_dump()])

    # 2. KOLONLARI MODELİN BEKLEDİĞİ SIRAYA DİZ (Kritik Çözüm)
    # Eksik kolon varsa (olmamalı ama önlem amaçlı) 0 ile doldur
    for col in EXPECTED_COLUMNS:
        if col not in df.columns:
            df[col] = 0.0

    df = df[EXPECTED_COLUMNS]

    # 3. KATEGORİK KOLONLARI STRING YAP (CatBoost'un kuralı)
    cat_features = ["stop_type", "day_of_week", "time_bucket", "weather_condition", "traffic_level"]
    for col in cat_features:
        df[col] = df[col].astype(str)

    response = {}

    # 4. Tahmin
    try:
        if "delay" in models:
            delay_pred = models["delay"].predict(df)[0]
            response["arrival_delay_min"] = max(0.0, round(float(delay_pred), 2))

        if "crowd" in models:
            crowd_pred = models["crowd"].predict(df)[0]
            response["estimated_crowd"] = int(max(0, round(float(crowd_pred), 0)))

        return response

    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Tahmin sırasında hata: {str(e)}")