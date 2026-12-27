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
    version: '0.26.0',
    date: '2026-12-27',
    en: [
      'Nonogram: new mode Pictures – every puzzle hides one of 100 hand-drawn pictures. Solve it to find out what it shows, and collect them all.',
    ],
    de: [
      'Nonogram: neuer Modus Bilder – in jedem Rätsel steckt eines von 100 gemalten Bildern. Löse es, um zu sehen, was es zeigt, und sammle sie alle.',
    ],
  },
  {
    version: '0.25.0',
    date: '2026-12-09',
    en: [
      'Cave Flyer: the corridor now strays far up and down instead of keeping to the middle.',
      'Cave Flyer: behind many holes of the up and down currents the wall steps to a new level – let the current carry you over the edge.',
    ],
    de: [
      'Cave Flyer: Der Gang weicht jetzt weit nach oben und unten aus, statt in der Mitte zu bleiben.',
      'Cave Flyer: Hinter vielen Löchern der Auf- und Abwinde springt die Wand auf eine neue Höhe – lass dich von der Strömung über die Kante tragen.',
    ],
  },
  {
    version: '0.24.1',
    date: '2026-12-07',
    en: ['Crates: no crate starts on a platform any more – you bring every one of them home yourself.'],
    de: ['Crates: Keine Kiste steht mehr zu Beginn auf einer Plattform – du bringst jede selbst ans Ziel.'],
  },
  {
    version: '0.24.0',
    date: '2026-12-07',
    en: [
      'Crates: new Way out rooms. There are no platforms – crates block the gallery to the exit, where daylight falls into the mine. Push them out of the way and walk out into the light. Switch between Platforms and Way out in the lobby; the daily room offers both.',
      'Crates: Ctrl/⌘+Z now takes back one step, not two.',
    ],
    de: [
      'Crates: neue Ausweg-Räume. Hier gibt es keine Plattformen – Kisten versperren den Stollen zum Ausgang, durch den Tageslicht ins Bergwerk fällt. Schiebe sie aus dem Weg und geh hinaus ins Licht. In der Lobby wechselst du zwischen Plattformen und Ausweg; das Tagesrätsel gibt es in beiden Arten.',
      'Crates: Strg/⌘+Z nimmt jetzt einen Schritt zurück statt zwei.',
    ],
  },
  {
    version: '0.23.0',
    date: '2026-12-07',
    en: [
      'New game: Crates. Push the ore crates onto the loading platforms of a mine – you can push, but never pull. Four difficulties with 2 to 5 crates, a new room every game, always solvable, and a daily room.',
      'Walk by swiping, with the arrow keys or by tapping a spot. Tap a crate and then a platform to push it there. Undo, Undo push and hints help you out of a dead end; a short tutorial shows how it works.',
    ],
    de: [
      'Neues Spiel: Crates. Schiebe die Erzkisten im Bergwerk auf die Ladeplattformen – schieben geht, ziehen nie. Vier Schwierigkeitsstufen mit 2 bis 5 Kisten, jedes Spiel ein neuer Raum, immer lösbar, und ein Tagesrätsel.',
      'Du läufst per Wischen, mit den Pfeiltasten oder durch Antippen eines Felds. Tippe eine Kiste und dann eine Plattform an, um sie dorthin zu schieben. Rückgängig, Schub zurück und Tipps helfen aus Sackgassen; ein kurzes Tutorial zeigt, wie es geht.',
    ],
  },
  {
    version: '0.22.2',
    date: '2026-12-06',
    en: [
      'Cave Flyer: every wind current blows out of a real hole in the floor or the ceiling, as wide as the current. Do not fly past the bright strands where the wall was – the current carries you away.',
      'Cave Flyer’s night forest: twice as many, taller bushes, mushrooms and flytraps, and the free lane winds up and down and gets narrower now and then.',
    ],
    de: [
      'Cave Flyer: Jeder Windstrom kommt aus einem echten Loch in Boden oder Decke, so breit wie der Strom. Flieg nicht über die hellen Luftschlieren, wo die Wand war – dort reißt dich der Strom mit.',
      'Nachtwald in Cave Flyer: doppelt so viele und höhere Büsche, Pilze und Fliegenfallen, und die freie Bahn schlängelt sich auf und ab und wird zeitweise enger.',
    ],
  },
  {
    version: '0.22.1',
    date: '2026-12-06',
    en: [
      'Cave Flyer’s waterfalls: rivers rise and fall beneath you, springs boil and shoot water up, and driftwood wobbles loose and falls with the water.',
      'Cave Flyer’s night forest is harder: owls fly in waves, and Venus flytraps snap up from the ground. The great cavern has twice as many gaps to fly through.',
      'Icicles fall where you can see them, lava pools are marked on the floor, and the wind blows out of openings in the cave. On phones Cave Flyer is flown upright, and the forest moon no longer jumps.',
    ],
    de: [
      'Die Wasserfälle in Cave Flyer: Flüsse steigen und sinken unter dir, Quellen brodeln und schießen Wasser nach oben, und Treibholz löst sich wackelnd und fällt mit dem Wasser herab.',
      'Der Nachtwald in Cave Flyer ist schwerer: Eulen fliegen in Wellen, und Venusfliegenfallen schnappen vom Boden nach oben. Die Große Halle hat doppelt so viele Lücken zum Durchfliegen.',
      'Eiszapfen fallen dort, wo du sie siehst, Lavabecken sind am Boden markiert, und der Wind bläst aus Öffnungen in der Höhle. Auf dem Handy wird Cave Flyer hochkant geflogen, und der Mond im Wald springt nicht mehr.',
    ],
  },
  {
    version: '0.21.0',
    date: '2026-12-02',
    en: [
      'Every game now has a tutorial: a short round on a real board that shows the rules step by step. Start it from “How to play” in the game’s menu or from the rules in a game – new players are offered it before their first game.',
      'Arrows is a real puzzle now: far fewer arrows can leave right at the start, the chains are longer, and arrows side by side point different ways.',
      'Sudoku and Stars can show mistakes right away (in the game settings), and Sudoku’s daily puzzle can be played on 9×9 or 6×6.',
      'Card games: end a deal without starting a new one (the flag button). Tilt Maze Expert is bigger and harder, and Cave Flyer’s night forest got bushes, mushrooms and flying owls.',
    ],
    de: [
      'Jedes Spiel hat jetzt ein Tutorial: eine kurze Runde auf einem echten Spielfeld, die die Regeln Schritt für Schritt zeigt. Du startest es unter „So wird gespielt“ im Menü des Spiels oder in den Regeln im Spiel – neuen Spielern wird es vor dem ersten Spiel angeboten.',
      'Arrows ist jetzt ein echtes Rätsel: Viel weniger Pfeile können gleich zu Beginn hinaus, die Ketten sind länger, und nebeneinanderliegende Pfeile zeigen in verschiedene Richtungen.',
      'Sudoku und Stars können Fehler sofort anzeigen (in den Spieleinstellungen), und das Tagesrätsel von Sudoku gibt es als 9×9 oder 6×6.',
      'Kartenspiele: Beende eine Partie, ohne eine neue zu beginnen (die Flagge). Tilt Maze Experte ist größer und schwerer, und im Nachtwald von Cave Flyer gibt es Büsche, Pilze und fliegende Eulen.',
    ],
  },
  {
    version: '0.20.2',
    date: '2026-12-01',
    en: ['The button that shares your personal records in the statistics has its short label again.'],
    de: ['Der Button zum Teilen deiner persönlichen Rekorde in der Statistik hat wieder seine kurze Beschriftung.'],
  },
  {
    version: '0.20.1',
    date: '2026-12-01',
    en: [
      'Tilt Maze Hard and Expert are much harder: many holes now lie right beside the way, without a wall in between – especially where the way turns.',
    ],
    de: [
      'Tilt Maze Schwer und Experte sind deutlich schwerer: Viele Löcher liegen jetzt direkt neben dem Weg, ohne Wand dazwischen – vor allem dort, wo der Weg abbiegt.',
    ],
  },
  {
    version: '0.20.0',
    date: '2026-12-01',
    en: [
      'Showing and hiding games in Settings → Games works again.',
      'The daily puzzle on the home screen is now switched on and off in each game\'s settings.',
      'Links (the game) can be drawn by tapping too, Merge has direction buttons, and screen readers describe more boards.',
      'A shared link never throws away a game in progress – it opens the game\'s menu instead.',
    ],
    de: [
      'Spiele ein- und ausblenden unter Einstellungen → Spiele funktioniert wieder.',
      'Das tägliche Rätsel auf der Startseite schaltest du jetzt in den Einstellungen des jeweiligen Spiels ein und aus.',
      'Bei Links (dem Spiel) zeichnest du jetzt auch durch Antippen, Merge hat Richtungstasten, und Screenreader beschreiben mehr Spielfelder.',
      'Ein geteilter Link verwirft nie mehr ein laufendes Spiel – er öffnet stattdessen das Menü des Spiels.',
    ],
  },
  {
    version: '0.19.1',
    date: '2026-12-01',
    en: [
      'Tilt Maze is now played in portrait: hold your phone upright – the maze fills the whole screen. Your mazes and best times stay the same.',
      'Bubbles Endless is much harder: a new row comes every few shots, a miss counts twice, and the rows come faster the longer you last.',
    ],
    de: [
      'Tilt Maze wird jetzt hochkant gespielt: Halte dein Handy aufrecht – das Labyrinth füllt den ganzen Bildschirm. Deine Labyrinthe und Bestzeiten bleiben gleich.',
      'Bubbles Endlos ist deutlich schwerer: Alle paar Schüsse kommt eine neue Reihe, ein Fehlschuss zählt doppelt, und je länger du durchhältst, desto schneller.',
    ],
  },
  {
    version: '0.19.0',
    date: '2026-12-01',
    en: [
      'New game: Tilt Maze – tilt your phone and roll a steel ball through a wooden maze into the goal. Also with a daily maze.',
      'Riddles has a new address: riddles.niedermaier.bayern. Shared links and images show it.',
      'Coming from the old address? Export a backup there (Settings → Backup) and import it here to keep your games and statistics.',
    ],
    de: [
      'Neues Spiel: Tilt Maze – neige dein Handy und roll eine Stahlkugel durch ein Holzlabyrinth ins Ziel. Auch mit Tageslabyrinth.',
      'Riddles hat eine neue Adresse: riddles.niedermaier.bayern. Geteilte Links und Bilder zeigen sie.',
      'Von der alten Adresse umgezogen? Exportiere dort ein Backup (Einstellungen → Backup) und importiere es hier, damit Spielstände und Statistik erhalten bleiben.',
    ],
  },
  {
    version: '0.18.3',
    date: '2026-11-30',
    en: [
      'Share today’s puzzle later: once it is solved, its card in the game’s menu has a share button.',
      'Share your personal records as an image in the game’s look – with the trophy in each game’s menu or in the statistics.',
      'Today’s puzzles on the home screen: your longest streaks come first, and in the settings you choose which games appear there.',
    ],
    de: [
      'Das heutige Rätsel auch später teilen: Ist es gelöst, hat seine Karte im Menü des Spiels einen Teilen-Button.',
      'Teile deine persönlichen Rekorde als Bild im Look des Spiels – mit dem Pokal im Menü des Spiels oder in der Statistik.',
      'Heutige Rätsel auf der Startseite: Deine längsten Serien stehen vorne, und in den Einstellungen wählst du, welche Spiele dort erscheinen.',
    ],
  },
  {
    version: '0.18.1',
    date: '2026-11-30',
    en: [
      'Daily puzzle: one puzzle a day in every logic puzzle, card game and Cave Flyer – the same for everyone, with streaks.',
      'Share the very same puzzle: a friend can play exactly the puzzle you solved and try to beat your result.',
      'Cave Flyer: fly through a great cavern, waterfalls, an ice cave with falling icicles, ember depths and a night forest.',
      'Shapes: levels on shaped boards with frost beds, flower pots, weeds, beehives and conveyor belts. The levels start again at level 1.',
      'Bubbles: choose how to aim – pull down like a slingshot, or tap above the turret.',
    ],
    de: [
      'Tagesrätsel: jeden Tag ein Rätsel in jedem Logikrätsel, Kartenspiel und Cave Flyer – für alle gleich, mit Serien.',
      'Genau dasselbe Rätsel teilen: Andere können exakt das Rätsel spielen, das du gelöst hast, und dein Ergebnis zu schlagen versuchen.',
      'Cave Flyer: Flieg durch eine große Halle, Wasserfälle, eine Eishöhle mit fallenden Eiszapfen, eine Glutkammer und einen Nachtwald.',
      'Shapes: Level auf geformten Spielfeldern mit Frostbeeten, Blumentöpfen, Unkraut, Bienenstöcken und Förderbändern. Die Level beginnen wieder bei Level 1.',
      'Bubbles: Wähle, wie du zielst – wie mit einer Schleuder nach unten ziehen oder oberhalb des Werfers hintippen.',
    ],
  },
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
