from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import os
import numpy as np
import joblib
import requests
import io
from pathlib import Path

# -------------------- APP CONFIG --------------------
app = FastAPI(title="Disaster AI Model API")

# Allow frontend (Next.js typically runs on localhost:3000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        origin.strip()
        for origin in os.getenv(
            "CORS_ORIGINS",
            "http://localhost:3000,http://127.0.0.1:3000",
        ).split(",")
        if origin.strip()
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------------------- MODEL LOADING --------------------
MODEL_URL = os.getenv(
    "MODEL_URL",
    "https://drive.google.com/uc?id=1JOAPW94SyIh3T4su3esUz78WoSBeipLp",
)
LOCAL_MODEL_PATH = Path(__file__).resolve().parent / "disaster_model.joblib"
model = None
model_info = {}

if LOCAL_MODEL_PATH.exists():
    try:
        model = joblib.load(LOCAL_MODEL_PATH)
        model_info = {
            "status": "loaded from local model",
            "source": str(LOCAL_MODEL_PATH),
            "type": str(type(model)),
        }
        print("Local disaster model loaded successfully.")
    except Exception as exc:
        model_info = {"status": f"error loading local model: {exc}"}
        print(f"Error loading local model: {exc}")
else:
    try:
        print("Downloading model...")
        response = requests.get(MODEL_URL, timeout=30)
        response.raise_for_status()
        model = joblib.load(io.BytesIO(response.content))
        model_info = {
            "status": "loaded from Google Drive",
            "source": MODEL_URL,
            "type": str(type(model)),
        }
        joblib.dump(model, LOCAL_MODEL_PATH)
        print("Model downloaded and cached locally.")
    except Exception as exc:
        model_info = {"status": f"error loading model: {exc}"}
        print(f"Error loading model: {exc}")

# -------------------- REQUEST SCHEMA --------------------
class Features(BaseModel):
    features: list[float] = Field(min_length=1, max_length=100)

# -------------------- ROUTES --------------------
@app.get("/")
def home():
    return {
        "message": "Disaster Prediction API is running",
        "status": "online",
        "model_loaded": model is not None,
    }

@app.get("/api/meta")
def get_meta():
    return model_info

@app.post("/api/predict")
def predict(data: Features):
    if model is None:
        raise HTTPException(status_code=500, detail="Model not loaded")

    try:
        X = np.array(data.features).reshape(1, -1)
        y_pred = model.predict(X)
        return {"prediction": round(float(y_pred[0]), 3)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
