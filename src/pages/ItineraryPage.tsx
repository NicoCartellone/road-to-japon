import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { doc, onSnapshot, setDoc } from 'firebase/firestore'
import type { FirebaseError } from 'firebase/app'
import { db } from '../lib/firebase'
import { ensureAnonymousAuth } from '../lib/auth'
import ConfirmDialog from '../shared/ui/ConfirmDialog'
import { DAYS, getLodging } from '../features/itinerary/data'

type WishItem = { id: string; text: string; done: boolean }
const WISH_DOC = doc(db, 'wishlist', 'state')

export default function ItineraryPage() {
  const [tab, setTab] = useState<'itinerario' | 'wishlist'>('itinerario')
  // itinerario navega a detalle; no expandimos aquí

  // Wishlist state
  const [items, setItems] = useState<WishItem[]>([])
  const [wishLoading, setWishLoading] = useState(true)
  const [wishError, setWishError] = useState<string | null>(null)
  const [newWish, setNewWish] = useState('')
  const [confirmPending, setConfirmPending] = useState<{ action: () => void } | null>(null)

  useEffect(() => {
    let unsub: null | (() => void) = null
    let cancelled = false
    ensureAnonymousAuth()
      .then(() => {
        if (cancelled) return
        unsub = onSnapshot(
          WISH_DOC,
          (snap) => {
            setItems((snap.data()?.items as WishItem[]) ?? [])
            setWishLoading(false)
            setWishError(null)
          },
          (err) => {
            const e = err as FirebaseError
            setWishError(e?.code === 'permission-denied' ? 'Sin permisos.' : 'Error al cargar.')
            setWishLoading(false)
          }
        )
      })
      .catch(() => { if (!cancelled) { setWishError('No se pudo autenticar.'); setWishLoading(false) } })
    return () => { cancelled = true; if (unsub) unsub() }
  }, [])

  async function persistWish(next: WishItem[]) {
    try {
      await ensureAnonymousAuth()
      await setDoc(WISH_DOC, { items: next })
    } catch (err) {
      const e = err as FirebaseError
      setWishError(e?.code === 'permission-denied' ? 'Sin permisos.' : 'Error al guardar.')
    }
  }

  async function addWish() {
    const text = newWish.trim()
    if (!text) return
    const next = [...items, { id: `w_${Date.now()}`, text, done: false }]
    setItems(next)
    setNewWish('')
    await persistWish(next)
  }

  async function toggleWish(id: string) {
    const next = items.map((i) => (i.id === id ? { ...i, done: !i.done } : i))
    setItems(next)
    await persistWish(next)
  }

  async function deleteWish(id: string) {
    const next = items.filter((i) => i.id !== id)
    setItems(next)
    await persistWish(next)
  }

  return (
    <div className="page page--scrollable">
      <header className="header">
        <div className="badge">
          <span className="badge-emoji">🗺️</span>
          <span className="badge-text">Itinerario</span>
        </div>
        <h1>Itinerario</h1>
        <p className="sub">20 días de viaje — 18 en Japón, enero 2027.</p>
      </header>

      <div className="cl-tabs">
        <button className={`cl-tab${tab === 'itinerario' ? ' cl-tab--active' : ''}`} onClick={() => setTab('itinerario')}>
          Día a día
        </button>
        <button className={`cl-tab${tab === 'wishlist' ? ' cl-tab--active' : ''}`} onClick={() => setTab('wishlist')}>
          Wishlist
        </button>
      </div>

      {tab === 'itinerario' && (
        <div className="itin-list">
          {DAYS.map((day) => {
            const showTemp = day.tempMin > 0 || day.tempMax > 0
            const lodging = getLodging(day.stayId)
            const teaser = day.activities.length > 0
              ? `${day.activities.length} actividades`
              : 'A definir'
            return (
              <div key={day.id} className="itin-day card">
                <Link to={`/itinerario/${day.id}`} className="itin-day-header itin-day-link">
                  <div className="itin-day-top">
                    <div className="itin-day-meta">
                      <span className="itin-day-label">{day.label}</span>
                      <span className="itin-day-date">{day.date}</span>
                    </div>
                    <span className="itin-city">
                      <span className="itin-city-emoji">{day.emoji}</span>
                      {day.city}
                    </span>
                    {showTemp && (
                      <span className="itin-temp">{day.tempMin}–{day.tempMax}°C</span>
                    )}
                    <svg className="phrase-chevron" viewBox="0 0 24 24" aria-hidden="true">
                      <path fill="currentColor" d="M8.59 16.59 13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41Z" />
                    </svg>
                  </div>
                  <span className="itin-teaser">{teaser}{lodging ? ` · ${lodging.name}` : ''}</span>
                </Link>
              </div>
            )
          })}
        </div>
      )}

      {tab === 'wishlist' && (
        <div>
          <form className="cl-add" style={{ marginBottom: 16 }} onSubmit={(e) => { e.preventDefault(); addWish() }}>
            <input
              className="cl-add-input"
              placeholder="Agregar lugar, restaurant, actividad…"
              value={newWish}
              onChange={(e) => setNewWish(e.target.value)}
              maxLength={80}
            />
            <button className="cl-add-btn" type="submit" disabled={!newWish.trim()} aria-label="Agregar">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path fill="currentColor" d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2Z" />
              </svg>
            </button>
          </form>

          {wishLoading ? (
            <p className="sub" style={{ textAlign: 'center' }}>Cargando…</p>
          ) : wishError ? (
            <p className="sub" style={{ textAlign: 'center' }}>{wishError}</p>
          ) : items.length === 0 ? (
            <p className="sub" style={{ textAlign: 'center' }}>Todavía no hay lugares en la wishlist.</p>
          ) : (
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <ul className="wish-list" role="list">
                {items.map((item) => (
                  <li key={item.id} className="wish-item">
                    <button
                      className={`wish-check${item.done ? ' wish-check--done' : ''}`}
                      onClick={() => toggleWish(item.id)}
                      aria-label={item.done ? 'Marcar pendiente' : 'Marcar hecho'}
                    >
                      <span className={`cl-box${item.done ? ' cl-box--checked' : ''}`}>
                        {item.done && (
                          <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path fill="currentColor" d="M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17Z" />
                          </svg>
                        )}
                      </span>
                      <span className={`wish-text${item.done ? ' wish-text--done' : ''}`}>{item.text}</span>
                    </button>
                    <button className="wish-del" onClick={() => setConfirmPending({ action: () => deleteWish(item.id) })} aria-label="Eliminar">
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path fill="currentColor" d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41Z" />
                      </svg>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
      {confirmPending && (
        <ConfirmDialog
          message="¿Eliminar este lugar?"
          onConfirm={() => { confirmPending.action(); setConfirmPending(null) }}
          onCancel={() => setConfirmPending(null)}
        />
      )}
    </div>
  )
}
