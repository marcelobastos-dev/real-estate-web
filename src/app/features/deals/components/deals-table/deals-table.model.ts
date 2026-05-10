export interface DealRowViewModel {
  id: string
  name: string
  nameSegments: DealNameSegment[]
  address: string
  purchasePriceText: string
  noiText: string
  capRateText: string
  capRateClass: string
}

export interface DealNameSegment {
  text: string
  isMatch: boolean
}
