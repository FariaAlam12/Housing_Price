"""The web app: serves the frontend and the prediction API."""

from pathlib import Path

import joblib
import pandas as pd
from fastapi import FastAPI
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.schemas import HouseFeatures, PredictionResponse

# Build paths from this file, so they work from any working directory
ROOT = Path(__file__).resolve().parent.parent
STATIC_DIR = ROOT / "static"
MODEL_PATH = ROOT / "model" / "model.joblib"

# This line runs once, when the server starts, and every request reuses the model.
# If the file is missing or broken, the server stops here with an error.
model = joblib.load(MODEL_PATH)

app = FastAPI(title="House Price Predictor")

# Serves style.css and app.js under /static
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")


@app.get("/")
def home():
    return FileResponse(STATIC_DIR / "index.html")


@app.get("/health")
def health():
    # Render calls this to check that the server is running
    return {"status": "ok"}


@app.post("/predict", response_model=PredictionResponse)
def predict(house: HouseFeatures):
    # FastAPI has already validated the input; bad input got a 422 response.
    # The pipeline expects a DataFrame, so we build one with a single row.
    row = pd.DataFrame([house.model_dump()])

    # predict() returns one value per row, and we have one row
    price = model.predict(row)[0]
    return PredictionResponse(predicted_price=float(price))
