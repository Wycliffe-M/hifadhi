import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import Field from "../components/Field.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { errorMessage } from "../utils.js";

export default function Login() {
  const { user, login } = useAuth();
  const location = useLocation();
  const [phone, setPhone] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (user) {
    return <Navigate to={location.state?.from?.pathname ?? "/"} replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(phone.trim(), pin);
    } catch (err) {
      setError(errorMessage(err));
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-md px-4 py-10">
      <h1 className="text-3xl font-bold text-brand">Hifadhi</h1>
      <p className="mt-1 text-slate-700">
        Log in with your phone number and PIN.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <Field
          label="Phone number"
          id="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="0712345678"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
        />
        <Field
          label="PIN"
          id="pin"
          type="password"
          inputMode="numeric"
          autoComplete="current-password"
          maxLength={6}
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          required
        />

        {error && (
          <p role="alert" className="rounded-lg bg-red-100 p-3 text-red-900">
            {error}
          </p>
        )}
        {loading && (
          <p className="text-sm text-slate-700">
            Signing in... the server may take up to a minute to wake up.
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="min-h-12 w-full rounded-lg bg-brand text-lg font-semibold text-white disabled:opacity-60"
        >
          {loading ? "Signing in..." : "Log in"}
        </button>
      </form>

      <p className="mt-6">
        New farmer?{" "}
        <Link to="/register" className="font-semibold text-brand underline">
          Create an account
        </Link>
      </p>
    </main>
  );
}
