import { Router } from '@angular/router'
import { fireEvent, render, screen } from '@testing-library/angular'
import { AuthService } from '../auth.service'
import { LoginComponent } from './login.component'

describe('LoginComponent', () => {
  async function renderLogin() {
    const router = {
      navigate: jest.fn(),
    }

    const authService = new AuthService()

    return render(LoginComponent, {
      providers: [
        { provide: AuthService, useValue: authService },
        { provide: Router, useValue: router },
      ],
    })
  }

  it('shows required-field messages after the user leaves empty inputs', async () => {
    await renderLogin()

    fireEvent.blur(screen.getByLabelText(/username/i))
    fireEvent.blur(screen.getByLabelText(/password/i))

    expect(screen.getByText('Username is required')).toBeInTheDocument()
    expect(screen.getByText('Password is required')).toBeInTheDocument()
  })

  it('moves focus to the first invalid field after an empty submit', async () => {
    await renderLogin()

    fireEvent.submit(
      screen.getByRole('button', { name: /sign in/i }).closest('form')!,
    )

    expect(screen.getByLabelText(/username/i)).toHaveFocus()
  })

  it('navigates to the deals page after a successful login', async () => {
    const router = { navigate: jest.fn() }
    const authService = new AuthService()

    await render(LoginComponent, {
      providers: [
        { provide: AuthService, useValue: authService },
        { provide: Router, useValue: router },
      ],
    })

    fireEvent.input(screen.getByLabelText(/username/i), {
      target: { value: 'demo' },
    })
    fireEvent.input(screen.getByLabelText(/password/i), {
      target: { value: 'safe123' },
    })
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))

    expect(router.navigate).toHaveBeenCalledWith(['/deals'])
    expect(screen.queryByText(/invalid username or password/i)).toBeNull()
  })

  it('shows a helpful error message when login fails', async () => {
    const router = { navigate: jest.fn() }
    const authService = new AuthService()

    await render(LoginComponent, {
      providers: [
        { provide: AuthService, useValue: authService },
        { provide: Router, useValue: router },
      ],
    })

    fireEvent.input(screen.getByLabelText(/username/i), {
      target: { value: 'wrong' },
    })
    fireEvent.input(screen.getByLabelText(/password/i), {
      target: { value: 'creds' },
    })
    fireEvent.click(screen.getByRole('button', { name: /sign in/i }))

    expect(router.navigate).not.toHaveBeenCalled()
    expect(
      screen.getByText('Invalid username or password. Try: demo / safe123'),
    ).toBeInTheDocument()
  })
})
