import { useState } from 'react'
import type { Currency, Persona } from './types'
import { CURRENCIES } from './types'

export type GastoFormValues = {
  desc: string
  amount: number
  paidBy: string
  currency: Currency
  splitWith: string[]
}

interface Props {
  personas: Persona[]
  initial?: Partial<GastoFormValues>
  submitLabel: string
  onSubmit: (v: GastoFormValues) => void
  onCancel: () => void
}

export default function GastoForm({ personas, initial, submitLabel, onSubmit, onCancel }: Props) {
  const [desc, setDesc] = useState(initial?.desc ?? '')
  const [amount, setAmount] = useState(initial?.amount != null ? String(initial.amount) : '')
  const [paidBy, setPaidBy] = useState(initial?.paidBy ?? personas[0]?.id ?? '')
  const [currency, setCurrency] = useState<Currency>(initial?.currency ?? 'JPY')
  const [splitWith, setSplitWith] = useState<string[]>(
    initial?.splitWith?.length ? initial.splitWith : personas.map((p) => p.id)
  )

  function toggleSplit(id: string) {
    setSplitWith((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const parsedAmount = parseFloat(amount)
  const isValid = desc.trim().length > 0 && !Number.isNaN(parsedAmount) && parsedAmount > 0 && splitWith.length > 0

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!isValid) return
    onSubmit({
      desc: desc.trim(),
      amount: parsedAmount,
      paidBy,
      currency,
      splitWith,
    })
  }

  return (
    <form className="gasto-form" onSubmit={handleSubmit}>
      <p className="gasto-label">Detalle</p>
      <input
        className="gasto-input"
        placeholder="Descripción (ej: Almuerzo ramen)"
        value={desc}
        onChange={(e) => setDesc(e.target.value)}
        maxLength={60}
      />
      <div className="gasto-currency-row">
        {(Object.keys(CURRENCIES) as Currency[]).map((c) => (
          <button
            key={c}
            type="button"
            className={`gasto-currency-btn${currency === c ? ' gasto-currency-btn--on' : ''}`}
            onClick={() => setCurrency(c)}
          >
            {CURRENCIES[c].symbol} {c}
          </button>
        ))}
      </div>
      <div className="gasto-row" style={{ marginBottom: 12 }}>
        <input
          className="gasto-input gasto-input--amount"
          placeholder="Monto"
          type="number"
          inputMode="decimal"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          min="0"
          style={{ marginBottom: 0 }}
        />
        <select className="gasto-select" value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
          {personas.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      <p className="gasto-label" style={{ marginBottom: 8 }}>
        Dividir entre
      </p>
      <div className="gasto-split-grid">
        {personas.map((p) => {
          const on = splitWith.includes(p.id)
          return (
            <button
              key={p.id}
              type="button"
              className={`gasto-split-chip${on ? ' gasto-split-chip--on' : ''}`}
              onClick={() => toggleSplit(p.id)}
            >
              <span className="gasto-split-dot">
                {on && (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="currentColor"
                      d="M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17Z"
                    />
                  </svg>
                )}
              </span>
              {p.name}
            </button>
          )
        })}
      </div>

      <div className="gasto-form-actions">
        <button type="button" className="gasto-cancel-btn" onClick={onCancel}>
          Cancelar
        </button>
        <button className="gasto-submit-btn" type="submit" disabled={!isValid}>
          {submitLabel}
        </button>
      </div>
    </form>
  )
}
