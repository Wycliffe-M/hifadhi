import { useEffect, useState } from "react";
import api from "../api.js";
import Field from "../components/Field.jsx";
import SelectField from "../components/SelectField.jsx";
import {
  LOSS_CAUSES,
  causeLabel,
  errorMessage,
  formatDate,
  formatKg,
} from "../utils.js";

export default function LogLoss() {
  const [crops, setCrops] = useState([]);
  const [losses, setLosses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [cropId, setCropId] = useState("");
  const [cause, setCause] = useState("");
  const [quantityKg, setQuantityKg] = useState("");
  const [notes, setNotes] = useState("");

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [cropsRes, lossesRes] = await Promise.all([
          api.get("/crops"),
          api.get("/losses"),
        ]);
        if (!cancelled) {
          setCrops(cropsRes.data);
          setLosses(lossesRes.data);
        }
      } catch (err) {
        if (!cancelled) setLoadError(errorMessage(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSaved(null);
    setSaving(true);
    try {
      const body = {
        cropId: Number(cropId),
        cause,
        quantityKg: Number(quantityKg),
      };
      if (notes.trim() !== "") body.notes = notes.trim();

      const { data } = await api.post("/losses", body);
      setSaved(data);
      setLosses((prev) => [data, ...prev]);
      setCause("");
      setQuantityKg("");
      setNotes("");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="text-lg">Loading...</p>;
  if (loadError) {
    return (
      <p role="alert" className="rounded-lg bg-red-100 p-3 text-red-900">
        {loadError}
      </p>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-brand">Log a loss</h1>
      <p className="mt-1 text-slate-700">
        A loss cannot be larger than the stock you have of that crop.
      </p>

      {saved && (
        <div
          role="status"
          className="mt-4 rounded-lg border-2 border-brand bg-green-50 p-4"
        >
          <p className="font-semibold text-brand">Loss recorded</p>
          <p className="mt-1">
            {saved.crop.name} · {formatKg(saved.quantityKg)} ·{" "}
            {causeLabel(saved.cause)}
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <SelectField
          label="Crop"
          id="crop"
          value={cropId}
          onChange={(e) => setCropId(e.target.value)}
          required
        >
          <option value="">Select a crop</option>
          {crops.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </SelectField>

        <SelectField
          label="Cause"
          id="cause"
          value={cause}
          onChange={(e) => setCause(e.target.value)}
          required
        >
          <option value="">Select a cause</option>
          {LOSS_CAUSES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </SelectField>

        <Field
          label="Quantity lost (kg)"
          id="quantity"
          type="number"
          inputMode="decimal"
          min="0.01"
          max="100000"
          step="0.01"
          value={quantityKg}
          onChange={(e) => setQuantityKg(e.target.value)}
          required
        />

        <Field
          label="Notes (optional)"
          id="notes"
          type="text"
          maxLength={500}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        {error && (
          <p role="alert" className="rounded-lg bg-red-100 p-3 text-red-900">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className="min-h-12 w-full rounded-lg bg-brand text-lg font-semibold text-white disabled:opacity-60"
        >
          {saving ? "Saving..." : "Record loss"}
        </button>
      </form>

      <h2 className="mt-8 text-xl font-bold">Recent losses</h2>
      {losses.length === 0 ? (
        <p className="mt-2 text-lg">No losses recorded yet.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {losses.map((l) => (
            <li
              key={l.id}
              className="rounded-lg border-2 border-slate-300 bg-white p-4"
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-lg font-semibold">{l.crop.name}</span>
                <span className="text-lg font-bold">
                  {formatKg(l.quantityKg)}
                </span>
              </div>
              <p className="mt-1 text-slate-700">{causeLabel(l.cause)}</p>
              {l.notes && <p className="mt-1 text-sm">{l.notes}</p>}
              <p className="text-sm text-slate-700">
                {formatDate(l.occurredAt)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
