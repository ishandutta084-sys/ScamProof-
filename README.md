# ScamProof

**Your safety before every payment.**

ScamProof is an Android financial risk assistant that helps users check transactions, suspicious messages, UPI IDs and payment QR codes before sending money.

## Features

- **Transaction fraud detection:** An XGBoost model scores transaction details through a FastAPI backend and returns a fraud probability and risk level.
- **Message checker:** Flags suspicious messages using warning signs such as urgency, impersonation and requests for sensitive information.
- **UPI ID checker:** Checks a recipient's UPI ID for potential warning signs.
- **QR scanner:** Uses the Android camera to scan and inspect UPI payment QR payloads.

The Android app is built with React Native and Expo. Transaction scoring uses the deployed backend; the message, UPI ID and QR checks run in the app.

## Download the Android app

[Open the Android APK build on Expo](https://expo.dev/accounts/ishan02/projects/scamproof/builds/33fab702-81a4-4a03-9d9d-13e78496964)

Open the link on an Android device and follow the installation instructions. An internet connection is required for transaction scoring.

## Architecture

```text
Android app (React Native / Expo)
  |
  +-- Transaction details --> FastAPI /predict
  |                              |
  |                         XGBoost model
  |                              |
  |                         Risk result
  |
  +-- Message checker
  +-- UPI ID checker
  +-- Camera --> QR payload parser
```

## Model and evaluation

The transaction model was trained on the synthetic PaySim mobile-money dataset. It uses transaction type, amount and account balances as inputs. Five one-hot-encoded transaction types and five numeric fields make up the model's 10 features.

Reported results on the held-out PaySim test split:

| Metric | Value |
|---|---:|
| Precision | 0.9935 |
| Recall | 0.7598 |
| F1 score | 0.8611 |
| PR-AUC | 0.9717 |
| ROC-AUC | 0.9999 |
| Decision threshold | 0.99683976 |

These results apply to the synthetic test split. They do not establish performance on real Indian UPI transactions.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | API status |
| GET | `/health` | Model status and active threshold |
| POST | `/predict` | Score a transaction |

Example request to `/predict`:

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

## Project structure

```text
SCAMPROOF/
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   └── models/
│       ├── scamproof_metadata.json
│       └── scamproof_xgboost.json
├── mobile/
│   ├── app/
│   ├── assets/
│   ├── components/
│   ├── services/
│   ├── utils/
│   ├── app.json
│   ├── eas.json
│   └── package.json
└── README.md
```

## Run locally

### Backend

From the project root in PowerShell:

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload
```

Open `http://127.0.0.1:8000/docs` to test the API.

### Mobile app

From the project root:

```powershell
cd mobile
npm ci
Copy-Item .env.example .env
npx expo start
```

Configure `.env` with the backend URL before starting the app. A physical phone needs a reachable backend address; `127.0.0.1` on the phone refers to the phone itself.

## Limitations and responsible use

- The model has not been independently validated on real UPI or banking fraud.
- A low-risk result does not guarantee that a payment or recipient is safe.
- ScamProof does not automatically access payment apps or bank transaction databases.
- The checks provide risk signals, not a guarantee or a substitute for verifying a payment with your bank or payment provider.
