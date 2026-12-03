import type { Messages } from '@/i18n/types'

import type { en } from './i18n'

export const de: Messages<typeof en> = {
  name: 'Tilt Maze',
  tagline: 'Kippe dein Handy und rolle die Kugel durch das Labyrinth ins Ziel.',
  seo: {
    about: 'Kippe dein Handy und rolle eine Stahlkugel durchs Holzlabyrinth, um die Löcher herum ins Ziel – oder per Touch. Vier Größen, neue Labyrinthe, Tageslabyrinth.',
  },
  sizeLabel: '{cols} × {rows}',
  withHoles: '{size} · mit Löchern',
  rules: {
    title: 'So wird gespielt',
    goal: 'Rolle die Kugel vom Start ins Ziel – das Loch mit dem leuchtenden Ring – so schnell du kannst.',
    tilt: 'Halte dein Handy aufrecht und kippe es: Die Kugel rollt bergab. Die Haltung beim Start gilt als waagerecht.',
    holes: 'Ab Mittel gibt es Löcher. Fällt die Kugel hinein, kommt sie an der letzten Fahne wieder heraus, die sie passiert hat – bei Experte gibt es keine Fahnen, dann geht es zurück zum Start. Die Uhr läuft weiter. Bei Schwer und Experte liegen manche Löcher direkt neben dem Weg, ohne Wand dazwischen – nimm die Kurven mit Gefühl.',
    controls: 'Ohne Kippen: Ziehe auf dem Spielfeld – die Kugel rollt in die Richtung, in die du ziehst – oder nutze die Pfeiltasten. Die Steuerung lässt sich in den Einstellungen wählen.',
  },
  play: {
    board: 'Labyrinth',
    time: 'Zeit',
    falls: 'Stürze',
    best: 'Bestzeit',
    friend: 'Zu schlagen',
    startTilt: 'Halte dein Handy aufrecht und bequem und tippe – dann kippen zum Rollen',
    startTouch: 'Ziehe auf dem Spielfeld, um die Kugel zu rollen',
    startKeys: 'Ziehe auf dem Spielfeld oder nutze die Pfeiltasten',
    resume: 'Pause – tippe, um weiterzurollen',
    resumeTilt: 'Pause – halte dein Handy bequem und tippe, um weiterzurollen',
    hintTilt: 'Kippen zum Rollen · ⏸ für Pause',
    hintTouch: 'Auf dem Spielfeld ziehen oder Pfeiltasten · P für Pause',
    noSensor: 'Kein Neigungssensor – ziehe stattdessen auf dem Spielfeld.',
    denied: 'Der Zugriff auf die Bewegung wurde nicht erlaubt – ziehe stattdessen auf dem Spielfeld. Erlauben kannst du ihn in den Website-Einstellungen des Browsers.',
    recalibrate: 'Hier ist waagerecht',
    recalibrated: 'Diese Haltung gilt jetzt als waagerecht.',
    checkpoint: 'Fahne {n} erreicht',
    fell: 'In ein Loch gefallen',
    toMenu: 'Tilt-Maze-Menü',
  },
  pause: {
    title: 'Pause',
    restart: 'Dieses Labyrinth neu starten',
    newGame: 'Neues Labyrinth',
    confirmNew: 'Dieses Labyrinth verlassen und ein neues beginnen?',
  },
  result: {
    title: 'Im Ziel!',
    falls: 'Stürze',
    newMaze: 'Neues Labyrinth',
  },
  settings: {
    control: 'Steuerung',
    controls: {
      auto: 'Automatisch',
      tilt: 'Kippen',
      touch: 'Touch & Tasten',
    },
    controlDesc: 'Automatisch wird gekippt, wenn das Gerät einen Bewegungssensor hat; sonst ziehst du auf dem Spielfeld.',
    sensitivity: 'Empfindlichkeit beim Kippen',
    sensitivities: {
      low: 'Gering',
      normal: 'Normal',
      high: 'Hoch',
    },
    vibration: 'Vibration',
    vibrationDesc: 'Ein kurzes Brummen, wenn die Kugel gegen eine Wand stößt, in ein Loch fällt oder ins Ziel rollt (nicht auf jedem Gerät).',
  },
  tutorial: {
    tilt: 'Kippe dein Handy, und die Kugel rollt bergab. Ohne Kippen ziehst du auf dem Spielfeld – die Kugel rollt in die Richtung, in die du ziehst – oder du hältst die Pfeiltasten.',
    flag: 'Roll die Kugel zur Fahne: nach rechts, nach unten, dann nach links. Es geht los mit deinem ersten Tippen oder Tastendruck.',
    holes: 'Vorsicht – wo der Weg nach unten abbiegt, wartet geradeaus ein Loch. Fällt die Kugel hinein, kommt sie an der zuletzt erreichten Fahne wieder heraus (jetzt grün). Im echten Spiel läuft die Uhr dabei weiter.',
    goal: 'Jetzt roll weiter ins Ziel – den goldenen Becher mit dem Stern. Nimm die Kurve mit Gefühl.',
    fell: 'Ins Loch gefallen – zurück an der Fahne. Versuch es noch einmal, etwas langsamer.',
    sizes: 'Leichte Labyrinthe haben keine Löcher. Ab Mittel gibt es Löcher, bei Mittel und Schwer auch Fahnen; bei Schwer und Experte liegen manche Löcher direkt neben dem Weg. Deine Zeit zählt – die Steuerung wählst du in den Einstellungen.',
  },
}
