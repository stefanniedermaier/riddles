import { describe, expect, it } from 'vitest'

import { settings } from '@/core/settings'

import { appUrl, challengeUrl, isApplePlatform, parseChallenge } from '../share'

const nav = (platform: string, userAgent: string) => ({ platform, userAgent })

describe('isApplePlatform', () => {
  it('detects iPhone, iPad (desktop mode) and Mac', () => {
    expect(isApplePlatform(nav('iPhone', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)'))).toBe(true)
    expect(isApplePlatform(nav('MacIntel', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)'))).toBe(true)
  })

  it('treats Android, Windows and Linux as non-Apple', () => {
    expect(isApplePlatform(nav('Linux armv8l', 'Mozilla/5.0 (Linux; Android 15; Pixel 9)'))).toBe(false)
    expect(isApplePlatform(nav('Win32', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'))).toBe(false)
    expect(isApplePlatform(nav('Linux x86_64', 'Mozilla/5.0 (X11; Linux x86_64)'))).toBe(false)
  })
})

describe('challenge links', () => {
  it('link into the lobby with variant, result and kind', () => {
    const url = challengeUrl({ game: 'sudoku', variant: 'mini-hard', result: '3:09', kind: 'time' })
    expect(url).toBe(`${appUrl()}sudoku/?challenge=mini-hard&result=3%3A09&kind=time`)
  })

  it("use the game's address and the sharer's language", () => {
    settings.value.locale = 'de'
    expect(challengeUrl({ game: 'crowns', variant: 'easy' })).toBe(`${appUrl()}de/stars/?challenge=easy`)
    settings.value.locale = 'en'
  })

  it('reads a valid challenge and rejects unknown variants and odd results', () => {
    const variants = ['easy', 'hard']
    expect(parseChallenge({ challenge: 'hard', result: '12,340', kind: 'score' }, variants)).toEqual({
      variant: 'hard',
      result: '12,340',
      kind: 'score',
    })
    expect(parseChallenge({ challenge: 'nope' }, variants)).toBeNull()
    expect(parseChallenge({}, variants)).toBeNull()
    // Anything but a short time or number is dropped (the variant still counts).
    expect(parseChallenge({ challenge: 'easy', result: 'visit evil.example', kind: 'x' }, variants)).toEqual({
      variant: 'easy',
      result: undefined,
      kind: undefined,
    })
  })

  it('carry the very same puzzle: seed, generator version, daily date and Cave Flyer extras (plan 19)', () => {
    const url = challengeUrl({
      game: 'caveflyer',
      variant: 'endless',
      result: '1,234',
      kind: 'score',
      seed: 0xffffffff,
      version: 3,
      daily: '2026-11-30',
      distance: 812.4,
      speed: 'fast',
    })
    expect(url).toBe(`${appUrl()}caveflyer/?challenge=endless&result=1%2C234&kind=score&seed=1z141z3&gv=3&daily=2026-11-30&d=812&speed=fast`)
    const query = Object.fromEntries(new URL(url).searchParams)
    expect(parseChallenge(query, ['endless', 'dark'])).toEqual({
      variant: 'endless',
      result: '1,234',
      kind: 'score',
      seed: 0xffffffff,
      version: 3,
      daily: '2026-11-30',
      distance: 812,
      speed: 'fast',
    })
  })

  it('leave the seed out without a version, and drop broken extras', () => {
    expect(challengeUrl({ game: 'links', variant: 'easy', seed: 42 })).toBe(`${appUrl()}links/?challenge=easy`)
    const parsed = parseChallenge({ challenge: 'easy', seed: '16', gv: '1', daily: '2026-02-30', d: '-5', speed: 'Very fast' }, ['easy'])
    expect(parsed).toEqual({ variant: 'easy', result: undefined, kind: undefined, seed: 42, version: 1 })
    expect(parseChallenge({ challenge: 'easy', seed: 'zzzzzzzz', gv: '1' }, ['easy'])?.seed).toBeUndefined()
  })
})
