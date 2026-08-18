# House Price Prediction

End-to-end machine-learning web app that estimates the asking price of an Indian property
listing. A scikit-learn pipeline trained on ~174k cleaned listings is served by a FastAPI
backend and consumed by a React form: describe the property, get a price.

## Architecture

```
┌──────────────────┐  POST /predict   ┌──────────────────┐   predict()   ┌─────────────────────┐
│  React frontend  │ ───────────────► │  FastAPI backend │ ────────────► │  sklearn Pipeline    │
│  (Vite, :5173)   │ ◄─────────────── │  (uvicorn, :8000)│ ◄──────────── │  house_price.pkl     │
└──────────────────┘  predicted_price └──────────────────┘     price     └─────────────────────┘
        ▲                                                                          ▲
        │ locations.json (dropdown options)                                        │
        └────────────────── produced by notebooks/house_price_model.ipynb ─────────┘
```

The notebook owns all preprocessing decisions: parsing prices ("42 Lac" → 4,200,000) and
areas ("140 sqm" → sqft), extracting floors, grouping locations, trimming outliers, and
fitting the model inside a single `Pipeline` + `ColumnTransformer`. Because encoding lives
inside the exported pickle, the backend only builds a one-row DataFrame and calls
`predict` — no duplicated preprocessing.

## Tech stack

| Layer    | Technology |
|----------|------------|
| Model    | Python 3.11, pandas, scikit-learn 1.9.0 (HistGradientBoostingRegressor) |
| Backend  | FastAPI, Pydantic v2, uvicorn, joblib |
| Frontend | React 19, TypeScript, Vite, react-router-dom |
| Tests    | pytest + httpx TestClient |

## Project structure

```
house-price-app/
├── notebooks/
│   ├── house_price_model.ipynb   # load → EDA → cleaning → training → evaluation → export
│   ├── locations.json            # 51 supported locations (50 cities + "other")
│   └── data/house_prices.csv     # raw dataset (not committed — see below)
├── backend/
│   ├── app/
│   │   ├── main.py               # app wiring: lifespan model loading, CORS
│   │   ├── api/routes/prediction.py
│   │   ├── core/config.py        # settings from .env
│   │   ├── schemas/prediction.py # request/response validation
│   │   ├── services/             # preprocessing.py, inference.py
│   │   └── utils/logging_config.py
│   ├── models/house_price.pkl    # trained pipeline served by the API
│   ├── tests/test_prediction.py
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   └── src/
│       ├── api/predictionClient.ts
│       ├── components/PredictionForm.tsx
│       ├── pages/                # HomePage, ResultPage, NotFoundPage
│       ├── types/prediction.ts
│       └── data/locations.json   # copied from notebooks/ for the dropdown
└── docs/                         # screenshots
```

## Dataset

[House Price](https://www.kaggle.com/datasets/juhibhojani/house-price) by Juhi Bhojani —
~187k Indian property listings (`house_prices.csv`, ~100 MB). It is **not** committed.

Download it into `notebooks/data/` either manually (Download button on Kaggle, unzip) or
with the Kaggle CLI:

```bash
pip install kaggle
kaggle datasets download -d juhibhojani/house-price -p notebooks/data --unzip
```

## Backend setup

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # Windows
# source .venv/bin/activate     # macOS / Linux
pip install -r requirements.txt
copy .env.example .env          # cp on macOS / Linux
uvicorn app.main:app --reload
```

The API is now on http://localhost:8000 (interactive docs at `/docs`). Run the tests with
`pytest` from the `backend/` folder.

| Env variable     | Default                      | Meaning |
|------------------|------------------------------|---------|
| `MODEL_PATH`     | `models/house_price.pkl`     | trained pipeline location |
| `LOCATIONS_PATH` | `models/locations.json`      | allowed locations list |
| `CORS_ORIGINS`   | `["http://localhost:5173"]`  | origins allowed to call the API |
| `LOG_LEVEL`      | `INFO`                       | logging verbosity |

## Frontend setup

```bash
cd frontend
npm install
copy .env.example .env          # cp on macOS / Linux
npm run dev
```

Open http://localhost:5173 with the backend running, fill the form, and submit.

| Env variable        | Default                 | Meaning |
|---------------------|-------------------------|---------|
| `VITE_API_BASE_URL` | `http://localhost:8000` | backend base URL used by the fetch client |

## API reference

`GET /health` → `{"status": "ok"}`

`POST /predict` — all fields required; categorical fields are enum-checked and numeric
fields are range-checked (invalid payloads get a 422). Unknown locations fall back to
`"other"`.

```bash
curl -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{
    "location": "mumbai",
    "carpet_area_sqft": 850,
    "floor_num": 3,
    "bathroom": 2,
    "balcony": 1,
    "furnishing": "Semi-Furnished",
    "transaction": "Resale",
    "ownership": "Freehold",
    "facing": "East"
  }'
```

```json
{"predicted_price": 17681941.76}
```

## Model performance (held-out test set, 34,853 listings)

| Model                    | MAE (₹)   | RMSE (₹)  | R²     |
|--------------------------|-----------|-----------|--------|
| **HistGradientBoosting** | 1,335,888 | 3,417,630 | 0.9229 |
| RandomForest             | 1,032,907 | 3,598,719 | 0.9146 |
| LinearRegression         | 4,151,834 | 7,237,464 | 0.6544 |

HistGradientBoosting is the served model: best RMSE/R², sub-1 MB artifact, and a shuffled
5-fold cross-validation of R² = 0.9121 ± 0.0055 confirming the score is stable across
splits. Full comparison and reasoning are in the notebook.

## Regenerating the model

Run `notebooks/house_price_model.ipynb` top to bottom (Kernel → Restart & Run All) with the
dataset in `notebooks/data/`, then copy the artifacts:

```bash
cp notebooks/house_price.pkl notebooks/locations.json backend/models/
cp notebooks/locations.json frontend/src/data/
```

The notebook and backend must use the same scikit-learn version (pinned to 1.9.0 in
`requirements.txt`) or the pickle will not load.

## Screenshots

| Prediction form | Result page |
|---|---|
| ![Prediction form](docs/screenshot-form.png) | ![Result page](docs/screenshot-result.png) |
