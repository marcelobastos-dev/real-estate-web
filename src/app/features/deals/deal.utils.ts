import { Deal, DealCreatePayload } from './deal.model'

export function calculateCapRate(noi: number, purchasePrice: number): number {
  if (purchasePrice === 0) return 0
  return (noi / purchasePrice) * 100
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatCapRate(capRate: number): string {
  return capRate.toFixed(2) + '%'
}

export function isRealisticCapRate(capRate: number): boolean {
  return capRate >= 5 && capRate <= 12
}

export function createDeal(payload: DealCreatePayload): Deal {
  const capRate = calculateCapRate(payload.noi, payload.purchasePrice)
  return {
    id: `deal_${Date.now()}_${Math.random()}`,
    ...payload,
    capRate,
  }
}
