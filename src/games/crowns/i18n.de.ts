import type { Messages } from '@/i18n/types'

import type { en } from './i18n'

export const de: Messages<typeof en> = {
  name: 'Stars',
  tagline: 'Ein Stern pro Zeile, Spalte und Region.',
  seo: {
    about: 'Logikrätsel nach Art von Star Battle: ein Stern pro Zeile, Spalte und Region, Sterne berühren sich nie. 6×6 bis 10×10, rein logisch lösbar.',
  },
  sizeLabel: '{size}×{size}',
  rules: {
    title: 'So wird gespielt',
    goal: 'Setze in jede Zeile, jede Spalte und jede farbige Region genau einen Stern.',
    touch: 'Sterne dürfen sich nicht berühren – auch nicht diagonal.',
    controls:
      'Tippe einmal auf ein Feld, um es mit ✕ zu markieren, zweimal für einen Stern und ein drittes Mal zum Leeren. Ziehe über mehrere Felder, um sie gemeinsam zu markieren.',
  },
  play: {
    clear: 'Leeren',
    clearConfirm: 'Alle Sterne und Markierungen entfernen?',
    crownsPlaced: '{placed} / {total} Sterne',
    solvedText: 'Alle Sterne sind gesetzt.',
    undo: 'Rückgängig',
    toMenu: 'Stars-Menü',
  },
  settings: {
    autoMark: 'Blockierte Felder zeigen',
    autoMarkDesc:
      'Ein Punkt kennzeichnet Felder, auf die wegen deiner gesetzten Sterne kein Stern mehr passt.',
    instantConflicts: 'Fehler sofort anzeigen',
    instantConflictsDesc: 'Falsche Sterne und Markierungen werden sofort rot und gezählt – statt des Knopfs „Prüfen“.',
  },
  unit: {
    row: 'Zeile {n}',
    col: 'Spalte {n}',
    region: 'der markierten Region',
    rows: 'den Zeilen {list}',
    cols: 'den Spalten {list}',
    and: 'und',
  },
  technique: {
    lastCell: 'Letztes freies Feld',
    confinement: 'Eingrenzung',
    forced: 'Blockade',
    groupConfinement: 'Gruppen-Eingrenzung',
    mistake: 'Fehler',
  },
  hint: {
    title: 'Hinweis',
    wrongCrown: 'Dieser Stern gehört nicht zur Lösung.',
    wrongMark: 'Dieses Feld ist markiert, braucht aber einen Stern.',
    fix: 'Entfernen',
    lastCell: 'In {unit} ist nur noch ein Feld frei – dort muss der Stern hin.',
    confinementRegion:
      'Alle freien Felder der markierten Region liegen in {line}. Ihr Stern steht also dort, die übrigen Felder in {line} können markiert werden.',
    confinementLine:
      'Alle freien Felder in {line} gehören zur markierten Region. Deren Stern steht also in {line} – ihre übrigen Felder können markiert werden.',
    forced:
      'Ein Stern auf dem markierten Feld würde alle freien Felder in {unit} blockieren. Dieses Feld kann also markiert werden.',
    groupRegions:
      'Die {count} markierten Regionen haben nur in {lines} freie Felder. Ihre Sterne füllen diese Linien, alle anderen Felder dort können markiert werden.',
    groupLines:
      'In {lines} gibt es nur freie Felder in den {count} markierten Regionen. Diese Regionen bekommen ihre Sterne von dort, ihre übrigen Felder können markiert werden.',
    solved: 'Das Rätsel ist bereits gelöst.',
    stuck: 'Gerade ist kein Hinweis verfügbar.',
  },
  tutorial: {
    rules: 'Setze in jede Zeile, jede Spalte und jede farbige Region genau einen Stern – fünf Sterne auf diesem 5×5-Spielfeld.',
    oneCell: 'Die hervorgehobene Region hat nur ein Feld, also gehört ihr Stern dorthin. Tippe zweimal darauf: einmal für ✕, zweimal für einen Stern.',
    tapTwice: 'Tippe auf das hervorgehobene Feld – zweimal für einen Stern.',
    lines: 'Dieser Stern ist der einzige seiner Zeile und seiner Spalte. Markiere die anderen Felder dort mit ✕ – tippe jedes einmal an oder zieh mit dem Finger darüber.',
    markHighlighted: 'Setze in die hervorgehobenen Felder ein ✕ – je ein Tipp.',
    touch: 'Sterne berühren sich nie – auch nicht diagonal. Markiere das Feld, das den Stern an der Ecke berührt.',
    lastCell: 'Jetzt hat die hervorgehobene Region nur noch ein freies Feld. Dort muss ihr Stern hin.',
    lastCellNudge: 'Tippe zweimal auf das freie Feld der hervorgehobenen Region, um den Stern zu setzen.',
    finish: 'Setze die letzten drei Sterne. Such nach einer Zeile, Spalte oder Region mit nur noch einem freien Feld.',
    wrongStar: 'Auf dieses Feld passt kein Stern. Such nach einer Zeile, Spalte oder Region mit nur noch einem freien Feld.',
    help: 'Im echten Spiel zeigt „Kontrollieren“ falsche Sterne und Markierungen (oder du lässt sie in den Einstellungen sofort anzeigen), und „Hinweis“ erklärt dir den nächsten logischen Schritt, wenn du nicht weiterkommst.',
  },
}
