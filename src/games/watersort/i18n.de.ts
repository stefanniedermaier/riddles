import type { Messages } from '@/i18n/types'

import type { en } from './i18n'

export const de: Messages<typeof en> = {
  name: 'Water Sort',
  tagline: 'Gieße das Wasser von Glas zu Glas, bis jedes Glas nur eine Farbe enthält.',
  seo: {
    about: 'Wasser-Sortier-Rätsel: Gieße farbiges Wasser um, bis jedes Röhrchen nur eine Farbe enthält. 4 bis 12 Farben, immer lösbar, unbegrenzt zurück.',
  },
  sizeLabel: '{colors} Farben',
  rules: {
    title: 'So wird gespielt',
    goal: 'Sortiere das Wasser: Am Ende ist jedes Glas mit einer Farbe gefüllt oder leer.',
    pour: 'Tippe ein Glas an, um es aufzunehmen, und dann ein anderes Glas, um umzugießen.',
    allowed: 'Wasser darf nur auf dieselbe Farbe oder in ein leeres Glas gegossen werden – so viel hineinpasst.',
    undo: 'Festgefahren? Nimm beliebig viele Züge zurück.',
  },
  play: {
    moves: 'Züge',
    sorted: 'Sortiert',
    undo: 'Rückgängig',
    restart: 'Neu starten',
    restartConfirm: 'Dieses Level noch einmal von vorn beginnen?',
    toMenu: 'Water-Sort-Menü',
    tubes: 'Gläser',
    tube: '{n}: Glas',
    empty: 'leer',
    selected: 'aufgenommen',
    layers: 'von unten nach oben: {list}',
    notAllowed: 'In dieses Glas passt das Wasser nicht.',
    hint: 'Hinweis',
    hintMove: 'Gieße Glas {from} in Glas {to}.',
    deadEnd: 'Von hier gibt es keinen Ausweg – nimm ein paar Züge zurück.',
  },
  colors: {
    c0: 'rot',
    c1: 'blau',
    c2: 'grün',
    c3: 'gelb',
    c4: 'orange',
    c5: 'lila',
    c6: 'türkis',
    c7: 'rosa',
    c8: 'schwarz',
    c9: 'braun',
    c10: 'grau',
    c11: 'hellgrün',
  },
  result: {
    solvedText: 'Jede Farbe hat ihr eigenes Glas.',
  },
  settings: {
    showSymbols: 'Symbole zeigen',
    showSymbolsDesc: 'Ein Buchstabe auf jeder Schicht hilft, wenn Farben schwer zu unterscheiden sind.',
  },
  tutorial: {
    goal: 'Sortiere das Wasser: Am Ende enthält jedes Glas nur eine Farbe – oder gar nichts.',
    sameColor: 'Tippe Glas 1 an, um es aufzunehmen, und dann Glas 4. Blau kommt auf Blau – beide blauen Schichten fließen zusammen hinüber.',
    intoEmpty: 'In ein leeres Glas passt jede Farbe. Gieße das Grün aus Glas 1 in das leere Glas 5.',
    marked: 'Gieße aus dem ersten markierten Glas in das andere markierte.',
    onlySame: 'Wasser kommt nur auf dieselbe Farbe oder in ein leeres Glas – und nur so viel, wie hineinpasst. Rot darf also nie auf Grün.',
    finish: 'Jetzt sortierst du den Rest selbst. Falsch gegossen? „Rückgängig“ nimmt es zurück. Festgefahren? „Hinweis“ markiert einen guten Zug.',
    notAllowed: 'Dieses Glas nimmt das Wasser nicht – nur dieselbe Farbe oder ein leeres Glas.',
    deadEnd: 'Von hier gibt es keinen Ausweg – nimm ein paar Züge zurück.',
    done: 'Sortiert! Echte Spiele haben 4 bis 12 Farben und zwei leere Gläser – „Rückgängig“ und „Hinweis“ sind immer dabei.',
  },
}
