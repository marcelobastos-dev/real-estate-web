import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
  signal,
} from '@angular/core'
import { toSignal } from '@angular/core/rxjs-interop'
import { CommonModule } from '@angular/common'
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms'
import { Router } from '@angular/router'
import { AuthService } from '../auth.service'

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder)
  private readonly authService = inject(AuthService)
  private readonly router = inject(Router)
  private readonly elementRef = inject(ElementRef<HTMLElement>)

  protected readonly form = this.fb.nonNullable.group({
    username: ['', [Validators.required]],
    password: ['', [Validators.required]],
  })

  protected readonly controls = this.form.controls
  protected readonly error = signal<string | null>(null)

  private readonly formValueState = toSignal(this.form.valueChanges, {
    initialValue: this.form.getRawValue(),
  })

  protected readonly usernameError = computed(() => {
    this.formValueState()
    if (this.controls.username.hasError('required')) {
      return 'Username is required'
    }
    return null
  })

  protected readonly passwordError = computed(() => {
    this.formValueState()
    if (this.controls.password.hasError('required')) {
      return 'Password is required'
    }
    return null
  })

  protected onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched()
      this.focusFirstInvalidField()
      return
    }

    this.attemptLogin()
  }

  private focusFirstInvalidField(): void {
    const firstInvalidSelector = this.controls.username.invalid
      ? '[formControlName="username"]'
      : this.controls.password.invalid
        ? '[formControlName="password"]'
        : null

    if (!firstInvalidSelector) {
      return
    }

    const hostElement = this.elementRef.nativeElement as HTMLElement
    const field = hostElement.querySelector(firstInvalidSelector)

    if (field instanceof HTMLInputElement) {
      field.focus()
    }
  }

  private attemptLogin(): void {
    this.error.set(null)

    const { username, password } = this.form.getRawValue()
    const success = this.authService.login(username, password)

    if (success) {
      this.router.navigate(['/deals'])
      return
    }

    this.handleFailedLogin()
  }

  private handleFailedLogin(): void {
    this.error.set('Invalid username or password. Try: demo / safe123')
  }
}
