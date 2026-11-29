import { shallowRef } from 'vue'

import { listKeys, load, save } from './storage'
import type { ReleaseNote } from './releaseNotes'

/**
 * *What's new* after an update: the app remembers the version the player last saw. When a
 * newer version starts, the dialog (WhatsNewDialog.vue) lists the release notes of every
 * version since then – from the version that was running up to this one.
 *
 * - A fresh install shows nothing (there is nothing "new" yet).
 * - Players who already played before this feature existed have no stored version; they see
 *   the notes of the current version only.
 * - The version counts as seen once the dialog is closed, so an app closed right after the
 *   update still shows the notes next time.
 */

const SEEN_KEY = 'app:seenVersion'

/** Release notes waiting to be shown (newest first); empty while there is nothing to show. */
export const pendingNotes = shallowRef<readonly ReleaseNote[]>([])

/** Compares two `MAJOR.MINOR.PATCH` versions (a pre-release suffix is ignored). */
export function compareVersions(a: string, b: string): number {
  const parts = (version: string) => version.split('-')[0]!.split('.').map((part) => Number(part) || 0)
  const [pa, pb] = [parts(a), parts(b)]
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0)
    if (diff !== 0) return diff
  }
  return 0
}

/**
 * The notes of every version after `from` up to and including `to`, newest first, without
 * versions that have nothing to tell. `from = null`: only the notes of `to`.
 */
export function notesBetween(
  notes: readonly ReleaseNote[],
  from: string | null,
  to: string,
): ReleaseNote[] {
  return notes
    .filter((note) =>
      from === null
        ? compareVersions(note.version, to) === 0
        : compareVersions(note.version, from) > 0 && compareVersions(note.version, to) <= 0,
    )
    .filter((note) => note.en.length > 0 || note.de.length > 0)
    .sort((a, b) => compareVersions(b.version, a.version))
}

/**
 * Decides at start-up whether to show the dialog. Call it before anything writes to storage
 * (`main.ts`): an empty storage is how a fresh install is recognised.
 */
export async function initWhatsNew(current: string = __APP_VERSION__): Promise<void> {
  const seen = load<string | null>(SEEN_KEY, null, (raw) => (typeof raw === 'string' ? raw : undefined))
  if (seen === null && !listKeys().some((key) => key !== SEEN_KEY)) {
    markSeen(current)
    return
  }
  if (seen !== null && compareVersions(current, seen) <= 0) {
    // Same version – or an older one (a rollback): nothing new, but remember what runs.
    if (seen !== current) markSeen(current)
    return
  }
  // Loaded only when needed: the notes are not part of the start bundle.
  const { releaseNotes } = await import('./releaseNotes')
  const notes = notesBetween(releaseNotes, seen, current)
  if (notes.length === 0) markSeen(current)
  else pendingNotes.value = notes
}

/** Closes the dialog; the running version counts as seen. */
export function dismissWhatsNew(current: string = __APP_VERSION__): void {
  pendingNotes.value = []
  markSeen(current)
}

/** Remembers `current` as seen (also after importing a backup, which brings its own value). */
export function markSeen(current: string = __APP_VERSION__): void {
  save(SEEN_KEY, current)
}

/** Opens the dialog with the notes of every version (Settings → What's new). */
export async function showAllNotes(): Promise<void> {
  const { releaseNotes } = await import('./releaseNotes')
  pendingNotes.value = notesBetween(releaseNotes, '0.0.0', __APP_VERSION__)
}
