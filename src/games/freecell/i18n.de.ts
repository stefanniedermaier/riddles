import type { Messages } from '@/i18n/types'

import type { en } from './i18n'

export const de: Messages<typeof en> = {
  name: 'FreeCell',
  tagline: 'Alle Karten offen, vier freie Zellen – Patience mit reiner Logik.',
  seo: {
    about: 'FreeCell-Patience: Alle Karten offen, 4, 3 oder 2 freie Zellen – reine Logik, und jedes Spiel ist lösbar.',
  },
  variants: {
    cells4: '4 freie Zellen',
    cells3: '3 freie Zellen',
    cells2: '2 freie Zellen',
  },
  rules: {
    goal: 'Lege alle Karten auf die vier Zielstapel, je Farbe vom Ass bis zum König.',
    tableau: 'In den Spalten wird abwärts mit wechselnden Farben gelegt. Auf ein leeres Feld darf jede Karte.',
    cells: 'Jede freie Zelle hält eine Karte zwischendurch fest.',
    groups: 'Eine Kartenfolge zieht als Ganzes, wenn genug freie Zellen und leere Spalten dafür da sind.',
  },
  play: {
    cells: 'Freie Zellen',
  },
  tutorial: {
    goal: 'Bei FreeCell liegen alle Karten offen. Das Ziel: alle Karten auf die vier Zielstapel oben rechts – je Farbe einer, vom Ass bis zum König. Ass bis Neun liegen schon dort. Oben links sind die vier freien Zellen.',
    cell: 'Der Pik König liegt auf der Herz 10. Park ihn in einer freien Zelle – zieh ihn hin oder tippe ihn einfach an. Jede freie Zelle hält eine Karte.',
    followMarks: 'Lege die markierte Karte auf den markierten Stapel.',
    foundation: 'Jetzt ist die Herz 10 frei: Sie passt auf den Herz-Zielstapel (dort liegt die 9). Tippe sie an.',
    build: 'In den Spalten legst du absteigend und in wechselnden Farben an: Leg den Pik Buben auf die Herz Dame.',
    capacity: 'Eine Reihe zieht als Ganzes – so viele Karten, wie du einzeln umlegen könntest: freie Zellen + 1, und jede leere Spalte verdoppelt das. Mit 3 freien Zellen sind das 4 Karten; die leere Spalte, in die du ziehst, zählt nicht mit.',
    group: 'Leg die Reihe Herz König, Kreuz Dame, Karo Bube in die leere Spalte – zieh den König oder tippe ihn an.',
    followRun: 'Leg die markierte Reihe in die leere Spalte.',
    finish: 'Jetzt liegt jede Spalte in Ordnung. Spiel selbst zu Ende oder tippe auf „Beenden“, dann wandert der Rest auf die Zielstapel.',
    tools: 'Im echten Spiel nimmt „Rückgängig“ Züge zurück, der Hinweis-Knopf zeigt einen guten Zug, und Karten, die nicht mehr gebraucht werden, wandern von selbst auf die Zielstapel (das kannst du in den Einstellungen abschalten).',
  },
}
