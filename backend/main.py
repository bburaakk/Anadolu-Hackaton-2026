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
    """
    Loads the machine learning models into memory during the application startup phase.

    It checks if the model files exist at the specified paths and loads them
    into the global 'models' dictionary for quick access during API requests.
    """
    if os.path.exists(DELAY_MODEL_PATH):
        models["delay"] = joblib.load(DELAY_MODEL_PATH)
        print("Delay model (Pipeline) loaded successfully.")

    if os.path.exists(CROWD_MODEL_PATH):
        models["crowd"] = joblib.load(CROWD_MODEL_PATH)
        print("Crowd model (Pipeline) loaded successfully.")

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

def prepare_dataframe(model, df_raw):
    """
    Formats the raw input DataFrame to perfectly match the expected structure of the machine learning model.

    This function performs two main tasks:
    1. Alignment: Reorders the columns of the input DataFrame to the exact sequence the model expects,
       filling any missing features with 0.0.
    2. Type Correction: Identifies features designated as categorical by the model and safely converts
       their data types to string format to prevent mismatch errors during prediction.

    Args:
        model: The machine learning model (or pipeline) that will evaluate the data.
        df_raw (pd.DataFrame): The raw input data converted into a Pandas DataFrame.

    Returns:
        tuple: A tuple containing the prepared DataFrame and the specific categorical estimator.
    """
    if hasattr(model, "steps"):
        cat_estimator = model.steps[-1][1]
        if hasattr(model, "feature_names_in_"):
            expected_cols = list(model.feature_names_in_)
        else:
            expected_cols = list(cat_estimator.feature_names_)
    else:
        cat_estimator = model
        expected_cols = list(cat_estimator.feature_names_)

    df_prepared = df_raw.reindex(columns=expected_cols, fill_value=0.0)

    if hasattr(cat_estimator, "get_cat_feature_indices"):
        cat_indices = cat_estimator.get_cat_feature_indices()
        for idx in cat_indices:
            col_name = expected_cols[idx]
            df_prepared[col_name] = df_prepared[col_name].astype(float).astype(int).astype(str)

    return df_prepared, cat_estimator

@app.post("/predict")
def predict_transit(data: TransitData):
    if not models:
        raise HTTPException(status_code=500, detail="Models could not be loaded.")

    # 🚀 DÜZELTME: Sınıfında olmayan trip_id yerine sadece olanları yazdırıyoruz
    print("\n" + "="*50)
    print(f"🚀 YENİ İSTEK GELDİ | Hour: {data.hour_of_day} | Stop Seq: {data.stop_sequence}")
    print("-" * 50)

    df_raw = pd.DataFrame([data.model_dump()])
    response = {}

    try:
        if "delay" in models:
            delay_model = models["delay"]
            df_delay, _ = prepare_dataframe(delay_model, df_raw)

            # Loglama
            print(f"📊 [DELAY INPUT]  -> Traffic: {data.traffic_level} | Weather: {data.weather_condition}")

            delay_pred = delay_model.predict(df_delay)[0]
            response["arrival_delay_min"] = max(0.0, round(float(delay_pred), 2))
            print(f"✅ [DELAY OUTPUT] -> Prediction: {response['arrival_delay_min']} min")

        if "crowd" in models:
            crowd_model = models["crowd"]
            df_crowd, _ = prepare_dataframe(crowd_model, df_raw)

            # Loglama
            print(f"👥 [CROWD INPUT]  -> Multiplier: {data.passenger_demand_multiplier} | Peak: {data.is_peak}")

            crowd_pred = crowd_model.predict(df_crowd)[0]
            response["estimated_crowd"] = int(max(0, round(float(crowd_pred), 0)))
            print(f"✅ [CROWD OUTPUT] -> Prediction: {response['estimated_crowd']} passengers")

        print("="*50 + "\n")
        return response

    except Exception as e:
        print(f"❌ HATA: {str(e)}")
        raise HTTPException(status_code=400, detail=f"Error during prediction: {str(e)}")