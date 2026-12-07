export type Activity = { time?: string; text: string; mapsUrl?: string }

export type Lodging = {
  id: string
  city: string
  name: string
  address: string
  mapsUrl: string
  stations: { name: string; detail: string }[]
  checkIn: string
  checkOut: string
  luggage?: string
  notes?: string
}

export type Day = {
  id: string
  label: string
  date: string
  city: string
  emoji: string
  tempMin: number
  tempMax: number
  activities: Activity[]
  stayId?: string   // hospedaje donde duerme esa noche
}

const DAYS: Day[] = [
  // ── Vuelo ──
  { id: 'v1', label: 'Vuelo', date: 'Sáb 9 ene', city: 'Buenos Aires → Japón', emoji: '🛫', tempMin: 0, tempMax: 0,
    activities: [
      { time: '23:00', text: 'Vuelo desde EZE' },
      { text: 'Aprox. 30 hs de viaje con escala' },
    ] },
  { id: 'v2', label: 'Vuelo', date: 'Dom 10 ene', city: 'En vuelo', emoji: '✈️', tempMin: 0, tempMax: 0,
    activities: [
      { text: 'Escala y conexión' },
      { text: 'Cruce de la línea de fecha internacional' },
    ] },

  // ── 18 días en Japón ──
  { id: 'd01', label: 'Día 1', date: 'Lun 11 ene', city: 'Tokyo', emoji: '🗼', tempMin: 3, tempMax: 10, activities: [], stayId: 'l-tokyo-1' },
  { id: 'd02', label: 'Día 2', date: 'Mar 12 ene', city: 'Tokyo', emoji: '🗼', tempMin: 3, tempMax: 10, activities: [], stayId: 'l-tokyo-1' },
  { id: 'd03', label: 'Día 3', date: 'Mié 13 ene', city: 'Osaka', emoji: '🐙', tempMin: 4, tempMax: 10, activities: [], stayId: 'l-osaka' },
  { id: 'd04', label: 'Día 4', date: 'Jue 14 ene', city: 'USJ', emoji: '🎢', tempMin: 4, tempMax: 10, activities: [], stayId: 'l-osaka' },
  { id: 'd05', label: 'Día 5', date: 'Vie 15 ene', city: 'Nara & Osaka', emoji: '🦌', tempMin: 2, tempMax: 10, activities: [], stayId: 'l-osaka' },
  { id: 'd06', label: 'Día 6', date: 'Sáb 16 ene', city: 'Kyoto', emoji: '⛩️', tempMin: 2, tempMax: 9, activities: [], stayId: 'l-kyoto' },
  { id: 'd07', label: 'Día 7', date: 'Dom 17 ene', city: 'Kyoto', emoji: '⛩️', tempMin: 2, tempMax: 9, activities: [], stayId: 'l-kyoto' },
  { id: 'd08', label: 'Día 8', date: 'Lun 18 ene', city: 'Kyoto', emoji: '⛩️', tempMin: 2, tempMax: 9, activities: [], stayId: 'l-kyoto' },
  { id: 'd09', label: 'Día 9', date: 'Mar 19 ene', city: 'Himeji', emoji: '🏯', tempMin: 3, tempMax: 10, activities: [], stayId: 'l-himeji' },
  { id: 'd10', label: 'Día 10', date: 'Mié 20 ene', city: 'Nagoya', emoji: '🌸', tempMin: 2, tempMax: 9, activities: [], stayId: 'l-nagoya' },
  { id: 'd11', label: 'Día 11', date: 'Jue 21 ene', city: 'Nagoya', emoji: '🌸', tempMin: 2, tempMax: 9, activities: [], stayId: 'l-nagoya' },
  { id: 'd12', label: 'Día 12', date: 'Vie 22 ene', city: 'Mt. Fuji', emoji: '⛰️', tempMin: -2, tempMax: 5, activities: [], stayId: 'l-fuji' },
  { id: 'd13', label: 'Día 13', date: 'Sáb 23 ene', city: 'Tokyo', emoji: '🗼', tempMin: 3, tempMax: 10, activities: [], stayId: 'l-tokyo-2' },
  { id: 'd14', label: 'Día 14', date: 'Dom 24 ene', city: 'Tokyo', emoji: '🗼', tempMin: 3, tempMax: 10, activities: [], stayId: 'l-tokyo-2' },
  { id: 'd15', label: 'Día 15', date: 'Lun 25 ene', city: 'Tokyo', emoji: '🗼', tempMin: 3, tempMax: 10, activities: [], stayId: 'l-tokyo-2' },
  { id: 'd16', label: 'Día 16', date: 'Mar 26 ene', city: 'Tokyo', emoji: '🗼', tempMin: 3, tempMax: 10, activities: [], stayId: 'l-tokyo-2' },
  { id: 'd17', label: 'Día 17', date: 'Mié 27 ene', city: 'Tokyo', emoji: '🗼', tempMin: 3, tempMax: 10, activities: [], stayId: 'l-tokyo-2' },
  { id: 'd18', label: 'Día 18', date: 'Jue 28 ene', city: 'Tokyo → Buenos Aires', emoji: '🛬', tempMin: 3, tempMax: 10, activities: [], stayId: 'l-tokyo-2' },
]

export const LODGINGS: Lodging[] = [
  {
    id: 'l-tokyo-1',
    city: 'Tokyo',
    name: 'Hotel Sakura Shinjuku',
    address: '3-14-1 Shinjuku, Shinjuku-ku, Tokyo',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=3-14-1%20Shinjuku%2C%20Shinjuku-ku%2C%20Tokyo',
    stations: [
      { name: 'Shinjuku Station', detail: '8 min a pie' }
    ],
    checkIn: '15:00',
    checkOut: '11:00',
    luggage: 'Pueden dejar valijas en recepción desde las 08:00',
    notes: 'WiFi gratis; desayuno 07:00–10:00'
  },
  {
    id: 'l-osaka',
    city: 'Osaka',
    name: 'Namba Grand Hotel',
    address: '1-2-3 Chuo-ku, Osaka',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=1-2-3%20Chuo-ku%2C%20Osaka',
    stations: [
      { name: 'Namba Station', detail: '4 min a pie' }
    ],
    checkIn: '15:00',
    checkOut: '10:00',
    luggage: 'Lockers disponibles el día del check-out'
  },
  {
    id: 'l-kyoto',
    city: 'Kyoto',
    name: 'Kyoto Machiya Inn',
    address: 'Shimogyo-ku, Kyoto',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Shimogyo-ku%2C%20Kyoto',
    stations: [
      { name: 'Kyoto Station', detail: '12 min en bus' },
      { name: 'Shijo Station', detail: '5 min a pie' }
    ],
    checkIn: '16:00',
    checkOut: '11:00',
    luggage: 'Guardado de valijas sin cargo hasta las 18:00'
  },
  {
    id: 'l-himeji',
    city: 'Himeji',
    name: 'Himeji Castle View Hotel',
    address: 'Himeji, Hyogo',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Himeji%2C%20Hyogo',
    stations: [
      { name: 'Himeji Station', detail: '6 min a pie' }
    ],
    checkIn: '15:00',
    checkOut: '10:00'
  },
  {
    id: 'l-nagoya',
    city: 'Nagoya',
    name: 'Nagoya Station Hotel',
    address: 'Nakamura-ku, Nagoya',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Nakamura-ku%2C%20Nagoya',
    stations: [
      { name: 'Nagoya Station', detail: '3 min a pie' }
    ],
    checkIn: '15:00',
    checkOut: '11:00',
    notes: 'Cerca de la estación para el Shinkansen'
  },
  {
    id: 'l-fuji',
    city: 'Mt. Fuji',
    name: 'Kawaguchiko Ryokan',
    address: 'Kawaguchiko, Yamanashi',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Kawaguchiko%2C%20Yamanashi',
    stations: [
      { name: 'Kawaguchiko Station', detail: 'Shuttle gratuito del hotel' }
    ],
    checkIn: '15:00',
    checkOut: '10:00',
    notes: 'Onsen incluido; cena tradicional 18:00'
  },
  {
    id: 'l-tokyo-2',
    city: 'Tokyo',
    name: 'Hotel Asahi Otemachi',
    address: '1-1-1 Otemachi, Chiyoda-ku, Tokyo',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=1-1-1%20Otemachi%2C%20Chiyoda-ku%2C%20Tokyo',
    stations: [
      { name: 'Otemachi Station', detail: '5 min a pie' },
      { name: 'Tokyo Station', detail: '8 min a pie' }
    ],
    checkIn: '15:00',
    checkOut: '11:00',
    luggage: 'Guardado de valijas disponible hasta las 20:00',
    notes: 'Zona tranquila cerca del Palacio Imperial'
  }
]

export const getLodging = (id?: string): Lodging | undefined => {
  if (!id) return undefined
  return LODGINGS.find(l => l.id === id)
}

export { DAYS }
