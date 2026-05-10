import { AuthService } from './auth.service'

describe('AuthService', () => {
  let service: AuthService

  beforeEach(() => {
    service = new AuthService()
  })

  it('logs in with the demo credentials and exposes the current user', () => {
    expect(service.login('demo', 'safe123')).toBe(true)
    expect(service.isLoggedIn()).toBe(true)
    expect(service.currentUser()).toEqual({ id: '1', username: 'demo' })
  })

  it('rejects invalid credentials and clears the user on logout', () => {
    expect(service.login('wrong', 'creds')).toBe(false)
    expect(service.isLoggedIn()).toBe(false)

    service.login('demo', 'safe123')
    service.logout()

    expect(service.isLoggedIn()).toBe(false)
    expect(service.currentUser()).toBeNull()
  })
})
