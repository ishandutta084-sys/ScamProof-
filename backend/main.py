"""
ScamProof Transaction Fraud Detection API.

A minimal FastAPI service that loads a pre-trained XGBoost model and its
metadata to classify financial transactions as FRAUD or LEGITIMATE.
"""

from contextlib import asynccontextmanager
import json
import logging
from pathlib import Path
from typing import Any, Dict, List, Literal, Optional

import pandas as pd
from fastapi import FastAPI, HTTPException, Request, status
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field
import xgboost as xgb

# Configure basic server-side logging so errors are recorded in logs
# without ever being leaked to API callers.
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger("scamproof")

# Build paths relative to this file so the app works regardless of where
# the server is launched from.
BASE_DIR = Path(__file__).resolve().parent
MODELS_DIR = BASE_DIR / "models"
MODEL_PATH = MODELS_DIR / "scamproof_xgboost.json"
METADATA_PATH = MODELS_DIR / "scamproof_metadata.json"

# Exact transaction categories used when training the PaySim model on Kaggle.
VALID_TRANSACTION_TYPES = (
    "PAYMENT",
    "TRANSFER",
    "CASH_OUT",
    "CASH_IN",
    "DEBIT",
)

# In-memory container holding the loaded model and metadata.
# Storing them here avoids reloading the model from disk on every request.
app_state: Dict[str, Any] = {
    "model": None,
    "model_loaded": False,
    "model_name": "ScamProof Transaction Fraud Detector",
    "threshold": None,
    "features": [],
}


def load_model_and_metadata() -> None:
    """
    Load the model metadata JSON and the trained XGBoost classifier.

    Errors are caught and logged server-side so the API starts safely
    without crashing or exposing internal file paths to clients.
    """
    # Reset state before attempting to load.
    app_state["model"] = None
    app_state["model_loaded"] = False
    app_state["threshold"] = None
    app_state["features"] = []

    # Step 1: Load metadata (threshold and exact feature names/order).
    try:
        with METADATA_PATH.open("r", encoding="utf-8") as f:
            metadata = json.load(f)

        threshold = float(metadata["threshold"])
        features = list(metadata["features"])
        if not features:
            raise ValueError("Metadata 'features' list is empty.")

        app_state["model_name"] = metadata.get(
            "model_name", "ScamProof Transaction Fraud Detector"
        )
        app_state["threshold"] = threshold
        app_state["features"] = features
        logger.info("Loaded metadata with %d features.", len(features))
    except Exception:
        logger.exception("Failed to load model metadata.")
        return

    # Step 2: Load the pre-trained XGBoost model using the native Booster API.
    try:
        model = xgb.Booster()
        model.load_model(str(MODEL_PATH))
        app_state["model"] = model
        app_state["model_loaded"] = True
        logger.info("XGBoost Booster model loaded successfully.")
    except Exception:
        logger.exception("Failed to load XGBoost model.")
        app_state["model"] = None
        app_state["model_loaded"] = False


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Run startup logic before serving requests and cleanup on shutdown."""
    load_model_and_metadata()
    yield
    app_state["model"] = None
    app_state["model_loaded"] = False


app = FastAPI(
    title="ScamProof Fraud Detection API",
    description="Minimal FastAPI backend for transaction fraud detection.",
    version="1.0.0",
    lifespan=lifespan,
)


@app.exception_handler(Exception)
async def unhandled_exception_handler(_request: Request, exc: Exception) -> JSONResponse:
    """
    Catch any unexpected error globally so stack traces and internal paths
    are never returned in API responses.
    """
    logger.exception("Unhandled server error: %s", type(exc).__name__)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "An unexpected internal error occurred."},
    )


class TransactionRequest(BaseModel):
    """
    Input schema for a single transaction.

    Pydantic automatically validates field types, ensures numeric values are
    finite and non-negative, and restricts 'type' to the 5 known categories.
    """

    type: Literal["PAYMENT", "TRANSFER", "CASH_OUT", "CASH_IN", "DEBIT"]
    amount: float = Field(..., ge=0, allow_inf_nan=False)
    oldbalanceOrg: float = Field(..., ge=0, allow_inf_nan=False)
    newbalanceOrig: float = Field(..., ge=0, allow_inf_nan=False)
    oldbalanceDest: float = Field(..., ge=0, allow_inf_nan=False)
    newbalanceDest: float = Field(..., ge=0, allow_inf_nan=False)


class PredictionResponse(BaseModel):
    """Output schema returned by POST /predict."""

    fraud_probability: float
    prediction: Literal["FRAUD", "LEGITIMATE"]
    threshold: float
    risk_level: Literal["HIGH", "LOW"]


def preprocess_transaction(
    transaction: TransactionRequest, feature_order: List[str]
) -> pd.DataFrame:
    """
    Convert a validated transaction into a 1-row DataFrame that matches the
    exact preprocessing and column order used during Kaggle training.

    - Numeric columns are copied directly.
    - The 'type' column is one-hot encoded into 5 binary columns:
      type_CASH_IN, type_CASH_OUT, type_DEBIT, type_PAYMENT, type_TRANSFER.
    - Columns are reordered to match metadata['features'].
    - Unused dataset columns (step, nameOrig, nameDest, isFraud,
      isFlaggedFraud) are excluded.
    """
    row: Dict[str, float | int] = {
        "amount": transaction.amount,
        "oldbalanceOrg": transaction.oldbalanceOrg,
        "newbalanceOrig": transaction.newbalanceOrig,
        "oldbalanceDest": transaction.oldbalanceDest,
        "newbalanceDest": transaction.newbalanceDest,
    }

    # One-hot encode 'type' across all 5 categories seen during training.
    for category in VALID_TRANSACTION_TYPES:
        row[f"type_{category}"] = 1 if transaction.type == category else 0

    # Create a single-row DataFrame and enforce the exact feature order from metadata.
    df = pd.DataFrame([row])
    return df[feature_order]


@app.get("/")
def root() -> Dict[str, str]:
    """Return basic API name and running status."""
    return {
        "api": app_state["model_name"],
        "status": "running",
    }


@app.get("/health")
def health() -> Dict[str, Any]:
    """Return whether the model is loaded and the active decision threshold."""
    return {
        "model_loaded": app_state["model_loaded"],
        "threshold": app_state["threshold"],
    }


@app.post("/predict", response_model=PredictionResponse)
def predict(transaction: TransactionRequest) -> PredictionResponse:
    """
    Predict whether a transaction is fraudulent.

    1. Verify the model and metadata are loaded.
    2. Preprocess the transaction to match the 10 training features.
    3. Compute the fraud probability using the XGBoost model.
    4. Compare probability against the metadata threshold.
    """
    model: Optional[xgb.Booster] = app_state["model"]
    threshold: Optional[float] = app_state["threshold"]
    features: List[str] = app_state["features"]

    if not app_state["model_loaded"] or model is None or threshold is None or not features:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Fraud detection model is currently unavailable.",
        )

    try:
        input_df = preprocess_transaction(transaction, features)

        # Convert the prepared DataFrame to DMatrix and run native Booster prediction.
        # For binary:logistic models, predict() returns the probability of class 1 (FRAUD).
        dmatrix = xgb.DMatrix(input_df)
        fraud_probability = float(model.predict(dmatrix)[0])

        is_fraud = fraud_probability >= threshold
        prediction: Literal["FRAUD", "LEGITIMATE"] = (
            "FRAUD" if is_fraud else "LEGITIMATE"
        )
        risk_level: Literal["HIGH", "LOW"] = "HIGH" if is_fraud else "LOW"

        return PredictionResponse(
            fraud_probability=fraud_probability,
            prediction=prediction,
            threshold=threshold,
            risk_level=risk_level,
        )
    except HTTPException:
        raise
    except Exception:
        logger.exception("Error during fraud prediction.")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to process prediction request.",
        )
