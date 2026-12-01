/**
 * Text contrast of the design tokens (WCAG 1.4.3, ≥ 4.5:1) in both themes: game colours with
 * their text colour, the in-game accent (base.css: 88 % game colour + black in light, the game
 * colour in dark) and the success colour.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

// Vitest runs from the project root (vitest.config.ts).
const css = readFileSync(join(process.cwd(), 'src/styles/tokens.css'), 'utf8')

type Rgb = [number, number, number]

const darkStart = css.indexOf(":root[data-theme='dark']")
const parse = (part: string) =>
  Object.fromEntries([...part.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})\b/gi)].map((m) => [m[1]!, m[2]!]))
const light = parse(css.slice(0, darkStart))
const dark = { ...light, ...parse(css.slice(darkStart)) }

const rgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb
const channel = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
const luminance = ([r, g, b]: Rgb) => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
const ratio = (a: Rgb, b: Rgb) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (hi + 0.05) / (lo + 0.05)
}
const mix = (a: Rgb, b: Rgb, share: number): Rgb => a.map((v, i) => Math.round(v * share + b[i]! * (1 - share))) as Rgb

const games = Object.keys(light).filter((key) => key.startsWith('game-'))
const WHITE: Rgb = [255, 255, 255]
const BLACK: Rgb = [0, 0, 0]

function failures(pairs: [string, Rgb, Rgb][]): string[] {
  return pairs.filter(([, a, b]) => ratio(a, b) < 4.5).map(([label, a, b]) => `${label}: ${ratio(a, b).toFixed(2)}`)
}

describe('token contrast', () => {
  it('keeps text on and in game colours readable in the light theme', () => {
    const t = (key: string) => rgb(light[key]!)
    const pairs = games.flatMap((game): [string, Rgb, Rgb][] => {
      const colour = t(game)
      const accent = mix(colour, BLACK, 0.88)
      return [
        [`--on-game on --${game}`, WHITE, colour],
        [`--${game} on --color-bg`, colour, t('color-bg')],
        [`--${game} on --color-surface-2`, colour, t('color-surface-2')],
        [`on-accent on ${game} accent`, t('color-on-accent'), accent],
        [`${game} accent on --color-bg`, accent, t('color-bg')],
      ]
    })
    expect(light['on-game']).toBe('#ffffff')
    expect(failures(pairs)).toEqual([])
  })

  it('keeps text on and in game colours readable in the dark theme', () => {
    const t = (key: string) => rgb(dark[key]!)
    const pairs = games.flatMap((game): [string, Rgb, Rgb][] => [
      [`--on-game (bg) on --${game}`, t('color-bg'), t(game)],
      [`on-accent on --${game}`, t('color-on-accent'), t(game)],
      [`--${game} on --color-surface-2`, t(game), t('color-surface-2')],
    ])
    expect(failures(pairs)).toEqual([])
  })

  it('keeps the success colour readable on its backgrounds', () => {
    for (const theme of [light, dark]) {
      const t = (key: string) => rgb(theme[key]!)
      const pairs = ['color-bg', 'color-surface', 'color-surface-2', 'color-success-soft'].map(
        (bg): [string, Rgb, Rgb] => [`success on ${bg}`, t('color-success'), t(bg)],
      )
      expect(failures(pairs)).toEqual([])
    }
  })
})
