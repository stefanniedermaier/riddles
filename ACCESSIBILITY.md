# Accessibility

Riddles should be playable by as many people as possible – also with low vision, colour
vision deficiency, motor impairments, a screen reader or a keyboard. The target is
**WCAG 2.2 level AA**. This document describes what the app offers today, how it is
tested, the known limitations and how to report a barrier.

## What the app offers

### Seeing

- **Contrast:** text at least 4.5 : 1, large text and controls at least 3 : 1 – in the
  light **and** the dark theme, also text on the games' own colours (a unit test computes
  the ratios of the colour tokens).
- **Colour is never the only cue:** every Shapes piece has its own silhouette and texture
  (rockets and dynamite too), Water Sort layers carry symbols, Code Breaker pegs have
  shapes, hint cells in Mines show "✓" / "!"; in Snake head, body, fruit and stones differ
  in shape and brightness; in Crates a crate on a platform lights its lantern, and a stuck
  crate tilts and gathers dust.
- **Dark mode:** follows the system or can be set in *Settings*.
- **Zoom:** the page can be zoomed with two fingers – also on the game boards; a
  two-finger gesture never counts as a move. At 320 px width no page scrolls sideways; a
  board too wide for its cells scrolls inside its own area.
- **Orientation:** the app does not lock the screen orientation – every view works in portrait
  and landscape. The one exception is Tilt Maze, where the tilt makes the orientation
  essential: it asks for portrait while a maze is open (and turns its board where the device
  refuses).

### Motion

- **Reduced motion:** follows the system setting (e.g. Android's *Remove animations*,
  iOS *Reduce Motion*) or can be set in *Settings → Animations*. Animations, confetti and
  board effects are then off; moves in Shapes are still shown step by step (swap, matches,
  refill), so what happens on the board stays understandable.
- No flashing content.

### Operating

- **Keyboard:** every game can be played with a keyboard – a visible cursor on the board
  (arrow keys, Enter / Space), Ctrl / ⌘ + Z to undo where the game has undo. Focus is
  always visible (the Nonogram cursor is a light-and-dark double ring that shows on every
  cell). A board is one Tab stop; the arrow keys move inside it.
- **Touch targets:** controls are at least 44 × 44 px; board cells and overlapped cards are at
  least 24 × 24 px (WCAG 2.5.8), also on the largest boards on a 320 px screen.
- **No dragging needed** (WCAG 2.5.7): Links lines can be drawn by tapping cell after cell,
  cards and Blocks pieces by tapping the piece and then the target, Merge has direction
  buttons below the board, and the game order in *Settings* has move-up / move-down buttons.
- **Links in the address bar** never discard a saved game: a link that would start a new
  game opens the game's menu instead.
- **No time pressure** except in modes that are about time (Shapes *Time*, Snake's
  real-time speeds, Bubbles *Against the clock*, Cave Flyer, Tilt Maze's clock); all puzzles can be paused and resumed
  later, also after closing the app.
- **Snake** pauses by itself (app in the background, a dialog, a second finger) and only
  moves on after a tap or a key. Its *Calm* speed has no time pressure at all: the snake
  moves one step per input. Direction buttons are on by default on touch screens.
- **Bubbles** has no clock in *Endless* and *Levels*; *Against the clock* pauses by itself
  (app in the background, a dialog, a second finger), waits for a tap and has a slow speed.
  Every bubble shows a symbol as well as its colour (*Settings → Game settings → Bubbles*). Keyboard: arrow
  keys aim, Space shoots, X swaps. Aiming at an angle is not practical with a screen reader;
  after every shot a summary says what popped and how many bubbles are left.
- **Cave Flyer** is a reaction game by nature. It pauses by itself (app in the background,
  a dialog, a second finger), only moves on after a touch or a key, and its *Calm* speed
  scrolls at about two thirds of the normal speed through a wider grotto. Keyboard: Space or
  ↑ to rise, P to pause. Walls and obstacles keep a bright outline everywhere; no flashing.
  The *Dark flight* is harder to see by design; walls and hazards still keep a faint
  outline there, and *Endless* is the fully lit mode. Every biome keeps walls and hazards
  dark with a bright rim (a test checks the contrast of each palette); the name of a new
  biome is announced in a polite live region. With reduced motion, falling icicles warn with
  a still crack mark instead of wobbling, and the water, lava and leaves stand still.
- **Tilt Maze** is controlled by tilting the device, but never only by motion (WCAG 2.5.4):
  dragging on the board (a touch stick) and the arrow keys roll the ball just as well, and
  tilt control can be switched off (*Settings → Game settings → Tilt Maze → Control*). There is no time
  limit; the game pauses by itself (app in the background, a dialog, a second finger, the
  screen turning) and only rolls on after a tap or a key. Vibration can be switched off.
  Ball, walls, holes and the goal differ in brightness and shape; reaching a flag or falling
  into a hole is announced in a polite live region.
- **Crates** has no time pressure and unlimited undo. The miner walks by swipe, the arrow
  keys, a tap on the target cell or optional arrow buttons (*Settings → Game settings →
  Crates*); a crate can be pushed by tapping it, or moved by tapping it and then its target.
- **Mines:** the long-press action can be switched off (*Settings → Game settings → Mines*).

### Screen readers

- Pages, dialogs and controls have accessible names; dialogs keep the focus inside and
  return it when they close.
- Game boards describe their cells (e.g. "row 3, column 5: flowers, dynamite"); the cell under
  the keyboard cursor is announced as it moves (`aria-activedescendant` or real focus);
  Nonogram cells name their state and clues. Decorative art is hidden from screen readers.
- **Merge** reads the rows and the score after every move.
- **Crates** names every cell ("C4: crate on a platform", "crate, stuck"), announces every
  push and how many crates are home (in *Way out* rooms: when the way out opens); *L* reads
  the miner's row. The exit of a *Way out* room is named after the cell inside it ("Exit next
  to A3, daylight").
- Page titles name the game and the mode (e.g. "Snake · Classic").
- Accessible names start with the visible label (Sudoku's digit pad, Water Sort's tubes), so
  voice control ("click 5") works; language names in the settings carry their own language.
- Icon-only buttons (share, game menu, home, …) have labels.

### Language

- English and German, following the device language or set in *Settings*.

## How it is tested

- **Automated:** every pull request and deployment runs Playwright end-to-end tests with
  [axe](https://github.com/dequelabs/axe-core) against the production build – every page
  in the light and the dark theme, on desktop and mobile, and the play view of every game –
  and fails on any WCAG 2.2 A/AA violation axe can detect.
- **Unit tests** cover keyboard play, labels and touch handling of the boards.
- **Manually** on Android and iOS phones; reports from players with assistive settings
  have led to fixes (e.g. two-finger zoom, step-by-step moves with reduced motion).

Automated tools find only part of all barriers – reports from real use are very welcome.

## Known limitations

- The puzzles are visual by nature. Boards can be played with a screen reader and a
  keyboard, but larger puzzles (e.g. Nonogram 15×20 or Spider) are tedious that way.
- Shapes *Time* mode has a time limit by design; *Zen* and *Levels* have none.
- Snake in real time cannot be played with a screen reader – it moves faster than a reader
  can announce. The *Calm* speed announces the length and where the fruit is after every
  step.
- Crates can be played with a screen reader and the arrow keys, but the room has to be
  kept in mind; Hard and Expert rooms are tiring that way. Hints help.
- Bubbles needs aiming at an angle, which is not practical with a screen reader; the
  keyboard works (arrow keys in 2° or 0.5° steps), and every shot is summarised.
- Cave Flyer cannot be played with a screen reader – the flight is a continuous reaction
  game. Lobby, settings and the result (score, distance, glow drops) are accessible.
- Tilt Maze cannot be played with a screen reader – rolling the ball is continuous. Lobby,
  settings and the result (time, falls) are accessible.
- Drag and drop (cards, Blocks) has alternatives: tap to select and tap the target, or the
  keyboard.

## Reporting a barrier

Please open an
[accessibility report](https://github.com/stefanniedermaier/riddles/issues/new?template=accessibility.yml).
Helpful details: the game or page, what you tried, the assistive technology or setting you
use (screen reader, zoom, font size, reduced motion …), device and browser. Without a
GitHub account you can write an email – the address is in the app's
[imprint](https://riddles.niedermaier.bayern/imprint/).

Accessibility problems are treated as bugs, not as feature requests.
