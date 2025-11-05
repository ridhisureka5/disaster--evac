from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import numpy as np
import joblib
import requests
import io

# -------------------- APP CONFIG --------------------
app = FastAPI(title="Disaster AI Model API")

# Allow frontend (Next.js typically runs on localhost:3000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------------------- MODEL LOADING --------------------
MODEL_URL = "https://drive.google.com/uc?id=1JOAPW94SyIh3T4su3esUz78WoSBeipLp"
model = None
model_info = {}

try:
    print("📥 Downloading model from Google Drive...")
    response = requests.get(MODEL_URL)
    response.raise_for_status()

    model = joblib.load(io.BytesIO(response.content))
    model_info = {
        "status": "loaded from Google Drive",
        "source": MODEL_URL,
        "type": str(type(model))
    }
    print("✅ Model loaded successfully from Google Drive.")
except Exception as e:
    model_info = {"status": f"error loading model: {e}"}
    print(f"⚠️ Error loading model: {e}")

# -------------------- REQUEST SCHEMA --------------------
class Features(BaseModel):
    features: list[float]

# -------------------- ROUTES --------------------
@app.get("/")
def home():
    return {"message": "🌍 Disaster Prediction API is running!"}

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
