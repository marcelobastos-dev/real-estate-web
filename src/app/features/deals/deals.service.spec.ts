import { TestBed } from '@angular/core/testing'
import { DealsService } from './deals.service'

describe('DealsService', () => {
  let service: DealsService

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [DealsService] })
    service = TestBed.inject(DealsService)
  })

  it('starts with the seeded deals used by the listing screen', () => {
    const deals = service.deals()

    expect(deals).toHaveLength(5)
    expect(deals[0].name).toBe('Downtown Office Complex')
    expect(deals[0].capRate).toBeCloseTo(7, 10)
  })

  it('adds a deal with a computed cap rate', () => {
    const beforeCount = service.deals().length

    const newDeal = service.addDeal({
      name: 'New Retail Center',
      purchasePrice: 2000000,
      address: '100 Market St',
      noi: 150000,
    })

    expect(service.deals()).toHaveLength(beforeCount + 1)
    expect(service.deals()[beforeCount]).toEqual(newDeal)
    expect(newDeal.capRate).toBe(7.5)
  })

  it('can reset back to the seeded deals', () => {
    service.addDeal({
      name: 'Temporary Deal',
      purchasePrice: 1000000,
      address: '123 Temp Ave',
      noi: 50000,
    })

    service.resetDeals()

    expect(service.deals()).toHaveLength(5)
    expect(service.deals().some((deal) => deal.name === 'Temporary Deal')).toBe(
      false,
    )
  })
})
