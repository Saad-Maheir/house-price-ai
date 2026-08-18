import PredictionForm from "../components/PredictionForm";

export default function HomePage() {
  return (
    <main className="page">
      <h1>House price prediction</h1>
      <p className="subtitle">
        Describe an Indian property listing and get an estimated asking price, powered by a model
        trained on ~174k real listings.
      </p>
      <PredictionForm />
    </main>
  );
}
