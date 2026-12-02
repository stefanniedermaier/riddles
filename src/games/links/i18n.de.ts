import type { Messages } from '@/i18n/types'

import type { en } from './i18n'

export const de: Messages<typeof en> = {
  name: 'Links',
  tagline: 'Verbinde gleiche Punkte und fülle jedes Feld.',
  seo: {
    about: 'Numberlink-Rätsel: Verbinde gleichfarbige Punkte – Linien kreuzen sich nie und jedes Feld wird gefüllt. 5×5 bis 11×11 mit Hinweisen.',
  },
  sizeLabel: '{size}×{size}',
  rules: {
    title: 'So wird gespielt',
    goal: 'Verbinde jedes Paar gleichfarbiger Punkte mit einer Linie.',
    fill: 'Linien dürfen sich nicht kreuzen oder verzweigen – und jedes Feld muss gefüllt sein.',
    controls:
      'Ziehe von einem Punkt aus, um zu zeichnen – oder tippe einen Punkt und dann die Felder an, durch die die Linie führt; ein erneuter Tipp auf das letzte Feld beendet sie. Zurückziehen kürzt eine Linie; durch eine andere Linie zu zeichnen schneidet sie ab.',
  },
  play: {
    connected: 'Verbunden',
    filled: 'Gefüllt',
    moves: 'Züge',
    undo: 'Rückgängig',
    restart: 'Neustart',
    restartConfirm: 'Alle Linien entfernen?',
    toMenu: 'Links-Menü',
    hintShown: 'Die Linie {color} ist jetzt eingezeichnet.',
    noHint: 'Alle Linien sind bereits richtig.',
    board: 'Links-Spielfeld, {size} mal {size}',
    cell: 'Zeile {row}, Spalte {col}',
    dot: 'Punkt {color}',
    line: 'Linie {color}',
  },
  result: {
    solvedText: 'Alle Punkte sind verbunden und das Feld ist voll.',
    perfectText: 'Perfekt – jede Farbe in einem Zug gezeichnet!',
    moves: 'Züge',
    perfect: 'perfekt',
  },
  settings: {
    showLabels: 'Buchstaben auf Punkten',
    showLabelsDesc:
      'Zeigt einen Buchstaben auf jedem Punkt, damit sich Farben auch ohne Farbsehen unterscheiden lassen.',
  },
  tutorial: {
    goal: 'Verbinde jedes Paar gleichfarbiger Punkte mit einer Linie. Gelöst ist das Rätsel, wenn alle Paare verbunden sind und jedes Feld gefüllt ist.',
    short: 'Zeichne die erste Verbindung: Ziehe von einem roten Punkt über die markierten Felder zum anderen. Du kannst auch den Punkt und dann die Felder nacheinander antippen.',
    corner: 'Linien dürfen um die Ecke gehen. Zeichne die blaue Verbindung über die markierten Felder, um die Ecke herum.',
    followMarks: 'Zeichne die Farbe dieses Schritts über die markierten Felder.',
    noCross: 'Linien kreuzen und verzweigen sich nie. Zeichnest du durch eine Linie, wird sie abgeschnitten; ziehst du eine Linie zurück, wird sie kürzer.',
    fill: 'Jetzt verbinde die beiden grünen Punkte – die Linie muss durch jedes Feld führen, das noch leer ist. Plane den Weg vorher; du kannst bei beiden Punkten anfangen.',
    tools: 'Kommst du in einem echten Spiel nicht weiter? „Hinweis“ zeichnet eine Linie richtig ein, „Rückgängig“ nimmt deinen letzten Strich zurück.',
  },
}
