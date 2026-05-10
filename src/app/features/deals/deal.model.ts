export interface Deal {
  id: string
  name: string
  purchasePrice: number
  address: string
  noi: number
  capRate: number
}

export interface DealCreatePayload {
  name: string
  purchasePrice: number
  address: string
  noi: number
}

export interface DealFilter {
  nameSearch: string
  priceComparator: 'any' | 'greaterThan' | 'lessThan'
  priceValue: number | null
}
