import type { Messages } from '@/i18n/types'

import type { en } from './i18n'

export const de: Messages<typeof en> = {
  name: 'Arrows',
  tagline: 'Tippe die Pfeile in der richtigen Reihenfolge an und räume das Feld.',
  seo: {
    about: 'Pfeil-Rätsel: Tippe die Pfeile in der richtigen Reihenfolge – jeder gleitet nur hinaus, wenn sein Weg frei ist. 6×6 bis 12×12, mit Hinweisen.',
  },
  sizeLabel: '{size}×{size}',
  rules: {
    title: 'So wird gespielt',
    goal: 'Räume das Feld: Tippe einen Pfeil an, und er gleitet in seine Richtung hinaus.',
    blocked: 'Ein Pfeil kommt nur hinaus, wenn bis zum Rand nichts im Weg ist.',
    lives:
      'Ein blockierter Pfeil kostet eines deiner drei Herzen. Finde die richtige Reihenfolge – es gibt immer eine.',
  },
  lobby: {
    savedInfo: '{difficulty} · {size} · noch {left} Pfeile · {time}',
  },
  play: {
    lives: 'Herzen',
    livesValue: 'Noch {lives} von {max} Herzen',
    left: 'Pfeile übrig',
    restart: 'Neu starten',
    restartConfirm: 'Dieses Rätsel noch einmal von vorn beginnen?',
    toMenu: 'Arrows-Menü',
    board: 'Arrows-Feld, {size} mal {size}',
    cell: 'Zeile {row}, Spalte {col}',
    arrowLabel: 'Pfeil nach {direction}',
    hintShown: 'Dieser Pfeil kann jetzt hinaus.',
    blocked: 'Blockiert! Ein Herz verloren.',
  },
  directions: {
    up: 'oben',
    right: 'rechts',
    down: 'unten',
    left: 'links',
  },
  result: {
    solvedText: 'Alle Pfeile haben den Weg hinaus gefunden.',
    failedTitle: 'Keine Herzen mehr',
    failedText: 'Die Pfeile stecken fest. Versuch es noch einmal – es gibt immer einen Weg.',
    livesLeft: 'Herzen übrig',
    arrowsLeft: 'Pfeile übrig',
    tryAgain: 'Nochmal versuchen',
    newPuzzle: 'Neues Rätsel',
  },
  settings: {
    showBlockedPath: 'Zeigen, was einen Pfeil blockiert',
    showBlockedPathDesc: 'Nach einem Anstoßen leuchtet der Weg bis zum blockierenden Pfeil kurz auf.',
    colorByDirection: 'Farbe je Richtung',
    colorByDirectionDesc: 'Jede Richtung bekommt eine eigene Farbe. Macht das Rätsel leichter.',
  },
  tutorial: {
    slide: 'Jeder Pfeil gleitet in seine Richtung aus dem Spielfeld – aber nur, wenn bis zum Rand nichts im Weg ist.',
    tapFree: 'Tippe den markierten Pfeil an: Vor ihm ist alles frei, also gleitet er hinaus.',
    tapHighlighted: 'Tippe den markierten Pfeil an.',
    tapBlocked: 'Vor diesem Pfeil liegt ein anderer. Tippe ihn trotzdem an und sieh, was passiert.',
    heart: 'Er ist an den Pfeil in seinem Weg gestoßen – das kostet ein Herz. Sind alle drei Herzen weg, ist der Versuch vorbei.',
    clearWay: 'Zuerst muss der Pfeil in seinem Weg hinaus. Tippe ihn an – sein Weg ist jetzt frei.',
    nowFree: 'Jetzt ist der Weg frei: Tippe den Pfeil an, der blockiert war.',
    rest: 'Räume den Rest des Spielfelds ab. Suche Pfeile, deren Weg zum Rand frei ist.',
    stillBlocked: 'Der ist noch blockiert. Schau entlang seiner Richtung.',
    hint: 'Kommst du in einem echten Spiel nicht weiter? Der Hinweis-Knopf zeigt einen Pfeil, der jetzt hinaus kann.',
  },
}
