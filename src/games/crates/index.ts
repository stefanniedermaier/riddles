import { t } from '@/core/i18n'
import { defineParsedSlot, type SaveSlot } from '@/core/saveSlot'
import { seededPlay } from '../routes'
import type { GameDescriptor } from '../types'
import {
  CRATE_COUNT,
  DIFFICULTIES,
  isCratesSave,
  modeOf,
  statVariant,
  type CratesMode,
  type CratesSave,
  type Difficulty,
} from './logic/types'

export { DIFFICULTIES, type Difficulty }

/**
 * The running game of a kind of room, checked for its shape. Whether its moves replay in its
 * room is checked by the play view (`CratesPlay.vue`), so the rules stay out of the start bundle.
 */
const slotFor = (key: string, mode: CratesMode): SaveSlot<CratesSave> =>
  defineParsedSlot<CratesSave>(key, (raw) => (isCratesSave(raw) && modeOf(raw.puzzle) === mode ? raw : null))

const SLOTS: Record<CratesMode, SaveSlot<CratesSave>> = {
  platforms: slotFor('crates:current:v1', 'platforms'),
  exit: slotFor('crates:exit:current:v1', 'exit'),
}

/** The running game of a kind of room (shared by Home, lobby and play view). */
export const saveSlotOf = (mode: CratesMode): SaveSlot<CratesSave> => SLOTS[mode]

/** "3 crates" (platform rooms) or "small room" (*Way out*, whose crate count varies). */
export function sizeLabel(difficulty: Difficulty, mode: CratesMode = 'platforms'): string {
  return mode === 'exit'
    ? t(`crates.exitSize.${difficulty}`)
    : t('crates.sizeLabel', { crates: CRATE_COUNT[difficulty] })
}

/** "Way out" in front of a *Way out* label, nothing for platform rooms. */
export const modePrefix = (mode: CratesMode, label: string): string =>
  mode === 'exit' ? `${t('crates.modes.exit')} · ${label}` : label

/** Statistics variants: platform rooms keep the plain difficulties, *Way out* ones are prefixed. */
const VARIANTS = [...DIFFICULTIES, ...DIFFICULTIES.map((d) => statVariant('exit', d))]

/** A statistics variant split into kind of room and difficulty (null if unknown). */
export function parseVariant(variant: string): { mode: CratesMode; difficulty: Difficulty } | null {
  const mode: CratesMode = variant.startsWith('exit-') ? 'exit' : 'platforms'
  const difficulty = mode === 'exit' ? variant.slice(5) : variant
  return (DIFFICULTIES as readonly string[]).includes(difficulty) ? { mode, difficulty: difficulty as Difficulty } : null
}

export const descriptor: GameDescriptor = {
  id: 'crates',
  variants: VARIANTS,
  statKind: 'time',
  // A *Way out* room's variant is `exit-<difficulty>`: the play view takes `?mode=exit&new=<difficulty>`.
  seeded: {
    version: 1,
    daily: 'medium',
    dailyChoices: [
      { variant: 'medium', label: () => t('crates.modes.platforms') },
      { variant: statVariant('exit', 'medium'), label: () => t('crates.modes.exit') },
    ],
    play: (variant, query) => {
      const parsed = parseVariant(variant)
      return parsed?.mode === 'exit'
        ? { name: 'crates-play', query: { mode: 'exit', new: parsed.difficulty, ...query } }
        : seededPlay('crates')(variant, query)
    },
  },
  variantLabel: (variant) => {
    const parsed = parseVariant(variant)
    if (!parsed) return variant
    const { mode, difficulty } = parsed
    return modePrefix(mode, t('common.variantLabel', { difficulty: t(`difficulty.${difficulty}`), size: sizeLabel(difficulty, mode) }))
  },
  hasSavedGame: () => SLOTS.platforms.exists() || SLOTS.exit.exists(),
  settingsComponent: () => import('./CratesSettings.vue'),
}
