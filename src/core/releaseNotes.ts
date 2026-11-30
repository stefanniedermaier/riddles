/**
 * Player-facing release notes, shown in the *What's new* dialog after an update
 * (`src/core/whatsNew.ts`). Newest version first.
 *
 * Short, plain sentences about what players notice – the full, technical list stays in
 * CHANGELOG.md. Every release needs an entry for its version (checked by a test and by
 * `npm run release:check`); a release without anything worth telling (e.g. a hotfix) may have
 * empty lists, then no dialog is shown for it.
 *
 * Plain data without imports, so `scripts/check-release.mjs` can read it with Node.
 */
export interface ReleaseNote {
  /** `MAJOR.MINOR.PATCH`, as in package.json. */
  version: string
  /** Release date (`YYYY-MM-DD`). */
  date: string
  en: readonly string[]
  de: readonly string[]
}

export const releaseNotes: readonly ReleaseNote[] = [
  {
    version: '0.17.0',
    date: '2026-11-29',
    en: [
      'Cave Flyer – Dark flight: only the firefly’s light shows the grotto; glow drops make it shine wider.',
      'Cave Flyer: swinging spiders, spider webs on threads and wind currents that push you up or down.',
      'Cave Flyer flies more gently, and obstacles are easier to see.',
      'Win and game over dialogs – and shared result images – in each game’s own look.',
      'Bubbles levels without stars: the lobby shows your best level score instead.',
    ],
    de: [
      'Cave Flyer – Dunkelflug: Nur das Licht des Glühwürmchens erhellt die Grotte; Leuchttropfen lassen es weiter strahlen.',
      'Cave Flyer: schwingende Spinnen, Spinnennetze an Fäden und Windströmungen, die dich hoch oder runter drücken.',
      'Cave Flyer fliegt sanfter, und Hindernisse sind besser zu erkennen.',
      'Sieg- und Game-over-Dialoge – und geteilte Ergebnisbilder – im Look des jeweiligen Spiels.',
      'Bubbles-Level ohne Sterne: Die Lobby zeigt stattdessen deine beste Level-Punktzahl.',
    ],
  },
  {
    version: '0.16.1',
    date: '2026-11-29',
    en: [
      'New game: Cave Flyer – hold to rise, let go to sink, and guide a firefly through an endless grotto.',
      'Bubbles: slingshot controls – pull down to aim, let go to shoot, push back up to cancel.',
      'Bubbles: a hold slot to put the current bubble aside and take it back later.',
      'Bubbles: a progress bar for the goal and fewer specials.',
    ],
    de: [
      'Neues Spiel: Cave Flyer – halten zum Steigen, loslassen zum Sinken, und lenke ein Glühwürmchen durch eine endlose Grotte.',
      'Bubbles: Steuerung wie eine Schleuder – nach unten ziehen zum Zielen, loslassen zum Schießen, wieder hochschieben zum Abbrechen.',
      'Bubbles: ein Ablagefach, um die aktuelle Kugel beiseitezulegen und später zurückzuholen.',
      'Bubbles: ein Fortschrittsbalken für das Ziel und weniger Spezialkugeln.',
    ],
  },
  {
    version: '0.15.0',
    date: '2026-11-28',
    en: [
      'New game: Bubbles – a bubble shooter in space with Endless, Levels and Against the clock.',
      'Installed app on Android: full screen without status and navigation bars.',
      'Shapes: pieces slide in diagonally to fill gaps below crates and chains.',
      'Snake: smoother wrap-around and more reliable swipes.',
    ],
    de: [
      'Neues Spiel: Bubbles – ein Bubble-Shooter im Weltall mit Endlos, Levels und Gegen die Zeit.',
      'Installierte App auf Android: Vollbild ohne Status- und Navigationsleiste.',
      'Shapes: Steine rutschen schräg nach, um Lücken unter Kisten und Ketten zu füllen.',
      'Snake: flüssigerer Übergang am Rand und zuverlässigere Wischgesten.',
    ],
  },
  {
    version: '0.14.1',
    date: '2026-11-26',
    en: [],
    de: [],
  },
  {
    version: '0.14.0',
    date: '2026-11-26',
    en: [
      'New game: Snake – three modes, three speeds and a calm mode without time pressure.',
      'Every game has its own address, and every page exists in German too.',
      'Faster start: the app only loads the texts of the language it shows.',
      'Two-finger zoom works on the boards without making a move.',
    ],
    de: [
      'Neues Spiel: Snake – drei Modi, drei Geschwindigkeiten und ein ruhiger Modus ohne Zeitdruck.',
      'Jedes Spiel hat seine eigene Adresse, und jede Seite gibt es auch auf Deutsch.',
      'Schnellerer Start: Die App lädt nur die Texte der Sprache, die sie anzeigt.',
      'Zoomen mit zwei Fingern funktioniert auf den Spielfeldern, ohne einen Zug auszulösen.',
    ],
  },
  {
    version: '0.13.2',
    date: '2026-11-25',
    en: [
      'Keyboard play in Links and Shapes.',
      'Better accessibility: dialogs keep the focus, larger touch targets, clearer dark mode.',
      'Longer battery life: animations rest while a dialog is open or nobody plays.',
      'Card games switch to landscape when the phone is rotated.',
    ],
    de: [
      'Tastatursteuerung in Links und Shapes.',
      'Bessere Barrierefreiheit: Dialoge halten den Fokus, größere Tippflächen, klarerer Dunkelmodus.',
      'Längere Akkulaufzeit: Animationen ruhen, solange ein Dialog offen ist oder niemand spielt.',
      'Kartenspiele wechseln ins Querformat, wenn das Handy gedreht wird.',
    ],
  },
  {
    version: '0.13.1',
    date: '2026-11-25',
    en: [
      'Share result: challenge your friends with a link and a result image.',
      'Shapes in a garden look, and new looks for Water Sort, Mines and Stars.',
      'Confetti for wins, and a little rain cloud for a lost game.',
      'Material Design for the whole app.',
    ],
    de: [
      'Ergebnis teilen: Fordere deine Freunde mit einem Link und einem Ergebnisbild heraus.',
      'Shapes im Garten-Look sowie neue Looks für Water Sort, Mines und Stars.',
      'Konfetti bei Siegen und eine kleine Regenwolke bei verlorenen Spielen.',
      'Material Design für die ganze App.',
    ],
  },
  {
    version: '0.12.0',
    date: '2026-11-25',
    en: [
      'Four card games: Solitaire, Spider, FreeCell and TriPeaks.',
      'Card games in landscape with a wide layout.',
      'Pipes Expert: a 7×8 board with three sources.',
    ],
    de: [
      'Vier Kartenspiele: Solitaire, Spider, FreeCell und TriPeaks.',
      'Kartenspiele im Querformat mit breitem Layout.',
      'Pipes Experte: ein 7×8-Feld mit drei Quellen.',
    ],
  },
]
