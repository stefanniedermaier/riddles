import type { Messages } from '@/i18n/types'

import type { en } from './i18n'

export const de: Messages<typeof en> = {
  name: 'Nonogram',
  tagline: 'Fülle das Raster anhand der Zahlenhinweise.',
  seo: {
    about: 'Nonogramme, auch Hanjie oder Malen nach Zahlen: Fülle das Gitter nach den Zahlenhinweisen. 5×5 bis 15×20, eindeutig und logisch lösbar.',
  },
  sizeLabel: '{width}×{height}',
  rules: {
    title: 'So wird gespielt',
    goal: 'Die Zahlen neben jeder Zeile und über jeder Spalte geben die Längen der gefüllten Blöcke in dieser Reihe an – in der richtigen Reihenfolge.',
    gaps: 'Zwischen zwei Blöcken liegt mindestens ein leeres Feld. Jedes Rätsel ist rein logisch lösbar.',
    controls:
      'Wähle Füllen oder Kreuz und tippe ein Feld an – oder ziehe entlang einer Zeile oder Spalte, um mehrere zu markieren. Erneutes Antippen löscht die Markierung.',
  },
  play: {
    fill: 'Füllen',
    cross: 'Kreuz',
    tool: 'Werkzeug',
    undo: 'Rückgängig',
    restart: 'Neustart',
    restartConfirm: 'Alle Markierungen löschen?',
    toMenu: 'Nonogram-Menü',
    mistakes: 'Fehler',
    progress: 'Fertig',
    board: 'Nonogram-Spielfeld, {width} Spalten mal {height} Zeilen',
    noHint: 'Hier lässt sich nichts mehr ableiten.',
    clueEmpty: 'leer',
    cell: 'Zeile {row}, Spalte {col}',
    cellFilled: 'gefüllt',
    cellCrossed: 'durchgekreuzt',
    cellEmpty: 'leer',
    cellWrong: 'falsch',
    cellClues: 'Zeilenhinweis {row}, Spaltenhinweis {col}',
  },
  hint: {
    wrongTitle: 'Prüfe deine Markierungen',
    wrong: 'Die hervorgehobenen Markierungen sind falsch.',
    fixWrong: 'Fehler entfernen',
    stepTitle: '{line}',
    step: 'Hinweis {clue}: Wie auch immer die Blöcke liegen – die hervorgehobenen Felder sind {what}.',
    fills: '{count} gefüllt',
    crosses: '{count} leer',
    and: '{a} und {b}',
  },
  unit: {
    row: 'Zeile {n}',
    col: 'Spalte {n}',
  },
  result: {
    solvedText: 'Alle Hinweise sind erfüllt.',
    mistakes: 'Fehler',
  },
  settings: {
    instantMistakes: 'Fehler sofort anzeigen',
    instantMistakesDesc: 'Falsche Markierungen werden sofort rot und gezählt. Sonst zeigt sie nur „Kontrollieren“.',
    highlightLines: 'Zeile und Spalte hervorheben',
    highlightLinesDesc: 'Tönt Zeile und Spalte des berührten Feldes ein.',
  },
  tutorial: {
    clues: 'Die Zahlen neben jeder Zeile und über jeder Spalte geben die Längen der gefüllten Blöcke in dieser Linie an, in ihrer Reihenfolge. Zwischen zwei Blöcken liegt mindestens ein leeres Feld.',
    fullRow: 'In der ersten Zeile steht 5: Alle fünf Felder sind gefüllt. Fülle sie – tippe sie einzeln an oder ziehe über die Zeile.',
    fullRowNudge: 'Fülle die Felder der markierten Zeile.',
    overlap: 'In der zweiten Zeile steht 4 – ein Viererblock in fünf Feldern. Ob er im ersten oder im zweiten Feld beginnt: Die drei markierten Felder in der Mitte sind immer gefüllt. Fülle sie.',
    overlapNudge: 'Sicher sind bisher nur die drei markierten Felder – fülle nur diese.',
    cross: 'Über der ersten Spalte steht 1, und ihr oberstes Feld ist schon gefüllt. Der Rest bleibt also leer: Wähle unter dem Spielfeld „Kreuz“ und setze ein Kreuz in die markierten Felder.',
    crossNudge: 'Wähle unter dem Spielfeld „Kreuz“ und setze dann ein Kreuz in die markierten Felder.',
    finish: 'Jetzt vervollständige das Bild. Wähle wieder „Füllen“ und folge den Zahlen; ist eine Linie fertig, wird ihre Zahl blass.',
    finishNudge: 'Das passt nicht zu den Zahlen – schau dir Zeile und Spalte dieses Feldes noch einmal an.',
    tools: 'Im echten Spiel zeigt „Kontrollieren“ falsche Markierungen (oder du lässt sie in den Einstellungen sofort anzeigen), „Hinweis“ erklärt den nächsten Schritt und „Rückgängig“ nimmt einen Zug zurück.',
  },
}
