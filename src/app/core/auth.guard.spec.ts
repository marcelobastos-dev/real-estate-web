import { TestBed } from '@angular/core/testing'
import { Router } from '@angular/router'
import { authGuard } from './auth.guard'
import { AuthService } from '../features/auth/auth.service'

describe('authGuard', () => {
  const router = {
    createUrlTree: jest.fn(),
  }

  const authService = {
    isLoggedIn: jest.fn(),
  }

  beforeEach(() => {
    jest.clearAllMocks()

    TestBed.configureTestingModule({
      providers: [
        { provide: Router, useValue: router },
        { provide: AuthService, useValue: authService },
      ],
    })
  })

  it('allows access when the user is logged in', () => {
    authService.isLoggedIn.mockReturnValue(true)

    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as never, {} as never),
    )

    expect(result).toBe(true)
    expect(router.createUrlTree).not.toHaveBeenCalled()
  })

  it('redirects to login when the user is not logged in', () => {
    authService.isLoggedIn.mockReturnValue(false)
    const loginTree = { redirectedTo: '/login' }
    router.createUrlTree.mockReturnValue(loginTree)

    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as never, {} as never),
    )

    expect(result).toBe(loginTree)
    expect(router.createUrlTree).toHaveBeenCalledWith(['/login'])
  })
})
