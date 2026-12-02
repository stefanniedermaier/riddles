import type { Messages } from '@/i18n/types'

import type { en } from './i18n'

export const de: Messages<typeof en> = {
  name: 'Merge',
  tagline: 'Schiebe die Kacheln und verschmelze gleiche Zahlen.',
  seo: {
    about: 'Schiebe-Zahlenrätsel: Verschmelze gleiche Kacheln bis 256, 2048 oder 4096 auf 3×3, 4×4 oder 5×5 – und spiel weiter für den Highscore.',
  },
  variants: {
    small: 'Klein · 3×3',
    classic: 'Klassisch · 4×4',
    large: 'Groß · 5×5',
  },
  lobby: {
    howTo:
      'Wische, nutze die Richtungstasten oder die Pfeiltasten, um alle Kacheln zu verschieben. Treffen zwei gleiche Kacheln aufeinander, verschmelzen sie zu ihrer Summe. Nach jedem Zug erscheint eine neue Kachel. Erreiche die Zielkachel – und spiele weiter, bis kein Zug mehr möglich ist.',
    target: 'Ziel: {target}',
    continue: 'Fortsetzen · {score} Punkte',
    best: 'Rekord {score}',
    highest: 'Beste Kachel {value}',
  },
  play: {
    board: 'Merge-Spielfeld',
    swipeHint: 'Wischen, Richtungstasten oder Pfeiltasten verwenden',
    cell: 'Zeile {row}, Spalte {col}: {value}',
    empty: 'leer',
    row: 'Zeile {n}: {cells}.',
    summary: '{rows} {score} Punkte.',
    noMove: 'In diese Richtung kann keine Kachel rutschen.',
    best: 'Rekord',
    target: 'Ziel',
  },
  pause: {
    confirmNew: 'Neues Spiel starten? Die aktuellen Punkte werden gewertet.',
  },
  target: {
    title: '{target} geschafft!',
    text: 'Spiel weiter für mehr Punkte oder beginne neu.',
    keepPlaying: 'Weiterspielen',
    newGame: 'Neues Spiel',
  },
  result: {
    gameOver: 'Keine Züge mehr',
    highestTile: 'Beste Kachel',
    moves: 'Züge',
    newRecordTile: 'Neue beste Kachel!',
    menu: 'Merge-Menü',
  },
  tutorial: {
    slide: 'Jeder Zug schiebt alle Kacheln auf einmal, so weit es geht. Wische über das Spielfeld, nimm die Richtungsknöpfe oder die Pfeiltasten.',
    slideRight: 'Wische nach rechts: Beide markierten Kacheln rutschen an den rechten Rand.',
    right: 'Wische diesmal nach rechts.',
    newTile: 'Nach jedem Zug erscheint eine neue Kachel auf einem freien Feld – eine 2, manchmal eine 4. Hier ist sie, oben rechts.',
    merge: 'Treffen zwei gleiche Kacheln aufeinander, verschmelzen sie zu einer mit ihrer Summe. Wische so, dass sich die beiden markierten 2er treffen – nach oben oder unten.',
    meet: 'So treffen sich die markierten Kacheln nicht. Wische entlang der Linie, auf der beide liegen.',
    again: 'Jedes Verschmelzen bringt seine Summe als Punkte. Verschmelze jetzt die beiden 4er zu einer 8.',
    practice: 'Übe ein wenig: Verschmelze weiter, bis eine 16 auf dem Feld liegt. Tipp: Halte deine größte Kachel in einer Ecke.',
    stuckWay: 'In diese Richtung kann nichts rutschen – versuche eine andere.',
    stuck: 'Das Feld war voll – kein Zug mehr möglich. Hier machst du einfach ab deiner letzten größeren Kachel weiter.',
    goal: 'Im echten Spiel willst du die Zielkachel erreichen: 256, 2048 oder 4096, je nach Feldgröße – und darfst danach weiterspielen. Das Spiel endet, wenn das Feld voll ist und keine zwei gleichen Kacheln nebeneinander liegen.',
  },
}
