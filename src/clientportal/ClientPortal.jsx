import { useState } from "react";
import "./ClientPortal.css";
import { useNavigate } from "react-router-dom";
import API_URL from "../config/api";

const ClientPortal = () => {
  const [clientCode, setClientCode] = useState("");
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!clientCode.trim()) {
      setError("Please enter your client code.");
      return;
    }

    setIsLoading(true);

    const normalizedCode = clientCode.trim().toUpperCase();

    try {
      const response = await fetch(
        `${API_URL}/tracker/validate?clientCode=${encodeURIComponent(normalizedCode)}`,
      );

      if (!response.ok) {
        setError("Invalid or inactive client code.");
        return;
      }

      localStorage.setItem("clientCode", normalizedCode);
      navigate("/dashboard");
    } catch {
      setError("Unable to connect to the server. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="client-portal">
      <div className="client-portal-card">
        <button className="back-button" onClick={() => navigate("/")}>
          ← Back
        </button>
        <h1>Client Portal</h1>

        <p className="portal-subtitle">
          Enter your client code to access your dashboard.
        </p>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Enter client code"
            value={clientCode}
            onChange={(e) => setClientCode(e.target.value)}
          />

          <button type="submit" disabled={isLoading}>
            {isLoading ? "Checking..." : "Continue"}
          </button>
        </form>

        {error && <p className="portal-error">{error}</p>}

        <p className="portal-note">
          Client dashboard is currently under development. Please use the client
          code provided once access becomes available.
        </p>
      </div>
    </section>
  );
};

export default ClientPortal;
