/**
 * Namespaced, fault-tolerant wrapper around `localStorage`.
 *
 * - Every key is prefixed with `riddles:`.
 * - Values are stored as JSON.
 * - Schema versions are part of the key (e.g. `sudoku:current:v1`), so data written by an
 *   incompatible older version is simply ignored.
 * - Storage failures (private mode, quota exceeded) never crash the app.
 */
import { ref, watch, type Ref } from 'vue'

import { compareCodeUnits } from './compare'

const STORAGE_PREFIX = 'riddles:'

function backend(): Storage | null {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

/** Reads and parses a value. Returns `fallback` if missing, unreadable or rejected by `parse`. */
export function load<T>(key: string, fallback: T, parse?: (raw: unknown) => T | undefined): T {
  const store = backend()
  if (!store) return fallback
  try {
    const text = store.getItem(STORAGE_PREFIX + key)
    if (text === null) return fallback
    const raw: unknown = JSON.parse(text)
    if (!parse) return raw as T
    const parsed = parse(raw)
    return parsed === undefined ? fallback : parsed
  } catch {
    return fallback
  }
}

/** Serialises and stores a value. Returns `false` if the value could not be stored. */
export function save(key: string, value: unknown): boolean {
  const store = backend()
  if (!store) return false
  try {
    store.setItem(STORAGE_PREFIX + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

/** Deletes a key; storage failures are ignored. */
export function remove(key: string): void {
  try {
    backend()?.removeItem(STORAGE_PREFIX + key)
  } catch {
    // ignore
  }
}

/** Whether a value is stored under `key` (valid or not). */
export function has(key: string): boolean {
  try {
    return backend()?.getItem(STORAGE_PREFIX + key) != null
  } catch {
    return false
  }
}

/** All keys (without prefix) that belong to this app. */
export function listKeys(): string[] {
  const store = backend()
  if (!store) return []
  const keys: string[] = []
  for (let i = 0; i < store.length; i++) {
    const key = store.key(i)
    if (key?.startsWith(STORAGE_PREFIX)) keys.push(key.slice(STORAGE_PREFIX.length))
  }
  return keys.sort(compareCodeUnits)
}

/** Removes every key that belongs to this app (pending persistent-ref writes are dropped). */
export function clearAll(): void {
  dirty.clear()
  for (const key of listKeys()) remove(key)
  persistentRefs.clear()
}

const persistentRefs = new Map<string, Ref<unknown>>()

/** Persistent refs changed since the last write, written together in a microtask. */
const dirty = new Map<string, Ref<unknown>>()
let flushQueued = false

/**
 * Writes all pending persistent-ref changes now. Runs automatically after the current task,
 * when the page is hidden or unloaded, and before an export or import.
 */
export function flushPersistentRefs(): void {
  flushQueued = false
  const entries = [...dirty]
  dirty.clear()
  for (const [key, state] of entries) save(key, state.value)
}

function markDirty(key: string, state: Ref<unknown>): void {
  dirty.set(key, state)
  if (flushQueued) return
  flushQueued = true
  queueMicrotask(() => {
    if (flushQueued) flushPersistentRefs()
  })
}

if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', flushPersistentRefs)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushPersistentRefs()
  })
}

export interface PersistentRefOptions<T> {
  /** Validates / migrates raw stored data; return `undefined` to fall back to the default. */
  parse?: (raw: unknown) => T | undefined
}

/**
 * A Vue ref that is loaded from storage once and written back after (deep) changes.
 * Changes made in the same task are batched into one write (a microtask later, or earlier
 * via `flushPersistentRefs`). Refs are shared per key, so all components see the same value.
 */
export function usePersistentRef<T>(
  key: string,
  fallback: T,
  options: PersistentRefOptions<T> = {},
): Ref<T> {
  const existing = persistentRefs.get(key)
  if (existing) return existing as Ref<T>

  const state = ref(load(key, fallback, options.parse)) as Ref<T>
  // `sync` only marks the key; the (possibly large) value is serialised once per batch.
  watch(state, () => markDirty(key, state as Ref<unknown>), { deep: true, flush: 'sync' })
  persistentRefs.set(key, state)
  return state
}

// ---------------------------------------------------------------------------
// Export / import

export interface ExportFile {
  app: 'riddles'
  format: 1
  version: string
  exportedAt: string
  data: Record<string, unknown>
}

/**
 * Why a backup could not be read or restored. `message` is a code: `not-json`, `wrong-format`,
 * `too-large` or `storage-failed` (the data did not fit; the previous data was restored).
 */
export class ImportError extends Error {}

/** Largest backup file accepted (characters / bytes); real backups are a few kilobytes. */
export const MAX_IMPORT_SIZE = 5 * 1024 * 1024

/** Keys a backup may contain (the app's own keys look like `sudoku:current:v1`). */
const SAFE_KEY = /^[a-zA-Z0-9:._-]{1,80}$/

/** A snapshot of all app data (pending writes included), to be saved as a backup file. */
export function exportData(version: string): ExportFile {
  flushPersistentRefs()
  const data: Record<string, unknown> = {}
  for (const key of listKeys()) {
    data[key] = load<unknown>(key, null)
  }
  return { app: 'riddles', format: 1, version, exportedAt: new Date().toISOString(), data }
}

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/**
 * Parses and validates the text of an export file. Throws `ImportError` when it is too large,
 * not JSON, not a Riddles backup or contains keys the app would never write.
 */
export function parseExport(text: string): ExportFile {
  if (text.length > MAX_IMPORT_SIZE) throw new ImportError('too-large')
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    throw new ImportError('not-json')
  }
  if (
    !isPlainObject(raw) ||
    raw.app !== 'riddles' ||
    raw.format !== 1 ||
    !isPlainObject(raw.data) ||
    !Object.keys(raw.data).every((key) => SAFE_KEY.test(key))
  ) {
    throw new ImportError('wrong-format')
  }
  return raw as unknown as ExportFile
}

/**
 * Replaces all app data with the content of an export file. All or nothing: if any value
 * cannot be stored (quota), the previous data is restored and `ImportError('storage-failed')`
 * is thrown. Reload the app afterwards.
 */
export function importData(file: ExportFile): void {
  flushPersistentRefs()
  const store = backend()
  if (!store) throw new ImportError('storage-failed')
  const snapshot = new Map<string, string>()
  for (const key of listKeys()) {
    const text = store.getItem(STORAGE_PREFIX + key)
    if (text !== null) snapshot.set(key, text)
  }
  clearAll()
  const ok = Object.entries(file.data).every(([key, value]) => SAFE_KEY.test(key) && save(key, value))
  if (ok) return
  clearAll()
  for (const [key, text] of snapshot) {
    try {
      store.setItem(STORAGE_PREFIX + key, text)
    } catch {
      // Restoring what fitted before cannot normally fail; nothing more can be done here.
    }
  }
  throw new ImportError('storage-failed')
}

/**
 * Asks the browser to keep our storage even under storage pressure
 * (most relevant for Safari/iOS, which may evict data of rarely used sites).
 */
export async function requestPersistentStorage(): Promise<boolean> {
  try {
    if (!navigator.storage?.persist) return false
    if (await navigator.storage.persisted()) return true
    return await navigator.storage.persist()
  } catch {
    return false
  }
}
