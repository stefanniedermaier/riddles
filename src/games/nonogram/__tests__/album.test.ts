import { beforeEach, describe, expect, it } from 'vitest'

import { markPictureSolved, solvedPictures } from '../album'

describe('picture album', () => {
  beforeEach(() => localStorage.clear())

  it('remembers the solved pictures once each', () => {
    expect(solvedPictures().size).toBe(0)
    expect(markPictureSolved('heart')).toBe(1)
    expect(markPictureSolved('star')).toBe(2)
    expect(markPictureSolved('heart')).toBe(2)
    expect([...solvedPictures()].sort()).toEqual(['heart', 'star'])
  })

  it('ignores a damaged entry', () => {
    localStorage.setItem('riddles:nonogram:pictures:v1', JSON.stringify([1, 2]))
    expect(solvedPictures().size).toBe(0)
  })
})
