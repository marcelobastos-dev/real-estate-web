import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core'

@Component({
  selector: 'app-deals-header',
  standalone: true,
  templateUrl: './deals-header.component.html',
  styleUrl: './deals-header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DealsHeaderComponent {
  public readonly username = input<string | null>(null)
  public readonly isShowingAddForm = input(false)

  public readonly toggleAddForm = output<void>()
  public readonly logout = output<void>()

  protected onToggleAddForm(): void {
    this.toggleAddForm.emit()
  }

  protected onLogout(): void {
    this.logout.emit()
  }
}
