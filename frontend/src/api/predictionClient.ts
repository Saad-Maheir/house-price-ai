import type { PredictionRequest, PredictionResponse } from "../types/prediction";

const baseUrl = import.meta.env.VITE_API_BASE_URL;

export async function requestPrediction(listing: PredictionRequest): Promise<PredictionResponse> {
  if (!baseUrl) {
    throw new Error("VITE_API_BASE_URL is not set — copy frontend/.env.example to .env");
  }

  let response: Response;
  try {
    response = await fetch(`${baseUrl}/predict`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(listing),
    });
  } catch {
    throw new Error("Could not reach the prediction API — is the backend running on " + baseUrl + "?");
  }

  if (!response.ok) {
    throw new Error(`The API rejected the request (HTTP ${response.status}) — check the entered values`);
  }
  return response.json();
}
