import logging
import os
import hashlib
import joblib
import pandas as pd

from contextlib import asynccontextmanager
from typing import Any, Optional, Tuple
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator

# ---------------------------------------------------------------------------
# Logging (production’da print yerine)
# ---------------------------------------------------------------------------
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Güvenli CORS ayarları
# ---------------------------------------------------------------------------
# allow_credentials=True  ise  allow_origins=["*"]  KULLANILMAMALI.
# Ortam değişkeninden whitelist okuyoruz.
ALLOWED_ORIGINS = os.getenv(
    "ALLOWED_ORIGINS", "http://localhost:3000,http://localhost:5173"
).split(",")

# ---------------------------------------------------------------------------
# Model dosya yolları ve hash’leri (bütünlük kontrolü)
# ---------------------------------------------------------------------------
DELAY_MODEL_PATH = os.getenv("DELAY_MODEL_PATH", "BEST_arrival_delay.joblib")
CROWD_MODEL_PATH = os.getenv("CROWD_MODEL_PATH", "BEST_crowd_estimation.joblib")

# Model dosyalarının beklenen SHA-256 hash’lerini ortam değişkeninden al.
# Örnek: export DELAY_MODEL_SHA256="abc123..."
DELAY_MODEL_SHA256 = os.getenv("DELAY_MODEL_SHA256")
CROWD_MODEL_SHA256 = os.getenv("CROWD_MODEL_SHA256")


def _sha256_of_file(path: str) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(8192), b""):
            h.update(chunk)
    return h.hexdigest()


def _verify_model(path: str, expected_hash: Optional[str]) -> None:
    if not expected_hash:
        logger.warning(
            "No expected hash configured for %s. Skipping integrity check.", path
        )
        return
    actual = _sha256_of_file(path)
    if actual != expected_hash:
        raise RuntimeError(
            f"Model integrity check failed for {path}. "
            f"Expected {expected_hash}, got {actual}."
        )
    logger.info("Model integrity verified: %s", path)


# ---------------------------------------------------------------------------
# Uygulama durumu
# ---------------------------------------------------------------------------
class ModelState:
    delay: Optional[Any] = None
    crowd: Optional[Any] = None


models = ModelState()


# ---------------------------------------------------------------------------
# Lifespan (modern FastAPI önerisi)
# ---------------------------------------------------------------------------
@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Loading ML models...")

    if os.path.exists(DELAY_MODEL_PATH):
        _verify_model(DELAY_MODEL_PATH, DELAY_MODEL_SHA256)
        models.delay = joblib.load(DELAY_MODEL_PATH)
        logger.info("Delay model loaded.")
    else:
        logger.error("Delay model not found at %s", DELAY_MODEL_PATH)

    if os.path.exists(CROWD_MODEL_PATH):
        _verify_model(CROWD_MODEL_PATH, CROWD_MODEL_SHA256)
        models.crowd = joblib.load(CROWD_MODEL_PATH)
        logger.info("Crowd model loaded.")
    else:
        logger.error("Crowd model not found at %s", CROWD_MODEL_PATH)

    yield

    logger.info("Shutting down, releasing model references.")
    models.delay = None
    models.crowd = None


app = FastAPI(
    title="Besteam Predictive Transit API",
    version="1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["POST", "GET"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Request model — zengin validasyonlar
# ---------------------------------------------------------------------------
class TransitData(BaseModel):
    hour_of_day: int = Field(default=0, ge=0, le=23)
    is_weekend: int = Field(default=0, ge=0, le=1)
    is_peak: int = Field(default=0, ge=0, le=1)
    is_night: int = Field(default=0, ge=0, le=1)
    traffic_level: int = Field(default=0, ge=0)
    time_bucket: int = Field(default=0, ge=0)
    hour_dow_int: int = Field(default=0)
    cumulative_delay_min: float = Field(default=0.0)
    day_of_week: int = Field(default=0, ge=0, le=6)
    stop_sequence: int = Field(default=0, ge=0)
    distance_from_prev_km: float = Field(default=0.0, ge=0.0)
    shelter_available: int = Field(default=0, ge=0, le=1)
    bench_available: int = Field(default=0, ge=0, le=1)
    is_transfer_hub: int = Field(default=0, ge=0, le=1)
    is_terminal: int = Field(default=0, ge=0, le=1)
    stop_type: int = Field(default=0, ge=0)
    temperature_c: float = Field(default=0.0)
    wind_speed_kmh: float = Field(default=0.0, ge=0.0)
    humidity_pct: float = Field(default=0.0, ge=0.0, le=100.0)
    is_raining: int = Field(default=0, ge=0, le=1)
    weather_condition: int = Field(default=0, ge=0)
    weather_severity: float = Field(default=0.0, ge=0.0)
    precip_x_wind: float = Field(default=0.0)
    speed_factor: float = Field(default=0.0)
    scheduled_travel_time_min: float = Field(default=0.0, ge=0.0)
    planned_duration_min: float = Field(default=0.0, ge=0.0)
    traffic_severity: float = Field(default=0.0, ge=0.0)
    condition_score: float = Field(default=0.0)
    stop_hist_delay_mean: float = Field(default=0.0)
    stop_hist_delay_std: float = Field(default=0.0, ge=0.0)
    line_hist_delay_mean: float = Field(default=0.0)
    flow_avg_waiting: float = Field(default=0.0, ge=0.0)
    flow_avg_boarding: float = Field(default=0.0, ge=0.0)
    flow_avg_dwell: float = Field(default=0.0, ge=0.0)
    flow_std_waiting: float = Field(default=0.0, ge=0.0)

    feels_like_c: float = Field(default=0.0)
    minutes_to_next_bus: float = Field(default=0.0, ge=0.0)
    road_surface: int = Field(default=0, ge=0)
    transit_delay_risk: float = Field(default=0.0, ge=0.0)
    departure_delay_min: float = Field(default=0.0)
    precipitation_mm: float = Field(default=0.0, ge=0.0)
    is_heavy_rain: int = Field(default=0, ge=0, le=1)
    passenger_demand_multiplier: float = Field(default=0.0, ge=0.0)
    visibility_km: float = Field(default=0.0, ge=0.0)
    speed_x_cum_delay: float = Field(default=0.0)

    @field_validator(
        "is_weekend",
        "is_peak",
        "is_night",
        "shelter_available",
        "bench_available",
        "is_transfer_hub",
        "is_terminal",
        "is_raining",
        "is_heavy_rain",
        mode="before",
    )
    @classmethod
    def _boolish(cls, v):
        if isinstance(v, bool):
            return int(v)
        return v

    class Config:
        json_schema_extra = {
            "example": {
                "hour_of_day": 14,
                "is_weekend": 0,
                "is_peak": 1,
                "temperature_c": 22.5,
                "humidity_pct": 55.0,
            }
        }


class PredictionResponse(BaseModel):
    arrival_delay_min: Optional[float] = None
    estimated_crowd: Optional[int] = None


# ---------------------------------------------------------------------------
# Yardımcı fonksiyonlar
# ---------------------------------------------------------------------------
def prepare_dataframe(model, df_raw: pd.DataFrame) -> Tuple[pd.DataFrame, Any]:
    if hasattr(model, "steps"):
        cat_estimator = model.steps[-1][1]
        expected_cols = list(
            getattr(model, "feature_names_in_", None)
            or getattr(cat_estimator, "feature_names_", [])
        )
    else:
        cat_estimator = model
        expected_cols = list(getattr(cat_estimator, "feature_names_", []))

    if not expected_cols:
        raise ValueError("Could not infer expected feature columns from model.")

    df_prepared = df_raw.reindex(columns=expected_cols, fill_value=0.0)

    if hasattr(cat_estimator, "get_cat_feature_indices"):
        cat_indices = cat_estimator.get_cat_feature_indices()
        for idx in cat_indices:
            col_name = expected_cols[idx]
            df_prepared[col_name] = (
                df_prepared[col_name].astype(float).astype(int).astype(str)
            )

    return df_prepared, cat_estimator


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------
@app.get("/health")
async def health():
    healthy = bool(models.delay or models.crowd)
    return {
        "status": "healthy" if healthy else "degraded",
        "delay_model_loaded": models.delay is not None,
        "crowd_model_loaded": models.crowd is not None,
    }


@app.post("/predict", response_model=PredictionResponse)
async def predict_transit(data: TransitData):
    if not (models.delay or models.crowd):
        raise HTTPException(
            status_code=503,
            detail="Prediction service unavailable: no models loaded.",
        )

    df_raw = pd.DataFrame([data.model_dump()])
    response: dict = {}

    try:
        if models.delay:
            df_delay, _ = prepare_dataframe(models.delay, df_raw)
            delay_pred = models.delay.predict(df_delay)[0]
            response["arrival_delay_min"] = max(0.0, round(float(delay_pred), 2))

        if models.crowd:
            df_crowd, _ = prepare_dataframe(models.crowd, df_raw)
            crowd_pred = models.crowd.predict(df_crowd)[0]
            response["estimated_crowd"] = int(max(0, round(float(crowd_pred), 0)))

    except Exception as exc:
        # Hatayı logla ama client’a detay verme
        logger.exception("Prediction failed")
        raise HTTPException(
            status_code=500,
            detail="Prediction processing error. Please try again later.",
        ) from exc

    return response
