'use client'

import { useCallback, useEffect, useState } from 'react'
import { apiGet, apiPost, apiPatch, apiDelete, getErrorMessage } from '@/lib/api/http'

export type CrudItem = { id: string }

type BooleanKeys<T> = { [K in keyof T]: T[K] extends boolean ? K : never }[keyof T] & string

export type MutationOpts<T> = {
  /** Enrichit la réponse serveur avant insertion (ex. ajout d'un _count par défaut). */
  transform?: (received: T) => T
  /** Répercute un changement sur les autres items (ex. is_default exclusif). */
  mapOthers?: (other: T, received: T) => T
  /** Position d'insertion à la création (défaut 'end'). */
  position?: 'start' | 'end'
}

/**
 * CRUD générique pour les pages admin : chargement, create/update (→ message
 * d'erreur ou null), toggle optimiste, et machine à états de suppression.
 */
export function useCrudList<T extends CrudItem>(opts: {
  endpoint: string
  initialItems?: T[]
  query?: string
  sort?: (a: T, b: T) => number
}) {
  const { endpoint, initialItems, query, sort } = opts
  const [items, setItems] = useState<T[]>(initialItems ?? [])
  const [loading, setLoading] = useState(initialItems === undefined)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [deletePending, setDeletePending] = useState<T | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const applySort = useCallback((arr: T[]) => (sort ? [...arr].sort(sort) : arr), [sort])
  const url = query ? `${endpoint}?${query}` : endpoint

  const reload = useCallback(async () => {
    setLoading(true)
    setLoadError(null)
    try {
      setItems(applySort(await apiGet<T[]>(url)))
    } catch (e) {
      setLoadError(getErrorMessage(e))
    } finally {
      setLoading(false)
    }
  }, [url, applySort])

  useEffect(() => {
    if (initialItems !== undefined) return
    let cancelled = false
    apiGet<T[]>(url)
      .then((d) => { if (!cancelled) setItems(applySort(d)) })
      .catch((e) => { if (!cancelled) setLoadError(getErrorMessage(e)) })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url])

  const create = useCallback(async (payload: unknown, o?: MutationOpts<T>): Promise<string | null> => {
    try {
      let created = await apiPost<T>(endpoint, payload)
      if (o?.transform) created = o.transform(created)
      setItems((prev) => {
        let next = o?.position === 'start' ? [created, ...prev] : [...prev, created]
        if (o?.mapOthers) next = next.map((x) => (x.id === created.id ? x : o.mapOthers!(x, created)))
        return applySort(next)
      })
      return null
    } catch (e) {
      return getErrorMessage(e)
    }
  }, [endpoint, applySort])

  const update = useCallback(async (id: string, payload: unknown, o?: MutationOpts<T>): Promise<string | null> => {
    try {
      let updated = await apiPatch<T>(`${endpoint}/${id}`, payload)
      if (o?.transform) updated = o.transform(updated)
      setItems((prev) => {
        let next = prev.map((x) => (x.id === updated.id ? updated : x))
        if (o?.mapOthers) next = next.map((x) => (x.id === updated.id ? x : o.mapOthers!(x, updated)))
        return applySort(next)
      })
      return null
    } catch (e) {
      return getErrorMessage(e)
    }
  }, [endpoint, applySort])

  const toggle = useCallback(async (item: T, key: BooleanKeys<T>) => {
    const nextVal = !item[key]
    setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, [key]: nextVal } : x)))
    try {
      await apiPatch(`${endpoint}/${item.id}`, { [key]: nextVal })
    } catch {
      setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, [key]: item[key] } : x)))
    }
  }, [endpoint])

  const confirmDelete = useCallback(async () => {
    if (!deletePending) return
    setDeleteError(null)
    try {
      await apiDelete(`${endpoint}/${deletePending.id}`)
      setItems((prev) => prev.filter((x) => x.id !== deletePending.id))
      setDeletePending(null)
    } catch (e) {
      setDeleteError(getErrorMessage(e))
    }
  }, [deletePending, endpoint])

  return {
    items,
    setItems,
    loading,
    loadError,
    reload,
    create,
    update,
    toggle,
    deletion: {
      pending: deletePending,
      error: deleteError,
      request: (item: T) => { setDeleteError(null); setDeletePending(item) },
      cancel: () => { setDeletePending(null); setDeleteError(null) },
      confirm: confirmDelete,
    },
  }
}
