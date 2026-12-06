import { t } from '@/core/i18n'

import type { Position, Room } from './logic/types'

/**
 * Name of a cell as a player reads it: column letter and row number, counted inside the outer
 * ring of rock ("A1" is the top-left cell inside it).
 */
export function cellName(room: Pick<Room, 'cols'>, cell: number): string {
  const col = cell % room.cols
  const row = Math.floor(cell / room.cols)
  return `${String.fromCharCode(64 + col)}${row}`
}

/** What a cell holds, for screen readers ("C4: crate on a platform"). */
export function describeCell(room: Room, position: Position, stuck: ReadonlySet<number>, cell: number): string {
  const name = cellName(room, cell)
  const target = room.targets.includes(cell)
  if (room.walls[cell]) return t('crates.play.cells.wall', { cell: name })
  if (cell === position.player) return t(target ? 'crates.play.cells.minerOnPlatform' : 'crates.play.cells.miner', { cell: name })
  if (position.crates.includes(cell)) {
    if (target) return t('crates.play.cells.crateHome', { cell: name })
    return t(stuck.has(cell) ? 'crates.play.cells.crateStuck' : 'crates.play.cells.crate', { cell: name })
  }
  return t(target ? 'crates.play.cells.platform' : 'crates.play.cells.floor', { cell: name })
}

/** The cells of one row inside the outer ring of rock. */
export function rowCells(room: Pick<Room, 'cols'>, row: number): number[] {
  return Array.from({ length: room.cols - 2 }, (_, c) => row * room.cols + c + 1)
}
