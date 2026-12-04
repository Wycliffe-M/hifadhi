import { useEffect, useState } from 'react'
import api from '../api.js'
import Field from '../components/Field.jsx'
import SelectField from '../components/SelectField.jsx'
import { errorMessage, formatKg } from '../utils.js'

const GRADES = ['A', 'B', 'C', 'REJECTED']

export default function RecordDelivery() {
  const [members, setMembers] = useState([])
  const [crops, setCrops] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const [farmerId, setFarmerId] = useState('')
  const [cropId, setCropId] = useState('')
  const [quantityKg, setQuantityKg] = useState('')
  const [grade, setGrade] = useState('A')
  const [moisturePct, setMoisturePct] = useState('')

  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [receipt, setReceipt] = useState(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const [membersRes, cropsRes] = await Promise.all([
          api.get('/members'),
          api.get('/crops'),
        ])
        if (!cancelled) {
          setMembers(membersRes.data)
          setCrops(cropsRes.data)
        }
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
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setReceipt(null)
    setSaving(true)
    try {
      const body = {
        farmerId: Number(farmerId),
        cropId: Number(cropId),
        quantityKg: Number(quantityKg),
        grade,
      }
      if (moisturePct !== '') body.moisturePct = Number(moisturePct)

      const { data } = await api.post('/deliveries', body)
      setReceipt(data)
      // Ready for the next delivery: keep the crop and grade, clear the rest.
      setFarmerId('')
      setQuantityKg('')
      setMoisturePct('')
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
      <h1 className="text-2xl font-bold text-brand">Record delivery</h1>

      {receipt && (
        <div
          role="status"
          className="mt-4 rounded-lg border-2 border-brand bg-green-50 p-4"
        >
          <p className="font-semibold text-brand">Delivery recorded</p>
          <p className="mt-1 font-mono text-xl font-bold">{receipt.receiptNo}</p>
          <p className="mt-1">
            {receipt.farmer.name} · {receipt.crop.name} ·{' '}
            {formatKg(receipt.quantityKg)} · Grade {receipt.grade}
          </p>
          {receipt.grade === 'REJECTED' && (
            <p className="mt-1 text-sm">
              Rejected deliveries are not counted as stock.
            </p>
          )}
        </div>
      )}

      {members.length === 0 ? (
        <p className="mt-4 text-lg">
          Your cooperative has no registered farmers yet.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <SelectField
            label="Farmer"
            id="farmer"
            value={farmerId}
            onChange={(e) => setFarmerId(e.target.value)}
            required
          >
            <option value="">Select a farmer</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.phone})
              </option>
            ))}
          </SelectField>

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
            label="Quantity (kg)"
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

          <SelectField
            label="Grade"
            id="grade"
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
          >
            {GRADES.map((g) => (
              <option key={g} value={g}>
                {g === 'REJECTED' ? 'Rejected' : `Grade ${g}`}
              </option>
            ))}
          </SelectField>

          <Field
            label="Moisture % (optional)"
            id="moisture"
            type="number"
            inputMode="decimal"
            min="0"
            max="100"
            step="0.1"
            value={moisturePct}
            onChange={(e) => setMoisturePct(e.target.value)}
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
            {saving ? 'Saving...' : 'Record delivery'}
          </button>
        </form>
      )}
    </div>
  )
}