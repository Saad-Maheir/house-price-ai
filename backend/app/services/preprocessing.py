import pandas as pd

from app.schemas.prediction import PredictionRequest


def request_to_frame(request: PredictionRequest, known_locations: frozenset[str]) -> pd.DataFrame:
    """Build the one-row frame the training pipeline expects, column names included."""
    location = request.location.strip().lower()
    if location not in known_locations:
        location = "other"
    return pd.DataFrame([{
        "carpet_area_sqft": request.carpet_area_sqft,
        "floor_num": float(request.floor_num),
        "bathroom": float(request.bathroom),
        "balcony": float(request.balcony),
        "location_grouped": location,
        "Furnishing": request.furnishing,
        "Transaction": request.transaction,
        "Ownership": request.ownership,
        "facing": request.facing,
    }])
