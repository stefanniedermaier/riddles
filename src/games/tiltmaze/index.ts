import { t } from '@/core/i18n'
import { defineSaveSlot } from '@/core/saveSlot'
import { seededPlay } from '../routes'
import type { GameDescriptor } from '../types'
import { parseRun, type MazeRun } from './logic/run'
import { DIFFICULTIES, SPECS, type Difficulty } from './logic/types'

export { DIFFICULTIES, type Difficulty }

/** The running game: the ball's run (the maze follows from its seed) and the clock. */
export interface TiltMazeSave {
  run: MazeRun
  elapsedMs: number
}

function isTiltMazeSave(raw: unknown): raw is TiltMazeSave {
  const save = raw as Partial<TiltMazeSave> | null
  return (
    typeof save === 'object' &&
    save !== null &&
    typeof save.elapsedMs === 'number' &&
    Number.isFinite(save.elapsedMs) &&
    parseRun(save.run) !== null &&
    !save.run!.won
  )
}

/** Storage key of the running game. */
const SAVE_KEY = 'tiltmaze:current:v1'

/** The running game (validated, shared by Home, lobby and play view). */
export const saveSlot = defineSaveSlot(SAVE_KEY, isTiltMazeSave)

/** "11 × 7 · holes" etc. */
export function sizeLabel(difficulty: Difficulty): string {
  const { cols, rows, holes } = SPECS[difficulty]
  const size = t('tiltmaze.sizeLabel', { cols, rows })
  return holes > 0 ? t('tiltmaze.withHoles', { size }) : size
}

export const descriptor: GameDescriptor = {
  id: 'tiltmaze',
  variants: DIFFICULTIES,
  statKind: 'time',
  // The maze generator is the "puzzle"; the physics only decide how fast it is played.
  seeded: { version: 1, daily: 'medium', play: seededPlay('tiltmaze') },
  variantLabel: (variant) => t(`difficulty.${variant as Difficulty}`),
  hasSavedGame: () => saveSlot.exists(),
  settingsComponent: () => import('./MazeSettings.vue'),
}
