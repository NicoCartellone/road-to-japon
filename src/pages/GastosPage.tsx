import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { doc, onSnapshot, setDoc } from 'firebase/firestore'
import type { FirebaseError } from 'firebase/app'
import { db } from '../lib/firebase'
import { ensureAnonymousAuth } from '../lib/auth'
import ConfirmDialog from '../shared/ui/ConfirmDialog'
import BottomSheet from '../shared/ui/BottomSheet'
import GastoForm from '../features/gastos/GastoForm'
import type { GastoFormValues } from '../features/gastos/GastoForm'
import { CURRENCIES } from '../features/gastos/types'
import type { Currency, Gasto, Persona, Phase } from '../features/gastos/types'

type Transfer = { fromId: string; toId: string; amount: number }

const DEFAULT_PERSONAS: Persona[] = [
  { id: 'p1', name: 'Gaby' },
  { id: 'p2', name: 'Mile' },
  { id: 'p3', name: 'Lucas' },
  { id: 'p4', name: 'Nico' },
]

const DOC_REF = doc(db, 'gastos', 'state')

function calcBalances(personas: Persona[], gastos: Gasto[]): Record<string, number> {
  const bal: Record<string, number> = {}
  personas.forEach((p) => (bal[p.id] = 0))
  gastos.forEach((g) => {
    const participants = g.splitWith?.length > 0 ? g.splitWith : personas.map((p) => p.id)
    if (bal[g.paidBy] !== undefined) bal[g.paidBy] += g.amount
    const share = g.amount / participants.length
    participants.forEach((id) => { if (bal[id] !== undefined) bal[id] -= share })
  })
  return bal
}

function calcTransfers(personas: Persona[], balances: Record<string, number>): Transfer[] {
  const transfers: Transfer[] = []
  const debtors = personas
    .filter((p) => balances[p.id] < -0.01)
    .map((p) => ({ id: p.id, bal: balances[p.id] }))
    .sort((a, b) => a.bal - b.bal)
  const creditors = personas
    .filter((p) => balances[p.id] > 0.01)
    .map((p) => ({ id: p.id, bal: balances[p.id] }))
    .sort((a, b) => b.bal - a.bal)

  let d = 0, c = 0
  while (d < debtors.length && c < creditors.length) {
    const amount = Math.min(-debtors[d].bal, creditors[c].bal)
    if (amount > 0.01)
      transfers.push({ fromId: debtors[d].id, toId: creditors[c].id, amount: Math.round(amount) })
    debtors[d].bal += amount
    creditors[c].bal -= amount
    if (Math.abs(debtors[d].bal) < 0.01) d++
    if (Math.abs(creditors[c].bal) < 0.01) c++
  }
  return transfers
}

function fmt(amount: number, currency: Currency) {
  const { symbol } = CURRENCIES[currency]
  if (currency === 'JPY') return `${symbol}${Math.round(amount).toLocaleString()}`
  return `${symbol}${amount.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export default function GastosPage() {
  const [personas, setPersonas] = useState<Persona[]>(DEFAULT_PERSONAS)
  const [gastos, setGastos] = useState<Gasto[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [tab, setTab] = useState<Phase>('viaje')
  const [confirmPending, setConfirmPending] = useState<{ action: () => void } | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [editing, setEditing] = useState<Gasto | null>(null)

  useEffect(() => {
    let unsub: null | (() => void) = null
    let cancelled = false
    setLoading(true)
    ensureAnonymousAuth()
      .then(() => {
        if (cancelled) return
        unsub = onSnapshot(
          DOC_REF,
          (snap) => {
            const data = snap.data()
            if (data?.personas) setPersonas(data.personas as Persona[])
            if (data?.gastos) setGastos(data.gastos as Gasto[])
            setLoading(false)
            setError(null)
          },
          (err) => {
            const e = err as FirebaseError
            setError(e?.code === 'permission-denied' ? 'Sin permisos.' : 'Error al cargar.')
            setLoading(false)
          }
        )
      })
      .catch(() => {
        if (!cancelled) { setError('No se pudo autenticar.'); setLoading(false) }
      })
    return () => { cancelled = true; if (unsub) unsub() }
  }, [])

  async function persist(p: Persona[], g: Gasto[]) {
    try {
      await ensureAnonymousAuth()
      await setDoc(DOC_REF, { personas: p, gastos: g })
      setError(null)
    } catch (err) {
      const e = err as FirebaseError
      setError(e?.code === 'permission-denied' ? 'Sin permisos.' : 'Error al guardar.')
    }
  }

  function openCreate() {
    setEditing(null)
    setSheetOpen(true)
  }

  function openEdit(g: Gasto) {
    setEditing(g)
    setSheetOpen(true)
  }

  function closeSheet() {
    setSheetOpen(false)
    setEditing(null)
  }

  async function handleSubmit(v: GastoFormValues) {
    let next: Gasto[]
    if (editing) {
      next = gastos.map((g) =>
        g.id === editing.id
          ? { ...g, desc: v.desc, amount: v.amount, paidBy: v.paidBy, currency: v.currency, splitWith: v.splitWith }
          : g
      )
    } else {
      next = [
        {
          id: `g_${Date.now()}`,
          desc: v.desc,
          amount: v.amount,
          paidBy: v.paidBy,
          date: Date.now(),
          splitWith: v.splitWith,
          currency: v.currency,
          phase: tab,
        },
        ...gastos,
      ]
    }
    setGastos(next)
    closeSheet()
    await persist(personas, next)
  }

  async function deleteGasto(id: string) {
    const next = gastos.filter((g) => g.id !== id)
    setGastos(next)
    await persist(personas, next)
  }

  const personaById = Object.fromEntries(personas.map((p) => [p.id, p.name]))
  // gastos for current tab (old gastos without phase default to 'viaje')
  const tabGastos = gastos.filter((g) => (g.phase ?? 'viaje') === tab)
  const usedCurrencies = [...new Set(tabGastos.map((g) => g.currency ?? 'JPY'))] as Currency[]

  return (
    <div className="page page--scrollable">
      <header className="header">
        <div className="badge">
          <span className="badge-emoji">💸</span>
          <span className="badge-text">Gastos</span>
        </div>
        <h1>Gastos</h1>
        <p className="sub">Quién pagó qué — sin dramas al final del viaje.</p>
      </header>

      <div className="cl-tabs">
        <button className={`cl-tab${tab === 'pre' ? ' cl-tab--active' : ''}`} onClick={() => setTab('pre')}>
          Pre-viaje
        </button>
        <button className={`cl-tab${tab === 'viaje' ? ' cl-tab--active' : ''}`} onClick={() => setTab('viaje')}>
          En Japón
        </button>
      </div>

      {/* Balance por moneda */}
      {!loading && tabGastos.length > 0 && usedCurrencies.map((curr) => {
        const currGastos = tabGastos.filter((g) => (g.currency ?? 'JPY') === curr)
        const currTotal = currGastos.reduce((s, g) => s + g.amount, 0)
        const balances = calcBalances(personas, currGastos)
        const transfers = calcTransfers(personas, balances)
        return (
          <div key={curr} className="card">
            <p className="gasto-label">Balance {curr} · total {fmt(currTotal, curr)}</p>
            <div className="gasto-balance-list">
              {personas.map((p) => {
                const bal = balances[p.id] ?? 0
                const balRound = curr === 'JPY' ? Math.round(bal) : Math.round(bal * 100) / 100
                const display = curr === 'JPY'
                  ? (balRound > 0 ? '+' : '') + balRound.toLocaleString()
                  : (balRound > 0 ? '+' : '') + balRound.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                return (
                  <div key={p.id} className="gasto-balance-row">
                    <span className="gasto-balance-name">{p.name}</span>
                    <span className={`gasto-balance-amount${balRound > 0 ? ' gasto-balance--pos' : balRound < 0 ? ' gasto-balance--neg' : ''}`}>
                      {display}
                    </span>
                  </div>
                )
              })}
            </div>
            {transfers.length > 0 && (
              <>
                <p className="gasto-label" style={{ marginTop: 16 }}>Cómo saldar cuentas</p>
                <div className="gasto-transfers">
                  {transfers.map((t, i) => (
                    <div key={i} className="gasto-transfer-row">
                      <span className="gasto-transfer-name">{personaById[t.fromId]}</span>
                      <span className="gasto-transfer-arrow">→</span>
                      <span className="gasto-transfer-name">{personaById[t.toId]}</span>
                      <span className="gasto-transfer-amount">{fmt(t.amount, curr)}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )
      })}

      {/* Historial */}
      {loading ? (
        <p className="sub" style={{ textAlign: 'center' }}>Cargando…</p>
      ) : error ? (
        <p className="sub" style={{ textAlign: 'center' }}>{error}</p>
      ) : tabGastos.length > 0 ? (
        <div className="card" style={{ paddingBottom: 8 }}>
          <p className="gasto-label">Historial</p>
          <ul className="gasto-list" role="list">
            {tabGastos.map((g) => {
              const curr = g.currency ?? 'JPY'
              const isPartial = g.splitWith?.length > 0 && g.splitWith.length < personas.length
              const splitNames = isPartial ? g.splitWith.map((id) => personaById[id] ?? id).join(', ') : null
              return (
                <li key={g.id} className="gasto-item">
                  <div className="gasto-item-info">
                    <span className="gasto-item-desc">{g.desc}</span>
                    <span className="gasto-item-meta">
                      {personaById[g.paidBy] ?? g.paidBy}
                      {splitNames ? ` → ${splitNames}` : ''} ·{' '}
                      {new Date(g.date).toLocaleDateString('es-AR', { day: 'numeric', month: 'short' })}
                    </span>
                  </div>
                  <div className="gasto-item-right">
                    <span className="gasto-item-amount">{fmt(g.amount, curr)}</span>
                    <button className="gasto-item-edit" onClick={() => openEdit(g)} aria-label="Editar gasto">
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path
                          fill="currentColor"
                          d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25ZM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83Z"
                        />
                      </svg>
                    </button>
                    <button className="gasto-item-del" onClick={() => setConfirmPending({ action: () => deleteGasto(g.id) })} aria-label="Eliminar">
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path fill="currentColor" d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41Z" />
                      </svg>
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      ) : (
        <p className="sub" style={{ textAlign: 'center', marginTop: 8 }}>
          Todavía no hay gastos {tab === 'pre' ? 'pre-viaje' : 'en Japón'}.
        </p>
      )}

      {createPortal(
        <button className="fab" type="button" onClick={openCreate} aria-label="Agregar gasto">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path fill="currentColor" d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2Z" />
          </svg>
        </button>,
        document.body
      )}

      <BottomSheet
        open={sheetOpen}
        title={editing ? 'Editar gasto' : 'Agregar gasto'}
        onClose={closeSheet}
      >
        <GastoForm
          key={editing?.id ?? 'new'}
          personas={personas}
          initial={
            editing
              ? {
                  desc: editing.desc,
                  amount: editing.amount,
                  paidBy: editing.paidBy,
                  currency: editing.currency ?? 'JPY',
                  splitWith: editing.splitWith?.length ? editing.splitWith : personas.map((p) => p.id),
                }
              : undefined
          }
          submitLabel={editing ? 'Guardar cambios' : 'Agregar'}
          onSubmit={handleSubmit}
          onCancel={closeSheet}
        />
      </BottomSheet>

      {confirmPending && (
        <ConfirmDialog
          message="¿Eliminar este gasto?"
          onConfirm={() => { confirmPending.action(); setConfirmPending(null) }}
          onCancel={() => setConfirmPending(null)}
        />
      )}
    </div>
  )
}
