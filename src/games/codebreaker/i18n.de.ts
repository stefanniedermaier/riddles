import type { Messages } from '@/i18n/types'

import type { en } from './i18n'

export const de: Messages<typeof en> = {
  name: 'Code Breaker',
  tagline: 'Knacke den versteckten Farbcode – jeder Versuch verrät ein bisschen mehr.',
  seo: {
    about: 'Codeknacker-Logikspiel: Knacke den geheimen Farbcode – die Stifte zeigen, wie nah du bist. 4 bis 6 Stellen, 6 bis 8 Farben mit Formen.',
  },
  sizeLabel: '{positions} Stecker · {colors} Farben',
  rules: {
    title: 'So wird gespielt',
    goal: 'Finde den versteckten Code aus farbigen Steckern mit den erlaubten Versuchen.',
    feedback:
      'Nach jedem Versuch bedeutet ein voller Punkt: richtige Farbe an der richtigen Stelle, ein Ring: richtige Farbe an der falschen Stelle.',
    order: 'Die Punkte verraten nicht, zu welchem Stecker sie gehören.',
    repeats: 'Bei Leicht kommt jede Farbe höchstens einmal vor, ab Mittel können sich Farben wiederholen.',
  },
  play: {
    guessesLeft: 'Versuche',
    possible: 'Möglich',
    guess: 'Raten',
    clear: 'Leeren',
    restart: 'Neuer Code',
    restartConfirm: 'Diesen Code aufgeben und einen neuen beginnen?',
    toMenu: 'Code-Breaker-Menü',
    colors: 'Farben',
    color: 'Farbe {n}',
    secret: 'Versteckter Code',
    hidden: 'verdeckt',
    row: 'Versuch {n}',
    slot: 'Stelle {n}',
    emptySlot: 'leer',
    feedback: '{exact} an der richtigen Stelle, {partial} an der falschen Stelle',
    contradicts: 'Dieser Versuch widerspricht früheren Hinweisen.',
    repeatsNotAllowed: 'Bei Leicht jede Farbe nur einmal.',
    hintFilled: 'Der Versuch passt jetzt zu allen bisherigen Hinweisen.',
  },
  colorNames: {
    c0: 'roter Kreis',
    c1: 'blaues Quadrat',
    c2: 'grünes Dreieck',
    c3: 'gelbe Raute',
    c4: 'oranger Stern',
    c5: 'lila Plus',
    c6: 'türkises Sechseck',
    c7: 'rosa Herz',
  },
  result: {
    solvedText: 'Du hast den Code geknackt.',
    guesses: 'Versuche',
    lostTitle: 'Keine Versuche mehr',
    lostText: 'Der Code steht jetzt oben.',
    newCode: 'Neuer Code',
  },
  settings: {
    checkGuesses: 'Versuche prüfen',
    checkGuessesDesc: 'Warnt vor dem Raten, wenn ein Versuch früheren Hinweisen widerspricht.',
    showPossible: 'Mögliche Codes zeigen',
    showPossibleDesc: 'Zeigt, wie viele Codes noch zu allen Hinweisen passen.',
  },
  tutorial: {
    secret: 'Hier oben versteckt sich ein Code aus vier farbigen Steckern. Bei Leicht kommt keine Farbe doppelt vor. Deine Aufgabe: Knack ihn.',
    firstGuess: 'Rate ein erstes Mal: Tippe unten vier Farben an (oder die Tasten 1–6) und dann auf „Raten“. Jeder Code ist recht.',
    dots: 'Dein Versuch hat {exact} {exact|vollen Punkt|volle Punkte} und {partial} {partial|Ring|Ringe} bekommen. Ein voller Punkt: richtige Farbe an der richtigen Stelle. Ein Ring: richtige Farbe an der falschen Stelle. Ein leerer Punkt: nichts. Die Punkte verraten nicht, zu welchem Stecker sie gehören.',
    possible: 'Dieser Zähler zeigt, wie viele Codes noch zu allen bisherigen Punkten passen. (Im echten Spiel kannst du ihn in den Einstellungen einschalten.)',
    useDots: 'Nutze jetzt die Punkte: Rate einen Code, der noch der gesuchte sein kann – einen, für den dein erster Versuch genau diese Punkte bekommen hätte. Keine Idee? „Hinweis“ setzt einen ein.',
    contradicts: 'Dieser Code kann es nicht sein: Er passt nicht zu den Punkten eines früheren Versuchs.',
    crack: 'Rate weiter Codes, die zu allen Punkten passen, bis vier volle Punkte erscheinen. „Hinweis“ setzt jederzeit einen passenden Code ein.',
    revealed: 'Hier ist der Code, oben aufgedeckt. Gib ihn ein und tippe auf „Raten“.',
    done: 'Geknackt! Im echten Spiel hast du zehn Versuche. Ab Mittel können sich Farben wiederholen.',
  },
}
