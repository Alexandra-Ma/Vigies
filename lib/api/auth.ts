import { apiPost } from './http'

export function login(email: string, password: string): Promise<void> {
  return apiPost<void>('/api/auth/login', { email, password })
}

export function logout(): Promise<void> {
  return apiPost<void>('/api/auth/logout', {})
}
