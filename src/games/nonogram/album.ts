/**
 * The pictures found in *Pictures*: the ids of the solved ones, stored under
 * `riddles:nonogram:pictures:v1`. A new picture game picks one that has not been found yet.
 */
import { load, save } from '@/core/storage'

const KEY = 'nonogram:pictures:v1'

const isIdList = (raw: unknown): raw is string[] => Array.isArray(raw) && raw.every((id) => typeof id === 'string')

/** The ids of the pictures solved so far. */
export const solvedPictures = (): Set<string> => new Set(load<string[]>(KEY, [], (raw) => (isIdList(raw) ? raw : undefined)))

/** Adds a solved picture; returns how many pictures have been found. */
export function markPictureSolved(id: string): number {
  const solved = solvedPictures()
  if (!solved.has(id)) {
    solved.add(id)
    save(KEY, [...solved])
  }
  return solved.size
}
