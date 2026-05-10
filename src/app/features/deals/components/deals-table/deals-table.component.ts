import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core'
import { Deal } from '../../deal.model'
import {
  formatCapRate,
  formatCurrency,
  isRealisticCapRate,
} from '../../deal.utils'
import { DealNameSegment, DealRowViewModel } from './deals-table.model'

@Component({
  selector: 'app-deals-table',
  standalone: true,
  templateUrl: './deals-table.component.html',
  styleUrl: './deals-table.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DealsTableComponent {
  public readonly deals = input.required<Deal[]>()
  public readonly nameSearch = input('')
  public readonly totalCount = input(0)
  public readonly hasActiveFilters = input(false)

  protected readonly rows = computed<DealRowViewModel[]>(() => {
    const deals = this.deals()
    const nameSearch = this.nameSearch()

    return deals.map((deal) => this.mapDealToRowViewModel(deal, nameSearch))
  })

  private mapDealToRowViewModel(
    deal: Deal,
    nameSearch: string,
  ): DealRowViewModel {
    const capRateText = formatCapRate(deal.capRate)
    const realisticCapRate = isRealisticCapRate(deal.capRate)

    return {
      id: deal.id,
      name: deal.name,
      nameSegments: this.getNameSegments(deal.name, nameSearch),
      address: deal.address,
      purchasePriceText: formatCurrency(deal.purchasePrice),
      noiText: formatCurrency(deal.noi),
      capRateText,
      capRateClass: this.getCapRateClass(realisticCapRate),
    }
  }

  private getCapRateClass(isRealistic: boolean): string {
    return isRealistic
      ? 'text-green-700 bg-green-50 px-2 py-1 rounded'
      : 'text-orange-700 bg-orange-50 px-2 py-1 rounded'
  }

  private getNameSegments(text: string, nameSearch: string): DealNameSegment[] {
    const normalizedNameSearch = nameSearch.trim()
    if (!normalizedNameSearch) {
      return [{ text, isMatch: false }]
    }

    const segments: DealNameSegment[] = []
    const searchValue = normalizedNameSearch.toLocaleLowerCase()
    const source = text.toLocaleLowerCase()
    let startIndex = 0

    while (startIndex < text.length) {
      const matchIndex = source.indexOf(searchValue, startIndex)

      if (matchIndex === -1) {
        segments.push({ text: text.slice(startIndex), isMatch: false })
        break
      }

      if (matchIndex > startIndex) {
        segments.push({
          text: text.slice(startIndex, matchIndex),
          isMatch: false,
        })
      }

      segments.push({
        text: text.slice(matchIndex, matchIndex + normalizedNameSearch.length),
        isMatch: true,
      })

      startIndex = matchIndex + normalizedNameSearch.length
    }

    return segments.filter((segment) => segment.text.length > 0)
  }
}
