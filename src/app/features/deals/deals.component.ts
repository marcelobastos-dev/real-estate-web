import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core'
import { Router } from '@angular/router'
import { AuthService } from '../auth/auth.service'
import { AddDealFormComponent } from './components/add-deal-form/add-deal-form.component'
import { DealsFiltersComponent } from './components/deals-filters/deals-filters.component'
import { DealsHeaderComponent } from './components/deals-header/deals-header.component'
import { DealsTableComponent } from './components/deals-table/deals-table.component'
import { Deal, DealCreatePayload, DealFilter } from './deal.model'
import { DealsService } from './deals.service'

@Component({
  selector: 'app-deals',
  standalone: true,
  imports: [
    DealsHeaderComponent,
    AddDealFormComponent,
    DealsFiltersComponent,
    DealsTableComponent,
  ],
  templateUrl: './deals.component.html',
  styleUrl: './deals.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DealsComponent {
  private readonly authService = inject(AuthService)
  private readonly dealsService = inject(DealsService)
  private readonly router = inject(Router)

  protected readonly currentUser = this.authService.currentUser
  protected readonly deals = this.dealsService.deals

  // UI state
  protected readonly isShowingAddForm = signal(false)

  // Filter state
  protected readonly filters = signal<DealFilter>({
    nameSearch: '',
    priceComparator: 'any',
    priceValue: null,
  })

  // Computed filtered deals
  protected readonly filteredDeals = computed(() => {
    const currentFilters = this.filters()
    const dealsFilteredByName = this.filterDealsByName(
      this.deals(),
      currentFilters.nameSearch,
    )

    return this.filterDealsByPrice(
      dealsFilteredByName,
      currentFilters.priceComparator,
      currentFilters.priceValue,
    )
  })

  protected readonly hasActiveFilters = computed(() => {
    const currentFilters = this.filters()
    return (
      currentFilters.nameSearch.trim().length > 0 ||
      (currentFilters.priceComparator !== 'any' &&
        currentFilters.priceValue !== null)
    )
  })

  private filterDealsByName(deals: Deal[], nameSearch: string): Deal[] {
    const search = nameSearch.toLowerCase()
    if (!search) {
      return deals
    }

    return deals.filter((deal) => deal.name.toLowerCase().includes(search))
  }

  private filterDealsByPrice(
    deals: Deal[],
    comparator: DealFilter['priceComparator'],
    priceValue: number | null,
  ): Deal[] {
    if (comparator === 'any' || priceValue === null) {
      return deals
    }

    return deals.filter((deal) => {
      if (comparator === 'greaterThan') {
        return deal.purchasePrice > priceValue
      }

      return deal.purchasePrice < priceValue
    })
  }

  protected onAddDeal(payload: DealCreatePayload): void {
    this.dealsService.addDeal(payload)
    this.isShowingAddForm.set(false)
  }

  protected onToggleAddForm(): void {
    this.isShowingAddForm.update((v) => !v)
  }

  protected onCancelAddDeal(): void {
    this.isShowingAddForm.set(false)
  }

  protected onFiltersChange(value: DealFilter): void {
    this.filters.set(value)
  }

  protected onLogout(): void {
    this.authService.logout()
    this.router.navigate(['/login'])
  }
}
