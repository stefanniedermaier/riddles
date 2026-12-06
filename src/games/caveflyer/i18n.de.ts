import type { Messages } from '@/i18n/types'

import type { en } from './i18n'

/** German texts of the Cave Flyer game (namespace `caveflyer`). */
export const de: Messages<typeof en> = {
  name: 'Cave Flyer',
  tagline: 'Halten zum Steigen, loslassen zum Sinken – flieg ein Glühwürmchen durch die Grotte.',
  seo: {
    about: 'Flug mit einer Taste: Lenke ein Glühwürmchen durch Grotte, Wasserfälle, Eishöhle, Lava und Wald, vorbei an Spinnen, Eiszapfen und Eulen – endlos oder dunkel.',
  },
  variants: {
    endless: 'Endlos',
    dark: 'Dunkelflug',
  },
  variantDetails: {
    endless: 'Flieg so weit du kannst',
    dark: 'Nur dein eigenes Licht zeigt den Weg',
  },
  biomes: {
    grotto: 'Glühwürmchengrotte',
    cavern: 'Große Halle',
    falls: 'Wasserfälle',
    ice: 'Eishöhle',
    lava: 'Glutkammer',
    forest: 'Nachtwald',
  },
  speeds: {
    calm: 'Ruhig',
    normal: 'Normal',
    fast: 'Schnell',
  },
  lobby: {
    howTo:
      'Halte den Finger auf das Feld (oder die Maustaste, Leertaste oder ↑), dann steigt das Glühwürmchen; lass los, dann sinkt es. Berühre weder die Wände noch Dornenranken, Felsen, Spinnennetze oder die Spinnen, die an ihren Fäden schwingen.',
    howToElements:
      'Spinnennetze hängen an ein bis drei Fäden: Das Netz selbst fängt dich, die dünnen Fäden nicht. Windströme kommen aus Löchern in Boden oder Decke und drücken dich nach oben oder unten – vom Loch weg. Flieg nicht über die hellen Luftschlieren, wo die Wand war: Dort reißt dich der Strom mit.',
    howToBiomes:
      'Unterwegs wechselt die Umgebung alle 40 Sekunden: Die Große Halle ist weit, mit Säulen zum Durchfliegen. An den Wasserfällen drücken dich Wasservorhänge nach unten – manche tragen Treibholz, das sich wackelnd löst und herabfällt; Quellen brodeln, bevor sie Wasser nach oben schießen, und auf den Flüssen unter dir rollen Wellen hin und her, die bis in deinen Weg reichen. In der Eishöhle fällt ein Eiszapfen, der vorne wackelt, bevor du ankommst – flieg drüber; einer, der still hängt, fällt hinter dir – flieg drunter. In der Glutkammer springen Lavablasen aus ihren glühenden Becken am Boden – ihr Rauch steigt etwa so hoch, wie sie springen –, und Hitze hebt dich an. Im Nachtwald ist der Himmel offen – dort stürzt du nicht ab, aber oben warten Äste und Eulen, die in Wellen fliegen, und unten schnappen Venusfliegenfallen nach oben, wenn du kommst.',
    howToDark:
      'Im Dunkelflug zeigt nur das Licht des Glühwürmchens die Grotte. Jeder Leuchttropfen lässt es kurz weiter leuchten – je heller der Hinterleib des Glühwürmchens strahlt, desto länger hält das Licht.',
    howToScore:
      'Jeder Meter ist ein Punkt, jeder Leuchttropfen zehn weitere. Je weiter du fliegst, desto enger und schneller wird die Grotte. Das ruhige Tempo ist langsamer und breiter.',
    continue: 'Weiterfliegen · {score} Punkte · {speed}',
    best: 'Bestwert {score} · {speed}',
    bestPlain: 'Bestwert {score}',
  },
  play: {
    field: 'Cave-Flyer-Spielfeld',
    best: 'Bestwert',
    drops: 'Tropfen',
    metres: '{n} m',
    start: 'Halten zum Steigen, loslassen zum Sinken – berühren zum Losfliegen',
    resume: 'Pause – berühren zum Weiterfliegen',
    hint: 'Feld, Leertaste oder ↑ halten zum Steigen · P pausiert',
    entered: 'Jetzt: {biome}',
    friend: 'Ziel',
    upright: 'Dreh dein Handy hochkant – Cave Flyer wird im Hochformat geflogen.',
  },
  pause: {
    newGame: 'Neuer Flug',
    confirmNew: 'Diesen Flug beenden und einen neuen starten? Die Punkte werden gewertet.',
  },
  result: {
    gameOver: 'Abgestürzt',
    distance: 'Strecke',
    drops: 'Leuchttropfen',
    speed: 'Tempo',
    playAgain: 'Nochmal fliegen',
    menu: 'Cave-Flyer-Menü',
    reached: 'Zuletzt: {biome} · {n} von 6 gesehen',
  },
  settings: {
    speed: 'Tempo neuer Flüge',
  },
  tutorial: {
    hold: 'Dein Glühwürmchen fliegt von allein weiter. Halte gedrückt zum Steigen – den Finger auf der Höhle, die Maustaste, Leertaste oder ↑ – und lass los zum Sinken.',
    practice: 'Probier es aus: Steig dreimal hoch und sink wieder. Der Flug beginnt mit deinem ersten Drücken.',
    drops: 'Sammle drei Leuchttropfen – jeder bringt zehn Punkte.',
    gaps: 'Ein Felsen und eine Wurzel sind im Weg. Flieg jeweils durch die Lücke daneben.',
    crashed: 'Autsch! Wände, Wurzeln und Felsen beenden einen Flug. Hier versuchst du es einfach noch einmal – ab deinem letzten Erfolg.',
    missed: 'Vorbeigeflogen – noch einmal ab deinem letzten Erfolg. Drück zum Fliegen.',
    danger: 'Im echten Spiel endet der Flug, sobald du eine Wand oder ein Hindernis berührst. Je weiter du fliegst, desto enger und schneller wird die Grotte.',
    biomes: 'Alle 40 Sekunden führt der Weg in eine neue Welt – Wasserfälle, Eishöhle, Glutkammer, Nachtwald – jede mit eigenen Gefahren. Im Dunkelflug zeigt nur dein eigenes Licht den Weg; Leuchttropfen lassen es weiter strahlen.',
  },
}
