import type { Messages } from '@/i18n/types'

import type { en } from './i18n'

/** German texts of the Bubbles game. */
export const de: Messages<typeof en> = {
  name: 'Bubbles',
  tagline: 'Zielen, über die Wand spielen und drei einer Farbe platzen lassen.',
  seo: {
    about: 'Ein Bubble Shooter: Ziele, lass die Kugel von den Wänden abprallen und bring Gruppen ab drei zum Platzen – endlos, in Leveln mit Zielen oder gegen die Uhr.',
  },
  variants: {
    endless: 'Endlos',
    levels: 'Level',
    time: 'Gegen die Uhr',
  },
  variantDetails: {
    endless: 'Alle paar Schüsse eine neue Reihe – nach Fehlschüssen und mit der Zeit schneller',
    levels: 'Ein Ziel und begrenzte Schüsse',
    time: 'Die Decke sinkt nach Zeit',
  },
  speeds: {
    slow: 'Langsam',
    normal: 'Normal',
    fast: 'Schnell',
  },
  controls: {
    below: 'Nach unten ziehen',
    above: 'Oben zeigen',
  },
  controlsDetail: {
    below: 'Wie eine Schleuder: drücken, nach unten ziehen und loslassen – die Kugel fliegt in die Gegenrichtung.',
    above: 'Tippe oberhalb des Werfers dorthin, wo die Kugel hinfliegen soll, und lass los, um zu schießen.',
  },
  aimLines: {
    short: 'Kurz',
    target: 'Bis zum Ziel',
    full: 'Mit Landepunkt',
  },
  colors: {
    red: 'rote',
    orange: 'orange',
    yellow: 'gelbe',
    green: 'grüne',
    blue: 'blaue',
    purple: 'lila',
  },
  colorNames: {
    red: 'rot',
    orange: 'orange',
    yellow: 'gelb',
    green: 'grün',
    blue: 'blau',
    purple: 'lila',
  },
  goals: {
    clear: 'Räume das Feld ab',
    free: 'Hol die markierten Kugeln herunter',
    color: 'Hol {count} {color} Kugeln herunter',
    score: 'Erreiche {target} Punkte',
  },
  lobby: {
    howTo:
      'Die Kugel prallt von den Seitenwänden ab. Drei oder mehr sich berührende Kugeln einer Farbe platzen, und alles, was nicht mehr an der Decke hängt, fällt herunter – fallende Kugeln bringen die meisten Punkte.',
    howToAim: {
      below:
        'Drück auf das Feld und zieh nach unten, um zu zielen – wie bei einer Schleuder fliegt die Kugel in die Gegenrichtung. Lass los, um zu schießen; zieh wieder nach oben, um abzubrechen.',
      above:
        'Tippe oberhalb des Werfers dorthin, wo die Kugel hinfliegen soll, und verschieb den Finger zum Feinzielen. Lass los, um zu schießen; zieh bis zum Werfer nach unten, um abzubrechen.',
    },
    howToModes:
      'Tippe auf die nächste Kugel, um zu tauschen. Im Lager links kannst du eine Kugel für später zurücklegen – tippe es an, um sie wieder zu holen. In Endlos kommt alle paar Schüsse eine neue Reihe (ein Fehlschuss zählt doppelt, und je länger du durchhältst, desto schneller) und bei fast leerem Feld, gegen die Uhr sinkt die Decke von selbst. Lass die Kugeln nicht über die Linie unten kommen.',
    howToSpecials:
      'Treffer in Folge bringen eine Nova-Mine, ein großer Absturz eine Prisma-Kugel, die die Farbe annimmt, die sie am meisten berührt. Asteroiden platzen nie – hol sie herunter.',
    continueDetail: '{mode} · {score} Punkte',
    continue: 'Weiterspielen · {score} Punkte',
    level: 'Level {level}',
    continueLevel: 'Level {level} weiterspielen',
    best: 'Bestwert {score}',
    bestSpeed: 'Bestwert {score} · {speed}',
  },
  legend: {
    bomb: 'Nova-Mine: räumt alles um sich herum ab',
    rainbow: 'Prisma-Kugel: nimmt die Farbe an, die sie am meisten berührt',
    stone: 'Asteroid: platzt nie – hol ihn herunter',
    marked: 'Markiert: ein Level-Ziel',
  },
  play: {
    board: 'Bubbles-Spielfeld',
    best: 'Bestwert',
    shots: 'Schüsse',
    level: 'Level {level}',
    goal: 'Ziel',
    misses: 'Neue Reihe in',
    drop: 'Decke',
    seconds: '{n} s',
    current: 'Aktuelle Kugel: {bubble}',
    next: 'Nächste Kugel: {bubble} – tippen zum Tauschen',
    swap: 'Kugeln tauschen',
    holdLabel: 'LAGER',
    holdEmpty: 'Lager leer – tippen, um die aktuelle Kugel für später zurückzulegen',
    held: 'Gelagerte Kugel: {bubble} – tippen zum Tauschen',
    aim: 'Ziel: {angle}°',
    combo: 'Kombo ×{n}',
    hint: {
      below: 'Nach unten ziehen zum Zielen, loslassen zum Schießen',
      above: 'Oben hinzeigen zum Zielen, loslassen zum Schießen',
    },
    keys: 'Pfeiltasten zielen, Leertaste schießt, X tauscht, C lagert',
    resume: 'Pause – tippen zum Weiterspielen',
    start: 'Die Uhr startet mit dem ersten Schuss',
    summary: '{popped} geplatzt, {fallen} gefallen. Noch {left} Kugeln.',
    missed: 'Nichts geplatzt. Noch {left} Kugeln.',
    danger: 'Vorsicht – die Kugeln sind nah an der Linie.',
    special: {
      bomb: 'Nova-Mine',
      rainbow: 'Prisma-Kugel',
      stone: 'Asteroid',
    },
  },
  praise: {
    nice: 'Gut!',
    great: 'Stark!',
    stellar: 'Stellar!',
    supernova: 'Supernova!',
    cleared: 'Feld frei!',
  },
  pause: {
    restartLevel: 'Level neu starten',
    confirmNew: 'Dieses Spiel beenden und ein neues starten? Die Punkte werden gewertet.',
  },
  result: {
    gameOver: 'Spiel vorbei',
    levelComplete: 'Level geschafft!',
    levelFailed: 'Keine Schüsse mehr',
    levelFailedText: 'Versuch das Level noch einmal – jedes Level ist mit seinen Schüssen lösbar.',
    level: 'Level',
    shots: 'Schüsse',
    bonus: 'Bonus für übrige Schüsse',
    total: 'Gesamt',
    speed: 'Tempo',
    nextLevel: 'Nächstes Level',
    retry: 'Nochmal versuchen',
    menu: 'Bubbles-Menü',
  },
  settings: {
    controls: 'Zielen',
    aimLine: 'Ziellinie',
    symbols: 'Symbole auf den Kugeln',
    symbolsDetail: 'Eine Form pro Farbe, damit sich die Farben auch ohne Farbsehen unterscheiden lassen.',
    speed: 'Tempo gegen die Uhr',
  },
  tutorial: {
    aim: 'Du schießt die Kugel im Werfer ab. Ziele auf dem Feld – die Linie zeigt, wohin die Kugel fliegt – und lass los, um zu schießen. Wie du zielst (nach unten ziehen oder oben zeigen), stellst du in den Einstellungen ein.',
    pop: 'Drei oder mehr sich berührende Kugeln einer Farbe platzen. Schieß die rote Kugel zu den beiden markierten roten.',
    bank: 'Die gelben stecken in einer Lücke, die du direkt nicht erreichst. Ziele auf die linke Wand: Die Kugel prallt ab und fliegt in die Lücke. Die Ziellinie zeigt dir den Abpraller.',
    drop: 'Lass jetzt die markierten blauen platzen. Die Kugeln, die darunter hängen, verlieren ihren Halt und fallen herunter – fallende Kugeln bringen die meisten Punkte.',
    practice: 'Übe ein wenig: Lass noch drei Gruppen platzen, egal welche Farbe. Daneben schießen ist hier kein Problem. Tippe auf die nächste Kugel, um zu tauschen, oder auf das Lager links, um eine für später zurückzulegen.',
    ceiling: 'Schau: Oben ist gerade eine neue Reihe dazugekommen, und alles ist nach unten gerückt. In „Endlos“ passiert das alle paar Schüsse (ein Fehlschuss zählt doppelt), bei „Gegen die Uhr“ nach Zeit. Kommt eine Kugel über die markierte Linie unten, ist das Spiel vorbei.',
    modes: 'In „Level“ hast du ein Ziel und eine begrenzte Zahl an Schüssen. Treffer in Folge bringen eine Nova-Mine, ein großer Absturz eine Prisma-Kugel, die die Farbe annimmt, die sie am meisten berührt.',
    retry: 'Nicht ganz – das Feld ist wieder wie vorher. Versuch es noch einmal; die Ziellinie zeigt, wohin die Kugel fliegt.',
    line: 'Diese Kugel ist über die Linie gekommen – im echten Spiel wäre jetzt Schluss. Hier geht das Feld zurück zu deinem letzten Treffer.',
  },
}
