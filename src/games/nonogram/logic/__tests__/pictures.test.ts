import { describe, expect, it } from 'vitest'

import { handleGenerateRequest, pictureIndexOf, picturePuzzle } from '../generator'
import { PICTURES, pictureById, pictureCells } from '../pictures'
import { solveByLines } from '../solver'
import { cluesFor } from '../lines'
import { isNonogramPuzzle, PICTURE_COUNT, SIZES } from '../types'

describe('pictures', () => {
  it('are 100 drawings of 10 × 10 cells with distinct ids', () => {
    expect(PICTURES).toHaveLength(PICTURE_COUNT)
    expect(new Set(PICTURES.map((p) => p.id)).size).toBe(PICTURE_COUNT)
    for (const picture of PICTURES) {
      expect(picture.id).toMatch(/^[a-z]+$/)
      expect(picture.rows).toHaveLength(SIZES.pictures.height)
      for (const row of picture.rows) expect(row).toMatch(/^[#.]{10}$/)
      expect(pictureById(picture.id)).toBe(picture)
    }
  })

  it('each have exactly one solution, found by line logic alone', () => {
    const { width, height } = SIZES.pictures
    const ambiguous = PICTURES.filter((picture) => {
      const cells = pictureCells(picture)
      const result = solveByLines({ width, height, ...cluesFor(cells, width, height) })
      return !result.solved || result.cells.some((value, cell) => value !== cells[cell])
    })
    expect(ambiguous.map((p) => p.id)).toEqual([])
  })

  it('are all different and none is nearly empty or nearly full', () => {
    const drawings = new Set(PICTURES.map((p) => p.rows.join('')))
    expect(drawings.size).toBe(PICTURE_COUNT)
    const filled = (picture: (typeof PICTURES)[number]) => pictureCells(picture).filter((v) => v === 1).length
    expect(PICTURES.filter((p) => filled(p) < 20 || filled(p) > 80).map((p) => p.id)).toEqual([])
  })

  it('have a name in English and German, each a different one', () => {
    for (const lang of ['en', 'de'] as const) {
      const names = PICTURES.map((p) => p.name[lang])
      expect(names.every((name) => name.trim().length > 0)).toBe(true)
      expect(new Set(names).size).toBe(PICTURE_COUNT)
    }
  })

  it('become puzzles: the seed counts round the pictures', () => {
    expect(pictureIndexOf(7)).toBe(7)
    expect(pictureIndexOf(PICTURE_COUNT + 7)).toBe(7)
    for (let seed = 0; seed < PICTURE_COUNT; seed++) {
      const puzzle = handleGenerateRequest({ difficulty: 'pictures', seed })
      expect(puzzle).toEqual(picturePuzzle(seed))
      expect(isNonogramPuzzle(puzzle)).toBe(true)
      expect(puzzle.picture).toBe(PICTURES[seed]!.id)
      expect(puzzle.solution).toEqual(pictureCells(PICTURES[seed]!))
      expect(puzzle.passes).toBeGreaterThan(0)
    }
  })

  it('a puzzle names its picture only in the picture mode', () => {
    const puzzle = picturePuzzle(3)
    expect(isNonogramPuzzle({ ...puzzle, picture: undefined })).toBe(false)
    expect(isNonogramPuzzle({ ...puzzle, picture: 'Not an id' })).toBe(false)
    expect(isNonogramPuzzle({ ...puzzle, difficulty: 'medium' })).toBe(false)
  })
})
