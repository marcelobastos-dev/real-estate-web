import {
  calculateCapRate,
  createDeal,
  formatCapRate,
  formatCurrency,
  isRealisticCapRate,
} from './deal.utils'

describe('deal utils', () => {
  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('calculates cap rate from NOI and purchase price', () => {
    expect(calculateCapRate(350000, 5000000)).toBeCloseTo(7, 10)
    expect(calculateCapRate(100000, 0)).toBe(0)
  })

  it('formats currency and cap rate for display', () => {
    expect(formatCurrency(5000000)).toBe('$5,000,000')
    expect(formatCapRate(7)).toBe('7.00%')
  })

  it('flags realistic cap rates within the expected range', () => {
    expect(isRealisticCapRate(5)).toBe(true)
    expect(isRealisticCapRate(12)).toBe(true)
    expect(isRealisticCapRate(4.9)).toBe(false)
    expect(isRealisticCapRate(12.1)).toBe(false)
  })

  it('creates a deal with a computed cap rate', () => {
    jest.spyOn(Date, 'now').mockReturnValue(1234567890)
    jest.spyOn(Math, 'random').mockReturnValue(0.5)

    const deal = createDeal({
      name: 'Test Deal',
      purchasePrice: 1000000,
      address: '1 Main St',
      noi: 100000,
    })

    expect(deal).toMatchObject({
      id: 'deal_1234567890_0.5',
      name: 'Test Deal',
      purchasePrice: 1000000,
      address: '1 Main St',
      noi: 100000,
      capRate: 10,
    })
  })
})
