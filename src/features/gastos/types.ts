export type Persona = { id: string; name: string }
export type Currency = 'JPY' | 'ARS' | 'USD'
export type Phase = 'pre' | 'viaje'
export type Gasto = {
  id: string
  desc: string
  amount: number
  paidBy: string
  date: number
  splitWith: string[]
  currency: Currency
  phase: Phase
}

export const CURRENCIES: Record<Currency, { symbol: string; label: string }> = {
  JPY: { symbol: '¥', label: 'JPY' },
  ARS: { symbol: '$', label: 'ARS' },
  USD: { symbol: 'US$', label: 'USD' },
}
