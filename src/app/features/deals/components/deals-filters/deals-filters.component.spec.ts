import { Component } from '@angular/core'
import { fireEvent, render, screen, waitFor } from '@testing-library/angular'
import { DealsFiltersComponent } from './deals-filters.component'

describe('DealsFiltersComponent', () => {
  @Component({
    template: '',
  })
  class HostComponent {
    initialFilters: {
      nameSearch: string
      priceComparator: 'any' | 'greaterThan' | 'lessThan'
      priceValue: number | null
    } | null = null

    filteredCount = 0
    totalCount = 0

    filtersChange = jest.fn()
  }

  afterEach(() => {
    jest.useRealTimers()
  })

  it('applies initial filters and keeps the price value enabled for comparisons', async () => {
    await render(
      `<app-deals-filters
        [initialFilters]="initialFilters"
        [filteredCount]="filteredCount"
        [totalCount]="totalCount"
        (filtersChange)="filtersChange($event)"
      />`,
      {
        wrapper: HostComponent,
        imports: [DealsFiltersComponent],
        componentProperties: {
          initialFilters: {
            nameSearch: 'office',
            priceComparator: 'greaterThan',
            priceValue: 5000000,
          },
          filteredCount: 1,
          totalCount: 5,
        },
      },
    )

    expect(screen.getByLabelText(/search by name/i)).toHaveValue('office')
    expect(screen.getByLabelText(/price filter/i)).toHaveValue('greaterThan')
    expect(screen.getByLabelText(/amount/i)).toHaveValue(5000000)
    expect(screen.getByText(/showing/i)).toHaveTextContent(
      'Showing 1 of 5 deals',
    )
    expect(screen.getByText(/showing/i)).toHaveAttribute('aria-live', 'polite')
  })

  it('disables the price value input until the user selects a comparison mode', async () => {
    await render(
      `<app-deals-filters
        [initialFilters]="initialFilters"
        [filteredCount]="filteredCount"
        [totalCount]="totalCount"
        (filtersChange)="filtersChange($event)"
      />`,
      {
        wrapper: HostComponent,
        imports: [DealsFiltersComponent],
      },
    )

    const comparator = screen.getByLabelText(/price filter/i)
    const priceValue = screen.getByLabelText(/amount/i)

    expect(priceValue).toBeDisabled()

    fireEvent.change(comparator, { target: { value: 'lessThan' } })

    expect(priceValue).not.toBeDisabled()
  })

  it('syncs the form when the parent updates the initial filters', async () => {
    const { fixture } = await render(
      `<app-deals-filters
        [initialFilters]="initialFilters"
        [filteredCount]="filteredCount"
        [totalCount]="totalCount"
        (filtersChange)="filtersChange($event)"
      />`,
      {
        wrapper: HostComponent,
        imports: [DealsFiltersComponent],
        componentProperties: {
          initialFilters: {
            nameSearch: 'office',
            priceComparator: 'greaterThan',
            priceValue: 5000000,
          },
        },
      },
    )

    const host = fixture.componentInstance as HostComponent
    host.initialFilters = {
      nameSearch: 'warehouse',
      priceComparator: 'lessThan',
      priceValue: 2500000,
    }
    fixture.detectChanges()

    expect(screen.getByLabelText(/search by name/i)).toHaveValue('warehouse')
    expect(screen.getByLabelText(/price filter/i)).toHaveValue('lessThan')
    expect(screen.getByLabelText(/amount/i)).toHaveValue(2500000)
  })

  it('emits filters after the debounce window when the user types', async () => {
    jest.useFakeTimers()

    const { fixture } = await render(
      `<app-deals-filters
        [initialFilters]="initialFilters"
        [filteredCount]="filteredCount"
        [totalCount]="totalCount"
        (filtersChange)="filtersChange($event)"
      />`,
      {
        wrapper: HostComponent,
        imports: [DealsFiltersComponent],
      },
    )

    const host = fixture.componentInstance as HostComponent
    host.filtersChange.mockClear()

    fireEvent.input(screen.getByLabelText(/search by name/i), {
      target: { value: 'warehouse' },
    })

    jest.advanceTimersByTime(300)

    await waitFor(() => {
      expect(host.filtersChange).toHaveBeenCalledWith({
        nameSearch: 'warehouse',
        priceComparator: 'any',
        priceValue: null,
      })
    })
  })

  it('normalizes negative price inputs to null before emitting filters', async () => {
    jest.useFakeTimers()

    const { fixture } = await render(
      `<app-deals-filters
        [initialFilters]="initialFilters"
        [filteredCount]="filteredCount"
        [totalCount]="totalCount"
        (filtersChange)="filtersChange($event)"
      />`,
      {
        wrapper: HostComponent,
        imports: [DealsFiltersComponent],
      },
    )

    const host = fixture.componentInstance as HostComponent
    host.filtersChange.mockClear()

    fireEvent.change(screen.getByLabelText(/price filter/i), {
      target: { value: 'lessThan' },
    })
    fireEvent.input(screen.getByLabelText(/amount/i), {
      target: { value: '-1' },
    })

    jest.advanceTimersByTime(300)

    await waitFor(() => {
      expect(host.filtersChange).toHaveBeenCalledWith({
        nameSearch: '',
        priceComparator: 'lessThan',
        priceValue: null,
      })
    })
  })
})
