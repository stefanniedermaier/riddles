import type { Messages } from '@/i18n/types'

import type { en } from './i18n'

export const de: Messages<typeof en> = {
  name: 'Solitaire',
  tagline: 'Die klassische Patience: Lege alle Karten auf vier Zielstapel.',
  seo: {
    about: 'Klondike-Solitär (Patience): 1 oder 3 Karten ziehen, begrenzte oder freie Durchgänge, Zeit oder Punkte – mit lösbaren Spielen und Hinweisen.',
  },
  variants: {
    draw1: '1 ziehen',
    'draw1-1pass': '1 ziehen · ein Durchgang',
    draw3: '3 ziehen',
    'draw3-3pass': '3 ziehen · drei Durchgänge',
  },
  rules: {
    goal: 'Lege alle Karten auf die vier Zielstapel, je Farbe vom Ass bis zum König.',
    tableau: 'In den Spalten wird abwärts mit wechselnden Farben gelegt (Rot auf Schwarz). Auf ein leeres Feld darf nur ein König.',
    stock: 'Tippe auf den Stapel, um eine oder drei Karten aufzudecken; nur die oberste ist spielbar.',
    passes:
      'Bei „ein Durchgang“ oder „drei Durchgänge“ darf die Ablage nur so oft umgedreht werden. 1 ziehen mit einem Durchgang ist selten zu gewinnen – diese Spiele werden nicht geprüft.',
  },
  tutorial: {
    goal: 'Das Ziel: alle Karten auf die vier Ablagestapel oben – je Farbe einer, vom Ass bis zum König. Hier liegen Ass bis Neun schon dort.',
    build: 'In den Spalten legst du absteigend und in wechselnden Farben an. Zieh die Herz 10 auf den Pik Buben – oder tippe sie einfach an.',
    followMarks: 'Lege die markierte Karte auf den markierten Stapel.',
    turnedUp: 'Die Karte darunter lag verdeckt – liegt sie oben, dreht sie sich von selbst um.',
    foundation: 'Die Pik 10 passt auf den Pik-Ablagestapel (dort liegt die 9). Tippe sie an.',
    draw: 'Nichts passt? Tippe auf den Stapel oben links: Er legt eine Karte offen daneben.',
    tapStock: 'Tippe auf den Stapel oben links.',
    waste: 'Die oberste aufgedeckte Karte ist spielbar: Die Karo Dame kommt auf den Kreuz König.',
    run: 'Eine Reihe in wechselnden Farben bewegt sich als Ganzes: Lege den Pik Buben mit der Herz 10 auf die Karo Dame.',
    king: 'In eine leere Spalte darf nur ein König. Leg den Karo König dorthin – die Karte darunter dreht sich um.',
    finish: 'Jetzt spiel selbst zu Ende: alles auf die Ablagestapel. Nimm Karten vom Stapel, wenn du mehr brauchst. Liegen alle Karten offen, räumt „Beenden“ den Rest ab.',
    tools: 'Im echten Spiel nimmt „Rückgängig“ Züge zurück, der Hinweis-Knopf zeigt einen guten Zug, und „Beenden“ räumt die letzten Karten ab, sobald alle offen liegen.',
  },
}
