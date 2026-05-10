import { Injectable, signal } from '@angular/core'
import { Deal, DealCreatePayload } from './deal.model'
import { createDeal } from './deal.utils'

@Injectable({
  providedIn: 'root',
})
export class DealsService {
  private readonly dealsSignal = signal<Deal[]>(this.seedDeals())
  public readonly deals = this.dealsSignal.asReadonly()

  private seedDeals(): Deal[] {
    const seedData: DealCreatePayload[] = [
      {
        name: 'Downtown Office Complex',
        purchasePrice: 5000000,
        address: '123 Main St, Downtown',
        noi: 350000,
      },
      {
        name: 'Residential Apartments',
        purchasePrice: 3200000,
        address: '456 Oak Ave, Midtown',
        noi: 240000,
      },
      {
        name: 'Retail Shopping Center',
        purchasePrice: 8500000,
        address: '789 Commerce Blvd',
        noi: 612500,
      },
      {
        name: 'Industrial Warehouse',
        purchasePrice: 2100000,
        address: '321 Factory Lane',
        noi: 1050000,
      },
      {
        name: 'Mixed-Use Development',
        purchasePrice: 6750000,
        address: '555 Central Plaza',
        noi: 472500,
      },
    ]

    return seedData.map((data) => createDeal(data))
  }

  public addDeal(payload: DealCreatePayload): Deal {
    const newDeal = createDeal(payload)
    this.dealsSignal.update((deals) => [...deals, newDeal])
    return newDeal
  }

  public resetDeals(): void {
    this.dealsSignal.set(this.seedDeals())
  }
}
