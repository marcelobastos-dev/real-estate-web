import { Router } from '@angular/router'
import { fireEvent, render, screen, waitFor } from '@testing-library/angular'
import { AuthService } from '../auth/auth.service'
import { DealsComponent } from './deals.component'
import { DealsService } from './deals.service'

describe('DealsComponent', () => {
  it('lets an authenticated user add a deal and filter the list', async () => {
    const router = {
      navigate: jest.fn(),
    }
    const authService = new AuthService()
    const dealsService = new DealsService()

    authService.login('demo', 'safe123')

    await render(DealsComponent, {
      providers: [
        { provide: AuthService, useValue: authService },
        { provide: DealsService, useValue: dealsService },
        { provide: Router, useValue: router },
      ],
    })

    const hasText = (text: string) =>
      screen.queryAllByText(
        (_, element) =>
          element?.textContent?.replace(/\s+/g, ' ').includes(text) ?? false,
      ).length > 0

    expect(
      screen.getByRole('button', { name: /sign out/i }),
    ).toBeInTheDocument()
    expect(hasText('Showing 5 of 5 deals')).toBe(true)

    fireEvent.click(screen.getByRole('button', { name: /add deal/i }))

    fireEvent.input(screen.getByLabelText(/deal name/i), {
      target: { value: 'Lake View Office' },
    })
    fireEvent.input(screen.getByLabelText(/purchase price/i), {
      target: { value: '4000000' },
    })
    fireEvent.input(screen.getByLabelText(/address/i), {
      target: { value: '99 Lake St' },
    })
    fireEvent.input(screen.getByLabelText(/^noi/i), {
      target: { value: '280000' },
    })
    fireEvent.click(screen.getByRole('button', { name: /add deal/i }))

    expect(
      screen.getByRole('cell', { name: /lake view office/i }),
    ).toBeInTheDocument()
    expect(hasText('Showing 6 of 6 deals')).toBe(true)

    fireEvent.input(screen.getByLabelText(/search by name/i), {
      target: { value: 'lake' },
    })

    await waitFor(() => {
      expect(hasText('Showing 1 of 6 deals')).toBe(true)
    })

    expect(
      screen.getByRole('cell', { name: /lake view office/i }),
    ).toBeInTheDocument()
  })

  it('applies strict greater-than and less-than price filters', async () => {
    const router = {
      navigate: jest.fn(),
    }
    const authService = new AuthService()
    const dealsService = new DealsService()

    authService.login('demo', 'safe123')

    await render(DealsComponent, {
      providers: [
        { provide: AuthService, useValue: authService },
        { provide: DealsService, useValue: dealsService },
        { provide: Router, useValue: router },
      ],
    })

    const hasText = (text: string) =>
      screen.queryAllByText(
        (_, element) =>
          element?.textContent?.replace(/\s+/g, ' ').includes(text) ?? false,
      ).length > 0

    fireEvent.change(screen.getByLabelText(/price filter/i), {
      target: { value: 'greaterThan' },
    })
    fireEvent.input(screen.getByLabelText(/amount/i), {
      target: { value: '5000000' },
    })

    await waitFor(() => {
      expect(hasText('Showing 2 of 5 deals')).toBe(true)
    })

    fireEvent.change(screen.getByLabelText(/price filter/i), {
      target: { value: 'lessThan' },
    })
    fireEvent.input(screen.getByLabelText(/amount/i), {
      target: { value: '5000000' },
    })

    await waitFor(() => {
      expect(hasText('Showing 2 of 5 deals')).toBe(true)
    })
  })
})
