from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

Furnishing = Literal["Furnished", "Semi-Furnished", "Unfurnished"]
Transaction = Literal["New Property", "Resale", "Other"]
Ownership = Literal["Freehold", "Leasehold", "Co-operative Society", "Power Of Attorney"]
Facing = Literal[
    "East", "West", "North", "South",
    "North - East", "North - West", "South - East", "South - West",
]


class PredictionRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    location: str = Field(min_length=1, max_length=64)
    # strict=True so booleans and numeric strings are rejected instead of coerced
    carpet_area_sqft: float = Field(gt=0, le=100_000, strict=True)
    floor_num: int = Field(ge=-1, le=200, strict=True)
    bathroom: int = Field(ge=0, le=20, strict=True)
    balcony: int = Field(ge=0, le=20, strict=True)
    furnishing: Furnishing
    transaction: Transaction
    ownership: Ownership
    facing: Facing


class PredictionResponse(BaseModel):
    predicted_price: float
