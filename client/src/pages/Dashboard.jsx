import { useEffect, useState } from "react";
import api from "../api.js";
import { causeLabel, errorMessage, formatKg } from "../utils.js";

// A horizontal bar. The width is the percentage, capped at 100.
function Bar({ percent }) {
  return (
    <div className="h-3 w-full rounded bg-slate-200" role="presentation">
      <div
        className="h-3 rounded bg-brand"
        style={{ width: `${Math.min(Math.max(percent, 0), 100)}%` }}
      />
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div className="rounded-lg border-2 border-slate-300 bg-white p-4">
      <p className="text-sm uppercase tracking-wide text-slate-700">{label}</p>
      <p className="mt-1 text-2xl font-bold">{value}</p>
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const { data: summary } = await api.get("/dashboard");
        if (!cancelled) setData(summary);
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

  const isEmpty = data.receivedKg === 0 && data.lostKg === 0;

  return (
    <div>
      <h1 className="text-2xl font-bold text-brand">Loss dashboard</h1>
      <p className="mt-1 text-slate-700">
        Loss rate = kilograms lost divided by kilograms received. Rejected
        deliveries are not counted as received. The dashboard is only as
        accurate as the losses that officers record.
      </p>

      {isEmpty ? (
        <p className="mt-4 text-lg">
          Nothing to show yet. Record deliveries and losses and the summary
          appears here.
        </p>
      ) : (
        <>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <StatCard label="Received" value={formatKg(data.receivedKg)} />
            <StatCard label="Lost" value={formatKg(data.lostKg)} />
            <StatCard label="Loss rate" value={`${data.lossPct}%`} />
          </div>

          <h2 className="mt-8 text-xl font-bold">Losses by cause</h2>
          {data.byCause.length === 0 ? (
            <p className="mt-2 text-lg">No losses recorded yet.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {data.byCause.map((c) => (
                <li
                  key={c.cause}
                  className="rounded-lg border-2 border-slate-300 bg-white p-4"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-lg font-semibold">
                      {causeLabel(c.cause)}
                    </span>
                    <span className="font-bold">
                      {formatKg(c.lostKg)} · {c.shareOfLossesPct}%
                    </span>
                  </div>
                  <div className="mt-2">
                    <Bar percent={c.shareOfLossesPct} />
                  </div>
                </li>
              ))}
            </ul>
          )}

          <h2 className="mt-8 text-xl font-bold">Loss rate by crop</h2>
          {data.byCrop.length === 0 ? (
            <p className="mt-2 text-lg">No crop activity yet.</p>
          ) : (
            <div className="mt-3 overflow-x-auto rounded-lg border-2 border-slate-300 bg-white">
              <table className="w-full text-left">
                <thead className="bg-slate-100 text-sm uppercase">
                  <tr>
                    <th className="px-3 py-3">Crop</th>
                    <th className="px-3 py-3 text-right">Received</th>
                    <th className="px-3 py-3 text-right">Lost</th>
                    <th className="px-3 py-3 text-right">Loss rate</th>
                  </tr>
                </thead>
                <tbody>
                  {data.byCrop.map((c) => (
                    <tr key={c.cropId} className="border-t border-slate-200">
                      <td className="px-3 py-3 font-semibold">{c.cropName}</td>
                      <td className="px-3 py-3 text-right">
                        {formatKg(c.receivedKg)}
                      </td>
                      <td className="px-3 py-3 text-right">
                        {formatKg(c.lostKg)}
                      </td>
                      <td className="min-w-28 px-3 py-3 text-right font-bold">
                        {c.lossPct}%
                        <div className="mt-1">
                          <Bar percent={c.lossPct} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
