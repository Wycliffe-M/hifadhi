import { useEffect, useState } from "react";
import api from "../api.js";
import { errorMessage, formatKg } from "../utils.js";

export default function Stock() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const { data } = await api.get("/stock");
        if (!cancelled) setRows(data);
      } catch (err) {
        if (!cancelled) setError(errorMessage(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return <p className="text-lg">Loading...</p>;
  if (error) {
    return (
      <p role="alert" className="rounded-lg bg-red-100 p-3 text-red-900">
        {error}
      </p>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-brand">Stock</h1>
      <p className="mt-1 text-slate-700">
        Accepted deliveries minus recorded losses. Rejected deliveries are not
        counted.
      </p>

      {rows.length === 0 ? (
        <p className="mt-4 text-lg">
          No stock yet. Record a delivery to see it here.
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-lg border-2 border-slate-300 bg-white">
          <table className="w-full text-left">
            <thead className="bg-slate-100 text-sm uppercase">
              <tr>
                <th className="px-3 py-3">Crop</th>
                <th className="px-3 py-3 text-right">Delivered</th>
                <th className="px-3 py-3 text-right">Lost</th>
                <th className="px-3 py-3 text-right">In stock</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.cropId} className="border-t border-slate-200">
                  <td className="px-3 py-3 font-semibold">{r.cropName}</td>
                  <td className="px-3 py-3 text-right">
                    {formatKg(r.deliveredKg)}
                  </td>
                  <td className="px-3 py-3 text-right">{formatKg(r.lostKg)}</td>
                  <td className="px-3 py-3 text-right font-bold">
                    {formatKg(r.stockKg)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
