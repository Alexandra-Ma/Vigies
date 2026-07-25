// Socle d'accès HTTP client — un seul chemin pour les appels /api/*.
// Non-ok → throw ApiError (message serveur { error }) ; 204 → void.

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly details?: unknown,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

function extractError(body: unknown): { message: string; details?: unknown } {
  if (body && typeof body === 'object') {
    const rec = body as Record<string, unknown>
    return {
      message: typeof rec.error === 'string' ? rec.error : 'Une erreur est survenue',
      details: rec.details,
    }
  }
  return { message: 'Une erreur est survenue' }
}

async function apiFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init)
  if (res.status === 204) return undefined as T

  const text = await res.text()
  let body: unknown = null
  if (text) {
    try {
      body = JSON.parse(text)
    } catch {
      body = text
    }
  }

  if (!res.ok) {
    const { message, details } = extractError(body)
    throw new ApiError(res.status, message, details)
  }
  return body as T
}

const jsonInit = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})

export function apiGet<T>(url: string): Promise<T> {
  return apiFetch<T>(url)
}
export function apiPost<T>(url: string, body: unknown): Promise<T> {
  return apiFetch<T>(url, jsonInit('POST', body))
}
export function apiPatch<T>(url: string, body: unknown): Promise<T> {
  return apiFetch<T>(url, jsonInit('PATCH', body))
}
export function apiDelete(url: string): Promise<void> {
  return apiFetch<void>(url, { method: 'DELETE' })
}

/** ApiError → message serveur ; sinon message générique FR */
export function getErrorMessage(e: unknown): string {
  if (e instanceof ApiError) return e.message
  if (e instanceof Error && e.message) return e.message
  return 'Une erreur est survenue'
}
