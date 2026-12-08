import { t } from '@/core/i18n'

import { neighbour } from './logic/room'
import { DIRS, type Position, type Room } from './logic/types'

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
  if (cell === room.exit) {
    // The exit lies in the outer ring: it is named after the floor cell inside it.
    const inside = DIRS.map((d) => neighbour(room, cell, d)).find((n) => n >= 0 && room.walls[n] === 0) ?? cell
    return t('crates.play.cells.exit', { cell: cellName(room, inside) })
  }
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

/** The cells of one row inside the outer ring of rock, with an exit at the row's end. */
export function rowCells(room: Pick<Room, 'cols' | 'exit'>, row: number): number[] {
  const cells = Array.from({ length: room.cols - 2 }, (_, c) => row * room.cols + c + 1)
  const exit = room.exit
  if (exit === undefined || Math.floor(exit / room.cols) !== row) return cells
  return exit % room.cols === 0 ? [exit, ...cells] : [...cells, exit]
}

/**
 * Rows for screen readers: those inside the outer ring, plus a row of its own for an exit in
 * the top or bottom edge.
 */
export function readerRows(room: Pick<Room, 'cols' | 'rows' | 'exit'>): number[][] {
  const rows = Array.from({ length: room.rows - 2 }, (_, r) => rowCells(room, r + 1))
  const exit = room.exit
  if (exit === undefined) return rows
  if (exit < room.cols) return [[exit], ...rows]
  if (exit >= (room.rows - 1) * room.cols) return [...rows, [exit]]
  return rows
}
