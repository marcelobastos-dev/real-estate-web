import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  output,
  signal,
} from '@angular/core'
import { toSignal } from '@angular/core/rxjs-interop'
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms'
import { DealCreatePayload } from '../../deal.model'
import { calculateCapRate, formatCapRate } from '../../deal.utils'

@Component({
  selector: 'app-add-deal-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './add-deal-form.component.html',
  styleUrl: './add-deal-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddDealFormComponent {
  private readonly fb = inject(FormBuilder)

  public readonly submitDeal = output<DealCreatePayload>()
  public readonly cancel = output<void>()

  protected readonly addDealForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    purchasePrice: [
      null as number | null,
      [Validators.required, Validators.min(1)],
    ],
    address: ['', [Validators.required, Validators.minLength(3)]],
    noi: [null as number | null, [Validators.required, Validators.min(0)]],
  })

  protected readonly controls = this.addDealForm.controls

  private readonly formValueState = toSignal(this.addDealForm.valueChanges, {
    initialValue: this.addDealForm.getRawValue(),
  })

  private readonly submitted = signal(false)

  protected readonly capRatePreview = computed(() => {
    this.formValueState()
    const purchase = this.controls.purchasePrice.value
    const noi = this.controls.noi.value

    if (!purchase || !noi) return 0
    return calculateCapRate(noi, purchase)
  })

  protected readonly formattedCapRatePreview = computed(() =>
    formatCapRate(this.capRatePreview()),
  )

  protected readonly nameError = computed(() => {
    this.formValueState()
    if (!this.controls.name.touched && !this.submitted()) {
      return null
    }

    if (this.controls.name.hasError('required')) {
      return 'Deal name is required'
    }

    if (this.controls.name.hasError('minlength')) {
      return 'Deal name must be at least 3 characters'
    }

    return null
  })

  protected readonly purchasePriceError = computed(() => {
    this.formValueState()
    if (!this.controls.purchasePrice.touched && !this.submitted()) {
      return null
    }

    if (this.controls.purchasePrice.hasError('required')) {
      return 'Purchase price is required'
    }

    if (this.controls.purchasePrice.hasError('min')) {
      return 'Purchase price must be greater than 0'
    }

    return null
  })

  protected readonly addressError = computed(() => {
    this.formValueState()
    if (!this.controls.address.touched && !this.submitted()) {
      return null
    }

    if (this.controls.address.hasError('required')) {
      return 'Address is required'
    }

    if (this.controls.address.hasError('minlength')) {
      return 'Address must be at least 3 characters'
    }

    return null
  })

  protected readonly noiError = computed(() => {
    this.formValueState()
    if (!this.controls.noi.touched && !this.submitted()) {
      return null
    }

    if (this.controls.noi.hasError('required')) {
      return 'NOI is required'
    }

    if (this.controls.noi.hasError('min')) {
      return 'NOI cannot be negative'
    }

    return null
  })

  protected onSubmit(): void {
    if (this.addDealForm.invalid) {
      this.submitted.set(true)
      this.addDealForm.markAllAsTouched()
      return
    }

    this.submitDeal.emit(this.buildPayload())
  }

  protected onCancel(): void {
    this.submitted.set(false)
    this.addDealForm.reset()
    this.cancel.emit()
  }

  private buildPayload(): DealCreatePayload {
    const rawValue = this.addDealForm.getRawValue()
    return {
      name: rawValue.name ?? '',
      purchasePrice: rawValue.purchasePrice ?? 0,
      address: rawValue.address ?? '',
      noi: rawValue.noi ?? 0,
    }
  }
}
