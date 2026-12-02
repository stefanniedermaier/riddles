import type { Messages } from '@/i18n/types'

import type { en } from './i18n'

export const de: Messages<typeof en> = {
  name: 'Blocks',
  tagline: 'Lege Blöcke und räume volle Reihen und Spalten ab.',
  seo: {
    about: 'Block-Puzzle: Lege je drei Teile auf ein 8×8-Feld und räume volle Reihen und Spalten ab. Kombos und ein leeres Feld bringen Bonuspunkte.',
  },
  variants: {
    classic: 'Klassisch',
  },
  lobby: {
    howTo:
      'Ziehe eines der drei Teile aufs Feld – oder tippe ein Teil und dann ein Feld an. Jede volle Reihe und Spalte verschwindet. Teile lassen sich nicht drehen.',
    howToScore:
      'Mehrere Linien auf einmal und Abräumen mit mehreren Teilen hintereinander (Combo) bringen Bonuspunkte. Das Spiel endet, wenn kein Teil mehr passt.',
    newGameDetail: '8×8-Feld, jeweils drei Teile',
    continue: 'Fortsetzen',
    continueDetail: '{score} Punkte',
    best: 'Rekord: {score}',
  },
  play: {
    best: 'Rekord',
    tray: 'Teile',
    piece: 'Teil {n}, {cells} {cells|Block|Blöcke}',
    piecePlaced: 'Teil {n}, bereits gelegt',
    board: 'Blocks-Spielfeld, 8 mal 8. Pfeiltasten bewegen, Enter legt das gewählte Teil.',
    combo: 'Combo ×{n}',
    lines: '{n} Linien!',
    boardCleared: 'Feld leer geräumt! +{bonus}',
    noSpace: 'Kein Teil passt mehr – Spielende.',
    keyboardHint: 'Tasten: 1–3 wählen ein Teil, Pfeile bewegen, Enter legt.',
  },
  pause: {
    confirmNew: 'Dieses Spiel beenden und ein neues starten?',
  },
  result: {
    gameOver: 'Kein Platz mehr',
    lines: 'Linien abgeräumt',
    moves: 'Teile gelegt',
    menu: 'Menü',
  },
  tutorial: {
    tray: 'Unter dem Spielfeld warten drei Teile. Ziehe eines aufs Feld – oder tippe es an und dann ein Feld. Teile lassen sich nicht drehen.',
    place: 'Ziehe das markierte Quadrat aufs Feld, wohin es passt. Der Schatten zeigt, wo es landet.',
    takeSquare: 'Nimm das markierte Teil – das Quadrat.',
    row: 'Die unterste Reihe ist fast voll. Ziehe den liegenden Balken in die markierte Lücke: Eine volle Reihe verschwindet.',
    fillRow: 'So wird die unterste Reihe nicht voll. Ziehe den liegenden Balken in die markierte Lücke.',
    rowsCols: 'Spalten zählen genauso: Auch eine volle Spalte verschwindet. Füllt ein Teil eine Reihe und eine Spalte, räumt es beide auf einmal ab.',
    column: 'Jetzt die linke Spalte: Ziehe den stehenden Balken in die markierte Lücke unten.',
    fillColumn: 'So wird die linke Spalte nicht voll. Ziehe den stehenden Balken in die markierte Lücke.',
    practice: 'Neue Teile kommen, sobald alle drei liegen. Übe: Lege diese drei, wohin du magst – schaffst du noch eine Linie?',
    stuck: 'Kein Teil passte mehr. Hier probierst du dieses Teil einfach noch einmal woanders.',
    gameOver: 'Mehrere Linien auf einmal und Linien hintereinander (Combo) bringen Bonuspunkte. Das Spiel endet, wenn keines der Teile mehr irgendwo passt – halte also Platz frei.',
  },
}
