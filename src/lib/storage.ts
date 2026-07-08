import type { OpsState } from './types'

const STORAGE_KEY = 'opsdeck.state.v1'

/**
 * Load persisted state from localStorage. Any parse failure or missing key
 * returns null so the caller falls back to fresh seed data — we never let a
 * corrupt blob crash the app.
 */
export function loadState(): OpsState | null {
  if (typeof window === 'undefined') {
    return null
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return null
    }
    const parsed = JSON.parse(raw) as OpsState
    if (!parsed || !Array.isArray(parsed.services) || !Array.isArray(parsed.incidents)) {
      return null
    }
    return parsed
  } catch {
    return null
  }
}

export function saveState(state: OpsState): void {
  if (typeof window === 'undefined') {
    return
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Storage full or blocked (private mode) — the app still works in-memory.
  }
}

export function clearState(): void {
  if (typeof window === 'undefined') {
    return
  }
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Ignore — nothing else to do if removal fails.
  }
}
