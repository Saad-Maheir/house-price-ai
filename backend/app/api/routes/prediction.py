import logging

from fastapi import APIRouter, Request

from app.schemas.prediction import PredictionRequest, PredictionResponse
from app.services.inference import predict_price
from app.services.preprocessing import request_to_frame

router = APIRouter()
logger = logging.getLogger(__name__)


@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@router.post("/predict", response_model=PredictionResponse)
def predict(payload: PredictionRequest, request: Request) -> PredictionResponse:
    listing = request_to_frame(payload, request.app.state.known_locations)
    price = predict_price(request.app.state.pipeline, listing)
    # log the mapped location, never the raw string — user input does not belong in logs
    logger.info("predicted %.0f for %s / %.0f sqft",
                price, listing.at[0, "location_grouped"], payload.carpet_area_sqft)
    return PredictionResponse(predicted_price=price)
