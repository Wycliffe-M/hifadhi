import { useEffect, useState } from 'react'
import api from '../api.js'
import { errorMessage, formatDate, formatKg } from '../utils.js'

export default function MyDeliveries() {
  const [deliveries, setDeliveries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const { data } = await api.get('/deliveries/mine')
        if (!cancelled) setDeliveries(data)
      } catch (err) {
        if (!cancelled) setError(errorMessage(err))
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  if (loading) return <p className="text-lg">Loading...</p>
  if (error) {
    return (
      <p role="alert" className="rounded-lg bg-red-100 p-3 text-red-900">
        {error}
      </p>
    )
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-brand">My deliveries</h1>

      {deliveries.length === 0 ? (
        <p className="mt-4 text-lg">
          No deliveries yet. When you deliver produce, the officer records it
          and your receipt appears here.
        </p>
      ) : (
        <ul className="mt-4 space-y-3">
          {deliveries.map((d) => (
            <li
              key={d.id}
              className="rounded-lg border-2 border-slate-300 bg-white p-4"
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-lg font-semibold">{d.crop.name}</span>
                <span className="text-lg font-bold">
                  {formatKg(d.quantityKg)}
                </span>
              </div>
              <p className="mt-1 text-slate-700">
                {d.grade === 'REJECTED' ? 'Rejected' : `Grade ${d.grade}`}
                {d.moisturePct != null &&
                  ` · Moisture ${Number(d.moisturePct)}%`}
              </p>
              <p className="mt-1 font-mono text-sm">{d.receiptNo}</p>
              <p className="text-sm text-slate-700">
                {formatDate(d.deliveredAt)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}