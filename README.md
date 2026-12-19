# ScamProof

**Your safety before every payment.**

---

## 1. Project Overview

ScamProof is an AI-powered financial security assistant designed to help users identify potentially suspicious transactions, scam messages, and payment-related warning signs before sending money.

At its current stage, ScamProof provides a working FastAPI inference backend powered by a pre-trained XGBoost fraud detection model.

---

## 2. Problem Statement

Digital payment adoption has grown rapidly, but so have payment-related scams, social engineering attacks, and fraudulent transfers. Once a digital transfer is authorized and settled, recovering lost funds is often difficult. Users need fast, accessible pre-payment risk checks to flag suspicious transaction patterns before completing a payment.

---

## 3. Key Features

### Implemented
- **Transaction Fraud Detection (XGBoost API):** Scores individual transactions (`PAYMENT`, `TRANSFER`, `CASH_OUT`, `CASH_IN`, `DEBIT`) and returns a fraud probability, binary classification (`FRAUD` / `LEGITIMATE`), active decision threshold, and risk level (`HIGH` / `LOW`).

### Planned
- **SMS / Message Scam Analysis:** NLP-based detection of phishing links, impersonation, and urgency-based scam messages.
- **QR Payment Inspection:** Pre-scan verification of payment QR payloads to detect spoofed or mismatched merchant details.
- **UPI ID Risk Checks:** Heuristic and reputation-based checks on recipient UPI handles before payment confirmation.

---

## 4. AI/ML Architecture

The fraud detection model was trained on the **PaySim** synthetic mobile-money transaction dataset:

1. **Feature Selection & Leakage Prevention:** Excluded identifier, time-step, and target/flag columns (`step`, `nameOrig`, `nameDest`, `isFraud`, `isFlaggedFraud`), retaining only transaction type, amount, and origin/destination account balances.
2. **Preprocessing & One-Hot Encoding:** The categorical `type` column is one-hot encoded into 5 binary indicators (`type_CASH_IN`, `type_CASH_OUT`, `type_DEBIT`, `type_PAYMENT`, `type_TRANSFER`) and ordered alongside the 5 numeric features (`amount`, `oldbalanceOrg`, `newbalanceOrig`, `oldbalanceDest`, `newbalanceDest`) for a total of 10 input features.
3. **Model Training:** Trained using **XGBoost** (`best_iteration: 257`) for binary classification (`binary:logistic`).
4. **Threshold Selection:** Instead of using a default `0.5` cutoff, the decision threshold (`0.9968397617340088`) was tuned and stored in metadata to prioritize high precision on imbalanced fraud data.
5. **Saved Artifacts:**
   - `backend/models/scamproof_xgboost.json` — Trained XGBoost model weights and tree structure.
   - `backend/models/scamproof_metadata.json` — Model metadata, exact feature list/order, evaluation metrics, and decision threshold.

---

## 5. Current Model Results

Reported held-out test results on the PaySim dataset:

| Metric | Value |
| :--- | :--- |
| **Precision** | `0.9935` |
| **Recall** | `0.7598` |
| **F1 Score** | `0.8611` |
| **PR-AUC** | `0.9717` |
| **ROC-AUC** | `0.9999` |
| **Decision Threshold** | `0.99683976` |

> **Important Note:** PaySim is a **synthetic** mobile-money simulation dataset. These metrics reflect performance on the PaySim test split only and **do not establish performance on real Indian UPI transactions**.

---

## 6. Backend Architecture

The backend is built with **FastAPI** (`backend/main.py`) and loads the model and metadata once at startup using FastAPI's `lifespan` handler:

- **Metadata Loading:** Reads `backend/models/scamproof_metadata.json` to retrieve the decision threshold and exact 10-feature ordering dynamically.
- **Native XGBoost Inference:** Loads `backend/models/scamproof_xgboost.json` using the native `xgb.Booster()` API (`Booster.load_model()`), avoiding runtime `scikit-learn` dependencies.
- **Preprocessing Pipeline:** Validates incoming JSON payloads with Pydantic, one-hot encodes `type` into a single-row `pandas.DataFrame` ordered to match `metadata["features"]`, converts it to `xgb.DMatrix`, and calls `Booster.predict()`.
- **Safe Error Handling:** Catches startup, validation, and inference errors without exposing internal file paths or stack traces in API responses.

---

## 7. API Endpoints

### `GET /`
Returns the API name and running status.

```json
{
  "api": "ScamProof Transaction Fraud Detector",
  "status": "running"
}
```

### `GET /health`
Returns whether the model is loaded and the active decision threshold.

```json
{
  "model_loaded": true,
  "threshold": 0.9968397617340088
}
```

### `POST /predict`
Evaluates a single transaction and returns fraud probability, classification, threshold, and risk level.

**Example Request:**
```json
{
  "type": "TRANSFER",
  "amount": 181.0,
  "oldbalanceOrg": 181.0,
  "newbalanceOrig": 0.0,
  "oldbalanceDest": 0.0,
  "newbalanceDest": 0.0
}
```

**Example Response:**
```json
{
  "fraud_probability": 0.9998669624328613,
  "prediction": "FRAUD",
  "threshold": 0.9968397617340088,
  "risk_level": "HIGH"
}
```

---

## 8. Technology Stack

- **Backend Runtime:** Python, FastAPI, Uvicorn, Pydantic
- **ML & Data Processing:** XGBoost (native Booster API), Pandas, NumPy
- **Model Training & Evaluation (offline):** Scikit-learn
- **Frontend:** Not yet implemented in this repository

---

## 9. Project Structure

```text
SCAMPROOF/
├── .gitignore
├── README.md
└── backend/
    ├── main.py
    ├── requirements.txt
    └── models/
        ├── scamproof_metadata.json
        └── scamproof_xgboost.json
```

---

## 10. Local Setup

Run the following commands in **Windows PowerShell** from the project root (`D:\SCAMPROOF`):

```powershell
# 1. Navigate to the backend directory
cd backend

# 2. Create a Python virtual environment
python -m venv venv

# 3. Activate the virtual environment
.\venv\Scripts\Activate.ps1

# 4. Install required dependencies
pip install -r requirements.txt

# 5. Start the FastAPI server with Uvicorn
uvicorn main:app --reload
```

The API will be available at `http://127.0.0.1:8000`.

---

## 11. Testing

Once the Uvicorn server is running, open the interactive Swagger UI in your browser:

- `http://127.0.0.1:8000/docs`

From `/docs`, you can test `GET /`, `GET /health`, and `POST /predict` directly with sample transaction payloads.

---

## 12. Roadmap

- [ ] SMS and message scam detection module
- [ ] QR payment payload inspection
- [ ] UPI ID / handle risk scoring
- [ ] Frontend web and mobile application integration

---

## 13. Limitations and Responsible Use

- **Synthetic Training Data:** The model is trained on the synthetic PaySim dataset and has **not** been independently validated on real-world UPI or banking fraud.
- **No Guarantee of Safety:** A `LEGITIMATE` / `LOW` risk prediction does not guarantee that a transaction or counterparty is safe.
- **No Direct Payment App Integration:** ScamProof does **not** automatically access Google Pay, PhonePe, Paytm, or bank transaction databases.
- **Decision Support Only:** Predictions are intended as informational risk signals, not as definitive financial or legal advice.

---

## 14. Project Status

- **Implemented:** Pre-trained XGBoost fraud detection model (`scamproof_xgboost.json`), model metadata (`scamproof_metadata.json`), and FastAPI inference backend (`backend/main.py`).
- **Under Development:** SMS scam analysis, QR payment inspection, UPI ID risk checks, and frontend/mobile client.
