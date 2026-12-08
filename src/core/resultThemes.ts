/**
 * The look of a game's result – the win / game over dialog and the shared result image –
 * so both feel like part of the game and not like a generic app dialog.
 *
 * Every game has a **motif tile**: a small SVG (a Sudoku grid, stars, paths, scales,
 * honeycomb rings, fireflies, card suits …), repeated as a pattern. The dialog uses it as a
 * CSS background, the share image as a canvas pattern – one source for both.
 *
 * Two styles:
 *
 * - `banner` (the puzzles): the app's own surface (light or dark) with a banner in the game's
 *   colour on top, like the game's lobby banner;
 * - `scene` (games with a world of their own): the whole dialog takes the game's scene –
 *   Bubbles' neon console, Cave Flyer's inked grotto, Shapes' garden, the card games' felt.
 *
 * Plus the colours of the medal (win) and of the confetti.
 */
import type { GameId } from '@/games/types'

interface SceneColors {
  /** Background of the dialog panel and of the share image (top → bottom). */
  bgTop: string
  bgBottom: string
  /** The banner area on top (top → bottom). */
  bandTop: string
  bandBottom: string
  /** Text, secondary text, lines and the accent (highlights, buttons). */
  text: string
  muted: string
  line: string
  accent: string
  /** Text on the accent (primary buttons). */
  onAccent: string
  /** Edge of the panel (and its glow, if any). */
  edge: string
  glow?: string
}

export interface MedalColors {
  light: string
  mid: string
  deep: string
  /** Outer ring. */
  ring: string
  /** Icon colour on the medal. */
  icon: string
}

interface Tile {
  svg: string
  width: number
  height: number
}

export interface ResultTheme {
  style: 'banner' | 'scene'
  /** The motif tile: SVG markup and its size in CSS pixels. */
  tile: Tile
  /** A silhouette along the bottom of the banner and the share image (stretched to the width). */
  horizon?: string
  scene?: SceneColors
  medal: MedalColors
  confetti: readonly string[]
}

const svg = (width: number, height: number, body: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body}</svg>`

/**
 * A horizon: stretched to whatever width and height it is drawn at – or, for things that
 * must not be distorted (the card fan), kept in shape in the bottom left corner.
 */
const horizonSvg = (body: string, aspect = 'none'): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="120" viewBox="0 0 400 120" preserveAspectRatio="${aspect}">${body}</svg>`

const tile = (width: number, height: number, body: string): Tile => ({ svg: svg(width, height, body), width, height })

/** A `url(…)` for CSS from SVG markup. */
export const svgUrl = (markup: string): string => `url("data:image/svg+xml,${encodeURIComponent(markup)}")`

/** White ink on the game colour (banner games). */
const INK = 'fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round"'

const GOLD: MedalColors = { light: '#fff6b0', mid: '#ffc21a', deep: '#e08a00', ring: '#e3a000', icon: '#ffffff' }

const STAR = 'M0 -9L2.6 -3.2L9 -2.8L4.1 1.4L5.6 7.6L0 4.3L-5.6 7.6L-4.1 1.4L-9 -2.8L-2.6 -3.2Z'
const SPADE = 'M0 -8C3 -4 8 -1 8 3C8 6 5 7.5 2 6L3 9H-3L-2 6C-5 7.5 -8 6 -8 3C-8 -1 -3 -4 0 -8Z'
const HEART = 'M0 8C-4 4 -8 1 -8 -3C-8 -6 -5 -8 -3 -8C-1.5 -8 -0.5 -7 0 -5.5C0.5 -7 1.5 -8 3 -8C5 -8 8 -6 8 -3C8 1 4 4 0 8Z'
const DIAMOND = 'M0 -9L6.5 0L0 9L-6.5 0Z'
const CLUB =
  'M0 -8.5A3.6 3.6 0 0 1 3.4 -3.6A3.6 3.6 0 1 1 1.3 3.2L2.6 8.5H-2.6L-1.3 3.2A3.6 3.6 0 1 1 -3.4 -3.6A3.6 3.6 0 0 1 0 -8.5Z'

const THEMES: Record<GameId, ResultTheme> = {
  sudoku: {
    style: 'banner',
    tile: tile(54, 54, `<g ${INK}><path d="M18 0V54M36 0V54M0 18H54M0 36H54" stroke-opacity=".2" stroke-width="1.5"/><path d="M0 0H54V54" stroke-opacity=".38" stroke-width="3"/></g><text x="9" y="14" font-family="sans-serif" font-size="11" font-weight="700" fill="#fff" fill-opacity=".35" text-anchor="middle">5</text><text x="45" y="50" font-family="sans-serif" font-size="11" font-weight="700" fill="#fff" fill-opacity=".35" text-anchor="middle">9</text>`),
    medal: GOLD,
    confetti: ['#3a72d6', '#6a9cf0', '#a8c6ff', '#ffd61f', '#ffffff'],
  },
  crowns: {
    style: 'banner',
    tile: tile(48, 48, `<g fill="#fff"><path d="${STAR}" transform="translate(12 12) scale(.8)" fill-opacity=".3"/><path d="${STAR}" transform="translate(36 36) scale(.55)" fill-opacity=".2"/></g><path d="M24 0V48M0 24H48" ${INK} stroke-opacity=".12" stroke-width="2"/>`),
    medal: GOLD,
    confetti: ['#d39612', '#ffd61f', '#fff2b3', '#f2263f', '#3584ff', '#2fbd4f'],
  },
  links: {
    style: 'banner',
    tile: tile(56, 56, `<path d="M10 10H30V30H46" ${INK} stroke-opacity=".28" stroke-width="5"/><g fill="#fff" fill-opacity=".38"><circle cx="10" cy="10" r="6"/><circle cx="46" cy="30" r="6"/></g><path d="M12 46H28" ${INK} stroke-opacity=".18" stroke-width="5"/><g fill="#fff" fill-opacity=".26"><circle cx="12" cy="46" r="5"/><circle cx="28" cy="46" r="5"/></g>`),
    medal: GOLD,
    confetti: ['#e6194b', '#3cb44b', '#ffe119', '#4363d8', '#f58231', '#911eb4', '#42d4f4'],
  },
  nonogram: {
    style: 'banner',
    tile: tile(48, 48, `<g fill="#fff" fill-opacity=".26"><rect x="2" y="2" width="10" height="10"/><rect x="14" y="2" width="10" height="10"/><rect x="26" y="14" width="10" height="10"/><rect x="2" y="26" width="10" height="10"/><rect x="38" y="26" width="10" height="10"/><rect x="14" y="38" width="10" height="10"/><rect x="26" y="38" width="10" height="10"/></g><path d="M0 0H48V48" ${INK} stroke-opacity=".2" stroke-width="1.5"/><path d="M33 7L37 11M37 7L33 11" ${INK} stroke-opacity=".3" stroke-width="1.6"/>`),
    medal: GOLD,
    confetti: ['#c2410c', '#fb8c4f', '#1d1b26', '#ffffff', '#ffd61f'],
  },
  arrows: {
    style: 'banner',
    tile: tile(52, 52, `<g ${INK} stroke-width="3.5"><path d="M8 14H24M18 8L24 14L18 20" stroke-opacity=".32"/><path d="M38 28V44M32 38L38 44L44 38" stroke-opacity=".22"/><path d="M28 6L22 12" stroke-opacity=".14"/></g>`),
    medal: GOLD,
    confetti: ['#b4235a', '#f472b6', '#ffd6e8', '#ffd61f', '#ffffff'],
  },
  shapes: {
    style: 'scene',
    tile: tile(64, 64, `<g fill="#fff" fill-opacity=".85"><path d="M10 18Q6 18 6.5 14Q7 11 10.5 11.5Q12 7 17 8Q21 6 23 10Q27 9.5 27.5 13.5Q28 18 24 18Z"/></g><g transform="translate(46 44)"><circle r="3" fill="#ffd23f"/><g fill="#ff6fa0"><circle cx="0" cy="-5" r="3"/><circle cx="5" cy="0" r="3"/><circle cx="0" cy="5" r="3"/><circle cx="-5" cy="0" r="3"/></g><circle r="2.4" fill="#ffd23f"/></g>`),
    horizon: horizonSvg(`<path d="M0 60Q60 20 130 46Q200 72 270 34Q340 0 400 38V120H0Z" fill="#8fd16a"/><path d="M0 84Q80 50 170 76Q260 102 330 68Q370 50 400 62V120H0Z" fill="#5fb84a"/><g fill="#fff" stroke="#d9c9a8" stroke-width="1.5">${Array.from({ length: 21 }, (_, i) => `<path d="M${i * 20 + 4} 120V96L${i * 20 + 9} 90L${i * 20 + 14} 96V120Z"/>`).join('')}<rect x="0" y="100" width="400" height="5"/></g>`),
    scene: {
      bgTop: '#fffdf6',
      bgBottom: '#f3f8ea',
      bandTop: '#7fcfff',
      bandBottom: '#c8efff',
      text: '#2b2a22',
      muted: '#6b6a5a',
      line: '#e3e7d4',
      accent: '#bd2f66',
      onAccent: '#ffffff',
      edge: '#9fd47f',
    },
    medal: GOLD,
    confetti: ['#ff6fa0', '#ffd23f', '#ffffff', '#ff8a3d', '#c58cff', '#7ed957'],
  },
  merge: {
    style: 'banner',
    tile: tile(56, 56, `<g fill="#fff"><rect x="4" y="4" width="22" height="22" rx="4" fill-opacity=".26"/><rect x="30" y="30" width="22" height="22" rx="4" fill-opacity=".18"/></g><g font-family="sans-serif" font-weight="800" text-anchor="middle" fill="#fff" fill-opacity=".55"><text x="15" y="20" font-size="12">2</text><text x="41" y="46" font-size="11">4</text></g>`),
    medal: GOLD,
    confetti: ['#0e7490', '#38bdf8', '#fbbf24', '#f97316', '#ef4444', '#ffffff'],
  },
  blocks: {
    style: 'banner',
    tile: tile(60, 60, `<g fill="#fff" fill-opacity=".24" stroke="#fff" stroke-opacity=".4" stroke-width="1.5"><rect x="4" y="4" width="12" height="12"/><rect x="16" y="4" width="12" height="12"/><rect x="16" y="16" width="12" height="12"/><rect x="36" y="32" width="12" height="12"/><rect x="36" y="44" width="12" height="12"/><rect x="48" y="44" width="12" height="12"/></g>`),
    medal: GOLD,
    confetti: ['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#a855f7'],
  },
  snake: {
    style: 'banner',
    tile: tile(32, 16, `<g ${INK} stroke-opacity=".3" stroke-width="2"><path d="M0 16A8 8 0 0 1 16 16A8 8 0 0 1 32 16"/><path d="M-8 8A8 8 0 0 1 8 8A8 8 0 0 1 24 8A8 8 0 0 1 40 8" stroke-opacity=".16"/></g>`),
    medal: GOLD,
    confetti: ['#a21caf', '#e48af0', '#d83a2f', '#3f8f2f', '#ffd61f', '#ffffff'],
  },
  bubbles: {
    style: 'scene',
    tile: tile(48, 83, `<g fill="none" stroke="#4ff3ff" stroke-opacity=".3" stroke-width="1.6"><circle cx="0" cy="0" r="18"/><circle cx="48" cy="0" r="18"/><circle cx="24" cy="41.5" r="18"/><circle cx="0" cy="83" r="18"/><circle cx="48" cy="83" r="18"/></g><g fill="#ff4fd8" fill-opacity=".55"><circle cx="24" cy="41.5" r="2.5"/></g>`),
    horizon: horizonSvg(`<path d="M0 120V96H400V120Z" fill="#0b1236"/><g stroke="#4ff3ff" stroke-width="2"><path d="M0 96H400" stroke-opacity=".9"/><path d="M0 104H400M0 112H400" stroke-opacity=".25"/></g><g stroke="#ff4fd8" stroke-opacity=".5" stroke-width="1.5">${Array.from({ length: 11 }, (_, i) => `<path d="M${200 + (i - 5) * 22} 96L${200 + (i - 5) * 70} 120"/>`).join('')}</g>`),
    scene: {
      bgTop: '#101840',
      bgBottom: '#070b22',
      bandTop: '#1b1650',
      bandBottom: '#0b1236',
      text: '#e9fbff',
      muted: '#7ff6ff',
      line: 'rgba(79, 243, 255, 0.28)',
      accent: '#4ff3ff',
      onAccent: '#07102c',
      edge: '#4ff3ff',
      glow: 'rgba(79, 243, 255, 0.45)',
    },
    medal: { light: '#e9fbff', mid: '#4ff3ff', deep: '#1176c8', ring: '#ff4fd8', icon: '#07102c' },
    confetti: ['#4ff3ff', '#ff4fd8', '#ffe066', '#7cff6b', '#b18cff', '#ffffff'],
  },
  caveflyer: {
    style: 'scene',
    tile: tile(70, 70, `<g fill="#e6f46a"><circle cx="12" cy="18" r="6" fill-opacity=".12"/><circle cx="12" cy="18" r="2" fill-opacity=".9"/><circle cx="50" cy="48" r="5" fill-opacity=".1"/><circle cx="50" cy="48" r="1.6" fill-opacity=".75"/></g><circle cx="40" cy="12" r="1.3" fill="#8ff3ff" fill-opacity=".7"/><circle cx="20" cy="56" r="1.1" fill="#c8e6ff" fill-opacity=".5"/>`),
    horizon: horizonSvg(`<path d="M0 120V80C40 70 70 92 110 84C150 76 180 94 230 86C280 78 320 96 360 84C380 79 392 82 400 82V120Z" fill="#050b13"/><path d="M0 80C40 70 70 92 110 84C150 76 180 94 230 86C280 78 320 96 360 84C380 79 392 82 400 82" fill="none" stroke="#aae1ff" stroke-width="2"/><g stroke="#5f9fc4" stroke-width="1.5" stroke-linecap="round" fill="none">${[30, 36, 140, 146, 290, 296, 380].map((x) => `<path d="M${x} 86Q${x + 1} 80 ${x + 3} 76"/>`).join('')}</g><g><path d="M200 86V80" stroke="#0c1c2c" stroke-width="2"/><path d="M196 81A4 2.6 0 0 1 204 81Z" fill="#9af7ff"/><path d="M320 92V86" stroke="#0c1c2c" stroke-width="2"/><path d="M316 87A4 2.6 0 0 1 324 87Z" fill="#ffb8e6"/></g>`),
    scene: {
      bgTop: '#16304a',
      bgBottom: '#0b1826',
      bandTop: '#1b3a58',
      bandBottom: '#0e2034',
      text: '#eef7ff',
      muted: '#8fc4e6',
      line: 'rgba(170, 225, 255, 0.22)',
      accent: '#e6f46a',
      onAccent: '#14200a',
      edge: 'rgba(170, 225, 255, 0.55)',
      glow: 'rgba(230, 244, 106, 0.25)',
    },
    medal: { light: '#fbffdc', mid: '#e6f46a', deep: '#8aa61c', ring: '#aae1ff', icon: '#1d2740' },
    confetti: ['#e6f46a', '#8ff3ff', '#fbffdc', '#c4aaff', '#ffb8e6'],
  },
  mines: {
    style: 'banner',
    tile: tile(48, 48, `<g fill="#fff"><rect width="24" height="24" fill-opacity=".14"/><rect x="24" y="24" width="24" height="24" fill-opacity=".14"/></g><g transform="translate(36 6)"><path d="M0 0V14" stroke="#fff" stroke-opacity=".55" stroke-width="1.8"/><path d="M0 0L8 3.5L0 7Z" fill="#ff5a5a" fill-opacity=".85"/></g><text x="12" y="41" font-family="sans-serif" font-size="12" font-weight="800" fill="#fff" fill-opacity=".45" text-anchor="middle">2</text>`),
    medal: GOLD,
    confetti: ['#3f7a1f', '#8fd162', '#f2263f', '#ffffff', '#ffd61f'],
  },
  pipes: {
    style: 'banner',
    tile: tile(60, 60, `<g ${INK} stroke-width="8" stroke-opacity=".34"><path d="M0 18H24Q30 18 30 24V60"/><path d="M60 42H44"/></g><g fill="#fff" fill-opacity=".5"><rect x="18" y="12" width="6" height="12"/><rect x="24" y="34" width="12" height="6"/></g>`),
    medal: GOLD,
    confetti: ['#0f6fb0', '#5cb8f5', '#bfe6ff', '#ffffff', '#9aa6bb'],
  },
  tiltmaze: {
    style: 'banner',
    tile: tile(56, 56, `<g stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-opacity=".32" fill="none"><path d="M6 14h20M26 14v16M40 6v14M14 30v18M30 42h18"/></g><circle cx="44" cy="30" r="4" fill="#fff" fill-opacity=".38"/><circle cx="20" cy="22" r="3" fill="#fff" fill-opacity=".5"/>`),
    medal: GOLD,
    confetti: ['#ffcf3f', '#9a5b13', '#e3a857', '#dfe5ea', '#8a96a3', '#2f9e44'],
  },
  crates: {
    style: 'banner',
    tile: tile(60, 60, `<g fill="#fff" fill-opacity=".3"><rect x="8" y="10" width="16" height="16" rx="2"/><rect x="36" y="36" width="14" height="14" rx="2"/></g><g stroke="#fff" stroke-opacity=".35" stroke-width="2"><path d="M8 15h16M8 21h16M36 40.5h14M36 45.5h14"/></g><circle cx="44" cy="16" r="3" fill="#fff" fill-opacity=".5"/>`),
    medal: GOLD,
    confetti: ['#ffd34d', '#c98a4b', '#7a4a1f', '#b9bec6', '#55606e', '#ffb43a'],
  },
  watersort: {
    style: 'banner',
    tile: tile(64, 64, `<g fill="none" stroke="#fff" stroke-width="1.6"><circle cx="14" cy="16" r="7" stroke-opacity=".38"/><circle cx="44" cy="40" r="10" stroke-opacity=".26"/><circle cx="26" cy="52" r="4" stroke-opacity=".32"/></g><g fill="#fff" fill-opacity=".45"><circle cx="11.5" cy="13.5" r="1.6"/><circle cx="40" cy="36" r="2"/></g>`),
    medal: GOLD,
    confetti: ['#7c3aed', '#f43f5e', '#22c55e', '#3b82f6', '#f59e0b', '#06b6d4'],
  },
  codebreaker: {
    style: 'banner',
    tile: tile(52, 52, `<g fill="#fff"><circle cx="12" cy="12" r="7" fill-opacity=".3"/><circle cx="34" cy="12" r="7" fill-opacity=".16"/><circle cx="12" cy="34" r="7" fill-opacity=".16"/></g><g fill="#fff" fill-opacity=".45"><circle cx="34" cy="31" r="2.5"/><circle cx="41" cy="31" r="2.5"/><circle cx="34" cy="38" r="2.5" fill-opacity=".5"/></g>`),
    medal: GOLD,
    confetti: ['#e11d48', '#f59e0b', '#16a34a', '#2563eb', '#9333ea', '#f8fafc'],
  },
  solitaire: feltTheme(),
  spider: feltTheme(),
  freecell: feltTheme(),
  tripeaks: feltTheme(),
}

/** The card games share one felt table. */
function feltTheme(): ResultTheme {
  return {
    style: 'scene',
    tile: tile(56, 56, `<g fill="#fff" fill-opacity=".1"><path d="${SPADE}" transform="translate(14 14) scale(.9)"/><path d="${CLUB}" transform="translate(42 42) scale(.9)"/></g><g fill="#ff8a7a" fill-opacity=".16"><path d="${HEART}" transform="translate(42 14) scale(.8)"/><path d="${DIAMOND}" transform="translate(14 42) scale(.85)"/></g>`),
    horizon: horizonSvg(`<g stroke="#5a3a10" stroke-width="1.2">${[
      [22, 70, -14],
      [44, 64, -4],
      [66, 64, 6],
      [88, 70, 16],
    ]
      .map(([x, y, r]) => `<g transform="rotate(${r} ${x} ${y})"><rect x="${x! - 13}" y="${y}" width="26" height="40" rx="3" fill="#fffdf6"/></g>`)
      .join('')}</g>${[
      [22, 70, -14, HEART, '#c0392b'],
      [44, 64, -4, SPADE, '#1d1b26'],
      [66, 64, 6, DIAMOND, '#c0392b'],
      [88, 70, 16, CLUB, '#1d1b26'],
    ]
      .map(([x, y, r, d, c]) => `<g transform="rotate(${r} ${x} ${y})"><path d="${d}" transform="translate(${x} ${(y as number) + 20}) scale(.8)" fill="${c}"/></g>`)
      .join('')}`, 'xMinYMax meet'),
    scene: {
      bgTop: '#1b6a3f',
      bgBottom: '#124d2c',
      bandTop: '#1c6e41',
      bandBottom: '#11502d',
      text: '#fdf8ec',
      muted: '#cfe6d6',
      line: 'rgba(255, 255, 255, 0.2)',
      accent: '#ffd98a',
      onAccent: '#3a2400',
      edge: '#c9a24a',
    },
    medal: GOLD,
    confetti: ['#c0392b', '#1d1b26', '#f2c14e', '#ffffff', '#e8e2cf'],
  }
}

export const resultTheme = (game: GameId): ResultTheme => THEMES[game]
