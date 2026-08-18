import { Link, Navigate, useLocation } from "react-router-dom";

import type { PredictionRequest } from "../types/prediction";

interface ResultState {
  listing: PredictionRequest;
  predictedPrice: number;
}

function formatIndianPrice(rupees: number): string {
  if (rupees >= 1e7) {
    return `₹ ${(rupees / 1e7).toFixed(2)} Cr`;
  }
  return `₹ ${(rupees / 1e5).toFixed(1)} Lac`;
}

export default function ResultPage() {
  const { state } = useLocation();
  if (!state) {
    return <Navigate to="/" replace />;
  }
  const { listing, predictedPrice } = state as ResultState;

  return (
    <main className="page">
      <h1>Estimated price</h1>
      <p className="price">{formatIndianPrice(predictedPrice)}</p>
      <dl className="listing-summary">
        <div>
          <dt>City</dt>
          <dd>{listing.location}</dd>
        </div>
        <div>
          <dt>Carpet area</dt>
          <dd>{listing.carpet_area_sqft.toLocaleString()} sqft</dd>
        </div>
        <div>
          <dt>Floor</dt>
          <dd>{listing.floor_num}</dd>
        </div>
        <div>
          <dt>Bathrooms</dt>
          <dd>{listing.bathroom}</dd>
        </div>
        <div>
          <dt>Balconies</dt>
          <dd>{listing.balcony}</dd>
        </div>
        <div>
          <dt>Furnishing</dt>
          <dd>{listing.furnishing}</dd>
        </div>
        <div>
          <dt>Transaction</dt>
          <dd>{listing.transaction}</dd>
        </div>
        <div>
          <dt>Ownership</dt>
          <dd>{listing.ownership}</dd>
        </div>
        <div>
          <dt>Facing</dt>
          <dd>{listing.facing}</dd>
        </div>
      </dl>
      <Link className="back-link" to="/">
        Estimate another property
      </Link>
    </main>
  );
}
