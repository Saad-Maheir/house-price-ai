import pytest
from fastapi.testclient import TestClient

from app.main import app

VALID_LISTING = {
    "location": "mumbai",
    "carpet_area_sqft": 850,
    "floor_num": 3,
    "bathroom": 2,
    "balcony": 1,
    "furnishing": "Semi-Furnished",
    "transaction": "Resale",
    "ownership": "Freehold",
    "facing": "East",
}


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as client:
        yield client


def test_health(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_predict_returns_positive_price(client):
    response = client.post("/predict", json=VALID_LISTING)
    assert response.status_code == 200
    assert response.json()["predicted_price"] > 0


def test_predict_unknown_location_falls_back_to_other(client):
    response = client.post("/predict", json={**VALID_LISTING, "location": "atlantis"})
    assert response.status_code == 200
    assert response.json()["predicted_price"] > 0


def test_predict_rejects_negative_area(client):
    response = client.post("/predict", json={**VALID_LISTING, "carpet_area_sqft": -50})
    assert response.status_code == 422


def test_predict_rejects_missing_field(client):
    payload = {key: value for key, value in VALID_LISTING.items() if key != "bathroom"}
    response = client.post("/predict", json=payload)
    assert response.status_code == 422


def test_predict_rejects_boolean_bathroom(client):
    response = client.post("/predict", json={**VALID_LISTING, "bathroom": True})
    assert response.status_code == 422


def test_predict_rejects_unknown_furnishing(client):
    response = client.post("/predict", json={**VALID_LISTING, "furnishing": "Golden"})
    assert response.status_code == 422


def test_predict_rejects_extra_fields(client):
    response = client.post("/predict", json={**VALID_LISTING, "admin": True})
    assert response.status_code == 422
