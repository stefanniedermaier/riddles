import type { Messages } from '@/i18n/types'

import type { en } from './i18n'

/** German texts of the Cave Flyer game (namespace `caveflyer`). */
export const de: Messages<typeof en> = {
  name: 'Cave Flyer',
  tagline: 'Halten zum Steigen, loslassen zum Sinken – flieg ein Glühwürmchen durch die Grotte.',
  seo: {
    about: 'Höhlenflug mit einer Taste: Lenke ein Glühwürmchen durch eine endlose Grotte, weiche Wurzeln, Felsen und Netzen aus, sammle Leuchttropfen.',
  },
  variants: {
    endless: 'Endlos',
  },
  variantDetails: {
    endless: 'Flieg so weit du kannst',
  },
  speeds: {
    calm: 'Ruhig',
    normal: 'Normal',
    fast: 'Schnell',
  },
  lobby: {
    howToTitle: 'So wird gespielt',
    howTo:
      'Halte den Finger auf das Feld (oder die Maustaste, Leertaste oder ↑), dann steigt das Glühwürmchen; lass los, dann sinkt es. Berühre weder die Wände noch Wurzeln, Felsen oder Spinnennetze.',
    howToScore:
      'Jeder Meter ist ein Punkt, jeder Leuchttropfen zehn weitere. Je weiter du fliegst, desto enger und schneller wird die Grotte. Das ruhige Tempo ist langsamer und breiter.',
    speed: 'Tempo',
    continue: 'Weiterfliegen · {score} Punkte · {speed}',
    best: 'Bestwert {score} · {speed}',
    bestPlain: 'Bestwert {score}',
  },
  play: {
    field: 'Cave-Flyer-Spielfeld',
    best: 'Bestwert',
    drops: 'Tropfen',
    metres: '{n} m',
    start: 'Halten zum Steigen, loslassen zum Sinken – berühren zum Losfliegen',
    resume: 'Pause – berühren zum Weiterfliegen',
    hint: 'Feld, Leertaste oder ↑ halten zum Steigen · P pausiert',
  },
  pause: {
    title: 'Pause',
    newGame: 'Neuer Flug',
    quit: 'Zurück zum Menü',
    confirmNew: 'Diesen Flug beenden und einen neuen starten? Die Punkte werden gewertet.',
  },
  result: {
    gameOver: 'Abgestürzt',
    distance: 'Strecke',
    drops: 'Leuchttropfen',
    speed: 'Tempo',
    playAgain: 'Nochmal fliegen',
    menu: 'Cave-Flyer-Menü',
  },
  settings: {
    speed: 'Tempo neuer Flüge',
  },
}
