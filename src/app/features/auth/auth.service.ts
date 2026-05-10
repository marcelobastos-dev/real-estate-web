import { Injectable, computed, signal } from '@angular/core'
import { User } from './auth.model'

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly DEMO_USERNAME = 'demo'
  private readonly DEMO_PASSWORD = 'safe123'

  private readonly currentUserSignal = signal<User | null>(null)
  public readonly currentUser = this.currentUserSignal.asReadonly()
  public readonly isAuthenticated = computed(
    () => this.currentUserSignal() !== null,
  )

  public login(username: string, password: string): boolean {
    if (username === this.DEMO_USERNAME && password === this.DEMO_PASSWORD) {
      this.currentUserSignal.set({
        id: '1',
        username,
      })
      return true
    }
    return false
  }

  public logout(): void {
    this.currentUserSignal.set(null)
  }

  public isLoggedIn(): boolean {
    return this.isAuthenticated()
  }
}
