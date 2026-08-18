import json
from pathlib import Path

import joblib
import pandas as pd
from sklearn.pipeline import Pipeline


def load_pipeline(model_path: Path) -> Pipeline:
    if not model_path.is_file():
        raise RuntimeError(
            f"Model file not found at '{model_path}'. "
            "Run the notebook and copy house_price.pkl into backend/models/."
        )
    return joblib.load(model_path)


def load_locations(locations_path: Path) -> frozenset[str]:
    if not locations_path.is_file():
        raise RuntimeError(
            f"Locations file not found at '{locations_path}'. "
            "Run the notebook and copy locations.json into backend/models/."
        )
    with open(locations_path, encoding="utf-8") as f:
        return frozenset(json.load(f))


def predict_price(pipeline: Pipeline, listing: pd.DataFrame) -> float:
    return float(pipeline.predict(listing)[0])
