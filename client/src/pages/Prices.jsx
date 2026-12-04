import { useEffect, useState } from 'react'
import api from '../api.js'
import Field from '../components/Field.jsx'
import SelectField from '../components/SelectField.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { errorMessage, formatDate, formatPrice } from '../utils.js'

export default function Prices() {
  const { user } = useAuth()
  const isOfficer = user.role === 'OFFICER'

  const [prices, setPrices] = useState([])
  const [crops, setCrops] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  const [cropId, setCropId] = useState('')
  const [market, setMarket] = useState('')
  const [pricePerKg, setPricePerKg] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(null)

  // The board: loads on first render and again after each new report.
  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const { data } = await api.get('/prices')
        if (!cancelled) setPrices(data)
      } catch (err) {
        if (!cancelled) setLoadError(errorMessage(err))
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [reloadKey])

  // Only officers need the crop list, for the form.
  useEffect(() => {
    if (!isOfficer) return undefined
    let cancelled = false
    async function loadCrops() {
      try {
        const { data } = await api.get('/crops')
        if (!cancelled) setCrops(data)
      } catch (err) {
        if (!cancelled) setLoadError(errorMessage(err))
      }
    }
    loadCrops()
    return () => {
      cancelled = true
    }
  }, [isOfficer])

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSaved(null)
    setSaving(true)
    try {
      const { data } = await api.post('/prices', {
        cropId: Number(cropId),
        market: market.trim(),
        pricePerKg: Number(pricePerKg),
      })
      setSaved(data)
      setCropId('')
      setPricePerKg('')
      setReloadKey((key) => key + 1)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <p className="text-lg">Loading...</p>
  if (loadError) {
    return (
      <p role="alert" className="rounded-lg bg-red-100 p-3 text-red-900">
        {loadError}
      </p>
    )
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-brand">Price board</h1>
      <p className="mt-1 text-slate-700">
        The latest price reported for each crop. Prices are reported by
        cooperative officers and are not verified.
      </p>

      {prices.length === 0 ? (
        <p className="mt-4 text-lg">No prices reported yet.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {prices.map((p) => (
            <li
              key={p.id}
              className="rounded-lg border-2 border-slate-300 bg-white p-4"
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-lg font-semibold">{p.crop.name}</span>
                <span className="text-lg font-bold">
                  {formatPrice(p.pricePerKg)}
                </span>
              </div>
              <p className="mt-1 text-slate-700">{p.market}</p>
              <p className="text-sm text-slate-700">
                {p.cooperative.name} ({p.cooperative.county})
              </p>
              <p className="text-sm text-slate-700">
                Reported {formatDate(p.reportedAt)}
              </p>
            </li>
          ))}
        </ul>
      )}

      {isOfficer && (
        <div className="mt-8">
          <h2 className="text-xl font-bold">Report a price</h2>

          {saved && (
            <div
              role="status"
              className="mt-3 rounded-lg border-2 border-brand bg-green-50 p-4"
            >
              <p className="font-semibold text-brand">Price reported</p>
              <p className="mt-1">
                {saved.crop.name} · {formatPrice(saved.pricePerKg)} ·{' '}
                {saved.market}
              </p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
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

            <Field
              label="Market"
              id="market"
              type="text"
              minLength={2}
              maxLength={100}
              placeholder="e.g. Wakulima Market"
              value={market}
              onChange={(e) => setMarket(e.target.value)}
              required
            />

            <Field
              label="Price per kg (KES)"
              id="price"
              type="number"
              inputMode="decimal"
              min="0.01"
              max="100000"
              step="0.01"
              value={pricePerKg}
              onChange={(e) => setPricePerKg(e.target.value)}
              required
            />

            {error && (
              <p
                role="alert"
                className="rounded-lg bg-red-100 p-3 text-red-900"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="min-h-12 w-full rounded-lg bg-brand text-lg font-semibold text-white disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Report price'}
            </button>
          </form>
        </div>
      )}
    </div>
  )
}