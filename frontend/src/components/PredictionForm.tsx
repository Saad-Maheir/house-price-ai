import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";

import { requestPrediction } from "../api/predictionClient";
import locations from "../data/locations.json";
import {
  FACING_OPTIONS,
  FURNISHING_OPTIONS,
  OWNERSHIP_OPTIONS,
  TRANSACTION_OPTIONS,
} from "../types/prediction";
import type { Facing, Furnishing, Ownership, PredictionRequest, Transaction } from "../types/prediction";

interface FormValues {
  location: string;
  carpetAreaSqft: string;
  floorNum: string;
  bathroom: string;
  balcony: string;
  furnishing: Furnishing;
  transaction: Transaction;
  ownership: Ownership;
  facing: Facing;
}

const initialValues: FormValues = {
  location: "",
  carpetAreaSqft: "",
  floorNum: "0",
  bathroom: "1",
  balcony: "0",
  furnishing: "Semi-Furnished",
  transaction: "Resale",
  ownership: "Freehold",
  facing: "East",
};

function validate(values: FormValues): Partial<Record<keyof FormValues, string>> {
  const errors: Partial<Record<keyof FormValues, string>> = {};
  const area = Number(values.carpetAreaSqft);
  const floor = Number(values.floorNum);
  const bathroom = Number(values.bathroom);
  const balcony = Number(values.balcony);

  if (!values.location) {
    errors.location = "Pick the city the property is in";
  }
  if (!values.carpetAreaSqft || Number.isNaN(area) || area <= 0) {
    errors.carpetAreaSqft = "Carpet area must be a positive number of square feet";
  } else if (area > 100_000) {
    errors.carpetAreaSqft = "Carpet area above 100,000 sqft is not supported";
  }
  if (values.floorNum === "" || !Number.isInteger(floor) || floor < -1 || floor > 200) {
    errors.floorNum = "Floor must be a whole number between -1 (basement) and 200";
  }
  if (values.bathroom === "" || !Number.isInteger(bathroom) || bathroom < 0 || bathroom > 20) {
    errors.bathroom = "Bathrooms must be a whole number between 0 and 20";
  }
  if (values.balcony === "" || !Number.isInteger(balcony) || balcony < 0 || balcony > 20) {
    errors.balcony = "Balconies must be a whole number between 0 and 20";
  }
  return errors;
}

export default function PredictionForm() {
  const [values, setValues] = useState<FormValues>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<keyof FormValues, string>>>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const setField = (field: keyof FormValues) => (value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
  };

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const validationErrors = validate(values);
    setErrors(validationErrors);
    setApiError(null);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const listing: PredictionRequest = {
      location: values.location,
      carpet_area_sqft: Number(values.carpetAreaSqft),
      floor_num: Number(values.floorNum),
      bathroom: Number(values.bathroom),
      balcony: Number(values.balcony),
      furnishing: values.furnishing,
      transaction: values.transaction,
      ownership: values.ownership,
      facing: values.facing,
    };

    setSubmitting(true);
    try {
      const { predicted_price } = await requestPrediction(listing);
      navigate("/result", { state: { listing, predictedPrice: predicted_price } });
    } catch (error) {
      setApiError(error instanceof Error ? error.message : "Something went wrong — try again");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="prediction-form" onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor="location">City</label>
        <select
          id="location"
          value={values.location}
          onChange={(e) => setField("location")(e.target.value)}
        >
          <option value="" disabled>
            Select a city
          </option>
          {locations.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </select>
        {errors.location && <p className="field-error">{errors.location}</p>}
      </div>

      <div className="field">
        <label htmlFor="area">Carpet area (sqft)</label>
        <input
          id="area"
          type="number"
          min={1}
          max={100000}
          placeholder="e.g. 850"
          value={values.carpetAreaSqft}
          onChange={(e) => setField("carpetAreaSqft")(e.target.value)}
        />
        {errors.carpetAreaSqft && <p className="field-error">{errors.carpetAreaSqft}</p>}
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="floor">Floor</label>
          <input
            id="floor"
            type="number"
            min={-1}
            max={200}
            value={values.floorNum}
            onChange={(e) => setField("floorNum")(e.target.value)}
          />
          {errors.floorNum && <p className="field-error">{errors.floorNum}</p>}
        </div>
        <div className="field">
          <label htmlFor="bathroom">Bathrooms</label>
          <input
            id="bathroom"
            type="number"
            min={0}
            max={20}
            value={values.bathroom}
            onChange={(e) => setField("bathroom")(e.target.value)}
          />
          {errors.bathroom && <p className="field-error">{errors.bathroom}</p>}
        </div>
        <div className="field">
          <label htmlFor="balcony">Balconies</label>
          <input
            id="balcony"
            type="number"
            min={0}
            max={20}
            value={values.balcony}
            onChange={(e) => setField("balcony")(e.target.value)}
          />
          {errors.balcony && <p className="field-error">{errors.balcony}</p>}
        </div>
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="furnishing">Furnishing</label>
          <select
            id="furnishing"
            value={values.furnishing}
            onChange={(e) => setField("furnishing")(e.target.value)}
          >
            {FURNISHING_OPTIONS.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="transaction">Transaction</label>
          <select
            id="transaction"
            value={values.transaction}
            onChange={(e) => setField("transaction")(e.target.value)}
          >
            {TRANSACTION_OPTIONS.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="ownership">Ownership</label>
          <select
            id="ownership"
            value={values.ownership}
            onChange={(e) => setField("ownership")(e.target.value)}
          >
            {OWNERSHIP_OPTIONS.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="facing">Facing</label>
          <select
            id="facing"
            value={values.facing}
            onChange={(e) => setField("facing")(e.target.value)}
          >
            {FACING_OPTIONS.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </div>
      </div>

      {apiError && <p className="api-error">{apiError}</p>}

      <button type="submit" disabled={submitting}>
        {submitting ? "Estimating…" : "Estimate price"}
      </button>
    </form>
  );
}
