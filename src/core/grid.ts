/** Cells of a square `size`×`size` grid, numbered row by row. */

export function rowOf(size: number, cell: number): number {
  return Math.floor(cell / size)
}

export function colOf(size: number, cell: number): number {
  return cell % size
}

/** The up to 4 orthogonally adjacent cells (up, down, left, right – generators rely on it). */
export function neighbors4(size: number, cell: number): number[] {
  const r = rowOf(size, cell)
  const c = colOf(size, cell)
  const result: number[] = []
  if (r > 0) result.push(cell - size)
  if (r < size - 1) result.push(cell + size)
  if (c > 0) result.push(cell - 1)
  if (c < size - 1) result.push(cell + 1)
  return result
}

/** The up to 8 surrounding cells. */
export function neighbors8(size: number, cell: number): number[] {
  const r = rowOf(size, cell)
  const c = colOf(size, cell)
  const result: number[] = []
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue
      const rr = r + dr
      const cc = c + dc
      if (rr >= 0 && rr < size && cc >= 0 && cc < size) result.push(rr * size + cc)
    }
  }
  return result
}

/** The modifier state of a key press (a `KeyboardEvent` fits). */
export interface KeyPress {
  key: string
  ctrlKey?: boolean
  metaKey?: boolean
  altKey?: boolean
}

/**
 * Keyboard cursor of a `width`×`height` board (cells numbered row by row): the cell an arrow
 * key moves `cell` to, clamped at the edges (no wrapping). `null` for any other key and for
 * arrow keys with Ctrl, ⌘ or Alt (left to the browser and the app's shortcuts).
 */
export function gridCursorTarget(press: KeyPress, cell: number, width: number, height: number = width): number | null {
  if (press.ctrlKey || press.metaKey || press.altKey) return null
  const row = Math.floor(cell / width)
  const col = cell % width
  switch (press.key) {
    case 'ArrowUp':
      return Math.max(0, row - 1) * width + col
    case 'ArrowDown':
      return Math.min(height - 1, row + 1) * width + col
    case 'ArrowLeft':
      return row * width + Math.max(0, col - 1)
    case 'ArrowRight':
      return row * width + Math.min(width - 1, col + 1)
    default:
      return null
  }
}

/**
 * The CSS grid area around `cells` of a board `width` cells wide (1-based lines, end
 * exclusive): where a tutorial mark covering those cells is placed. `null` for no cells.
 */
export function gridAreaOf(cells: readonly number[], width: number): { gridRow: string; gridColumn: string } | null {
  if (cells.length === 0) return null
  const rows = cells.map((cell) => Math.floor(cell / width))
  const cols = cells.map((cell) => cell % width)
  return {
    gridRow: `${Math.min(...rows) + 1} / ${Math.max(...rows) + 2}`,
    gridColumn: `${Math.min(...cols) + 1} / ${Math.max(...cols) + 2}`,
  }
}
