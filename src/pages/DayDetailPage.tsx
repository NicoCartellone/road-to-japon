import { Navigate, Link, useParams } from 'react-router-dom'
import { DAYS, getLodging } from '../features/itinerary/data'

export default function DayDetailPage() {
  const { dayId } = useParams<{ dayId: string }>()
  const index = DAYS.findIndex((d) => d.id === dayId)
  const day = index >= 0 ? DAYS[index] : undefined

  if (!day) {
    return <Navigate to="/itinerario" replace />
  }

  const showTemp = day.tempMin > 0 || day.tempMax > 0
  const lodging = getLodging(day.stayId)
  const prevDay = index > 0 ? DAYS[index - 1] : undefined
  const isFlightDay = !day.stayId

  return (
    <div className="page page--scrollable">
      <header className="header day-detail-header">
        <Link to="/itinerario" className="day-detail-back">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path fill="currentColor" d="M15.41 16.59 10.83 12l4.58-4.59L14 6l-6 6 6 6 1.41-1.41Z" />
          </svg>
          Volver
        </Link>
        <div className="badge">
          <span className="badge-emoji">{day.emoji}</span>
          <span className="badge-text">{day.label}</span>
        </div>
        <h1>{day.label}</h1>
        <p className="sub day-detail-sub">
          {day.date} · {day.city}
          {showTemp && ` · ${day.tempMin}–${day.tempMax}°C`}
        </p>
      </header>

      {/* Plan del día */}
      <section className="card">
        <h2 className="day-section-title">📋 Plan del día</h2>
        {day.activities.length === 0 ? (
          <p className="sub">Todavía no hay actividades planeadas para este día.</p>
        ) : (
          <ul className="itin-activities" role="list">
            {day.activities.map((a, i) => (
              <li key={i} className="itin-activity">
                {a.time && <span className="itin-time">{a.time}</span>}
                {a.mapsUrl ? (
                  <a
                    className="activity-link"
                    href={a.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {a.text}
                  </a>
                ) : (
                  <span className="itin-activity-text">{a.text}</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Hospedaje */}
      {!isFlightDay && lodging && (
        <section className="card lodging-card">
          <h2 className="day-section-title">🏨 Hospedaje</h2>
          <div className="lodging-main">
            <span className="lodging-name">{lodging.name}</span>
            <span className="badge-text lodging-city">{lodging.city}</span>
          </div>
          <div className="lodging-row">
            <span className="lodging-label">Dirección</span>
            <span className="lodging-address">{lodging.address}</span>
            <a
              className="lodging-map-link"
              href={lodging.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Ver en Google Maps
            </a>
          </div>
          {lodging.stations.length > 0 && (
            <div className="lodging-row">
              <span className="lodging-label">Cómo llegar</span>
              <ul className="lodging-stations" role="list">
                {lodging.stations.map((s, i) => (
                  <li key={i}>
                    <span className="station-name">{s.name}</span>
                    <span className="station-detail">{s.detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="lodging-times">
            <div className="lodging-time">
              <span className="lodging-label">Check-in</span>
              <span>{lodging.checkIn}</span>
            </div>
            <div className="lodging-time">
              <span className="lodging-label">Check-out</span>
              <span>{lodging.checkOut}</span>
            </div>
          </div>
          {lodging.luggage && (
            <div className="lodging-row">
              <span className="lodging-label">Valijas</span>
              <p className="lodging-note">{lodging.luggage}</p>
            </div>
          )}
          {lodging.notes && (
            <div className="lodging-row">
              <span className="lodging-label">Notas</span>
              <p className="lodging-note">{lodging.notes}</p>
            </div>
          )}
        </section>
      )}

      {/* Traslado */}
      {!isFlightDay && (
        <section className="card traslado-card">
          <h2 className="day-section-title">🔄 Traslado</h2>
          {prevDay && prevDay.stayId !== day.stayId && (
            <p>
              Check-out: {getLodging(prevDay.stayId)?.name} ({getLodging(prevDay.stayId)?.city})
            </p>
          )}
          {day.id === 'd18' && lodging && (
            <p>
              Check-out: {lodging.name} · Día de salida — vuelo de regreso
            </p>
          )}
          {!prevDay && ! (day.id === 'd18') && (
            <p className="sub">Sin cambios de hospedaje este día.</p>
          )}
          {prevDay && prevDay.stayId === day.stayId && day.id !== 'd18' && (
            <p className="sub">Sin cambios de hospedaje este día.</p>
          )}
        </section>
      )}
    </div>
  )
}