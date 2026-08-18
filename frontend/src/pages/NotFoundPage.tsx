import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <main className="page">
      <h1>Page not found</h1>
      <p className="subtitle">There is nothing at this address.</p>
      <Link className="back-link" to="/">
        Back to the estimator
      </Link>
    </main>
  );
}
