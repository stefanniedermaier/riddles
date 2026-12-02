import { useGameSettings } from '@/core/settings'

interface SudokuSettings extends Record<string, boolean | string> {
  highlightPeers: boolean
  highlightSameDigits: boolean
  autoCleanNotes: boolean
  /** Wrong digits turn red at once and are counted; the Check button is gone. */
  instantMistakes: boolean
  /** Last mode chosen in the lobby (`classic` or `mini`); not shown in the settings view. */
  lastMode: string
}

/** Sudoku-specific settings, persisted under `riddles:sudoku:settings`. */
export const sudokuSettings = useGameSettings<SudokuSettings>('sudoku', {
  highlightPeers: true,
  highlightSameDigits: true,
  autoCleanNotes: true,
  instantMistakes: false,
  lastMode: 'classic',
})
