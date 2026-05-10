import { Component } from '@angular/core'
import { render, screen } from '@testing-library/angular'
import { Deal } from '../../deal.model'
import { DealsTableComponent } from './deals-table.component'

describe('DealsTableComponent', () => {
  @Component({
    template: '',
  })
  class HostComponent {
    deals: Deal[] = []
    nameSearch = ''
    totalCount = 0
    hasActiveFilters = false
  }

  const deals: Deal[] = [
    {
      id: 'deal-1',
      name: 'Very Nice Deal',
      purchasePrice: 1000000,
      address: '1 Main St',
      noi: 100000,
      capRate: 10,
    },
  ]

  it('renders rows with highlighted matches and cap-rate styling', async () => {
    await render(
      `<app-deals-table
        [deals]="deals"
        [nameSearch]="nameSearch"
        [totalCount]="totalCount"
        [hasActiveFilters]="hasActiveFilters"
      />`,
      {
        wrapper: HostComponent,
        imports: [DealsTableComponent],
        componentProperties: {
          deals,
          nameSearch: 'nice',
          totalCount: 1,
          hasActiveFilters: true,
        },
      },
    )

    expect(screen.getByText('1 Main St')).toBeInTheDocument()
    expect(screen.getByText('$1,000,000')).toBeInTheDocument()
    expect(screen.getByText('$100,000')).toBeInTheDocument()
    expect(screen.getByText('10.00%')).toHaveClass('text-green-700')
    expect(screen.getByText('Nice', { selector: 'mark' })).toBeInTheDocument()
  })

  it('renders user-provided deal names as text while still highlighting matches', async () => {
    await render(
      `<app-deals-table
        [deals]="deals"
        [nameSearch]="nameSearch"
        [totalCount]="totalCount"
        [hasActiveFilters]="hasActiveFilters"
      />`,
      {
        wrapper: HostComponent,
        imports: [DealsTableComponent],
        componentProperties: {
          deals: [
            {
              id: 'deal-2',
              name: '<img src=x onerror=alert(1)> Office',
              purchasePrice: 2500000,
              address: '2 State St',
              noi: 175000,
              capRate: 7,
            },
          ],
          nameSearch: 'Office',
          totalCount: 1,
          hasActiveFilters: true,
        },
      },
    )

    const renderedName = screen.getByRole('cell', {
      name: /<img src=x onerror=alert\(1\)> Office/i,
    })

    expect(renderedName.querySelector('img')).toBeNull()
    expect(screen.getByText('Office', { selector: 'mark' })).toBeInTheDocument()
  })

  it('shows the filtered empty state when no rows match', async () => {
    await render(
      `<app-deals-table
        [deals]="deals"
        [nameSearch]="nameSearch"
        [totalCount]="totalCount"
        [hasActiveFilters]="hasActiveFilters"
      />`,
      {
        wrapper: HostComponent,
        imports: [DealsTableComponent],
        componentProperties: {
          deals: [],
          nameSearch: 'office',
          totalCount: 5,
          hasActiveFilters: true,
        },
      },
    )

    expect(
      screen.getByText('No deals match your current filters.'),
    ).toBeInTheDocument()
  })
})
