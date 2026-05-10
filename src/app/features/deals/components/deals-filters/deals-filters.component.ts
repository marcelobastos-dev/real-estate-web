import {
  ChangeDetectionStrategy,
  Component,
  effect,
  DestroyRef,
  OnInit,
  inject,
  input,
  output,
} from '@angular/core'
import { takeUntilDestroyed } from '@angular/core/rxjs-interop'
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms'
import { debounceTime } from 'rxjs'
import { DealFilter } from '../../deal.model'

@Component({
  selector: 'app-deals-filters',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './deals-filters.component.html',
  styleUrl: './deals-filters.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DealsFiltersComponent implements OnInit {
  private readonly fb = inject(FormBuilder)
  private readonly destroyRef = inject(DestroyRef)

  public readonly initialFilters = input<DealFilter | null>(null)
  public readonly filteredCount = input(0)
  public readonly totalCount = input(0)

  public readonly filtersChange = output<DealFilter>()

  protected readonly filterForm = this.fb.nonNullable.group({
    nameSearch: '',
    priceComparator: 'any' as DealFilter['priceComparator'],
    priceValue: [null as number | null, [Validators.min(0)]],
  })

  constructor() {
    effect(() => {
      this.applyInitialFilters(this.initialFilters())
    })
  }

  public ngOnInit(): void {
    this.setupPriceComparatorSubscription()
    this.setupFilterChangesSubscription()
    this.emitCurrentFilters()
  }

  private applyInitialFilters(initialFilters: DealFilter | null): void {
    if (initialFilters) {
      this.filterForm.patchValue(initialFilters, { emitEvent: false })
      this.setPriceValueControlState(initialFilters.priceComparator)
      return
    }

    this.filterForm.patchValue(
      {
        nameSearch: '',
        priceComparator: 'any',
        priceValue: null,
      },
      { emitEvent: false },
    )
    this.setPriceValueControlState('any')
  }

  private setPriceValueControlState(
    comparator: DealFilter['priceComparator'],
  ): void {
    const priceValueControl = this.filterForm.get('priceValue')

    if (comparator === 'any') {
      priceValueControl?.setValue(null, { emitEvent: false })
      priceValueControl?.disable({ emitEvent: false })
      return
    }

    priceValueControl?.enable({ emitEvent: false })
  }

  private emitCurrentFilters(): void {
    const value = this.filterForm.getRawValue()
    const normalizedPriceValue =
      value.priceComparator === 'any' ||
      value.priceValue === null ||
      value.priceValue < 0
        ? null
        : value.priceValue

    this.filtersChange.emit({
      ...value,
      priceValue: normalizedPriceValue,
    })
  }

  private setupPriceComparatorSubscription(): void {
    this.filterForm
      .get('priceComparator')
      ?.valueChanges.pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => {
        this.setPriceValueControlState(value)
      })
  }

  private setupFilterChangesSubscription(): void {
    this.filterForm.valueChanges
      .pipe(debounceTime(300), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.emitCurrentFilters()
      })
  }
}
