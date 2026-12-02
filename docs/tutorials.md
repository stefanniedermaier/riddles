# Tutorials

Every game has an **interactive tutorial** (since v0.21.0, [plan 28](../plan/28-tutorials.md)):
a short, scripted round on the game's real board in which a coach card explains one idea per
step, marks the place where it happens and waits for the player to do it. The player plays from
the first step on, with the same input as in a real game. A tutorial takes 4–10 steps, about
one to two minutes.

This page describes the shared parts. What each game teaches is in the *Tutorial* section of
its page under [games/](games/).

## Player experience

- **Entry points.** The *How to play* card of every lobby (puzzle, card and arcade games, Tilt
  Maze) has a *Play the tutorial* button at the top – the one place where it can always be
  started again; there is no settings switch. The rules dialog (ⓘ) of every play view offers
  the same button.
- **First start.** The first new game of a game whose tutorial is not done – and that was
  never played (no saved game, nothing started in the statistics) – asks once: *New to …? A
  short tutorial shows the rules on a real board* – *Play the tutorial* / *Skip*. Both answers
  mark the tutorial as done; the question never comes again for that game.
- **Steps.** *Explanation* steps continue with *Next*. *Action* steps continue by themselves
  once the expected move was made, with a short "Exactly!". *Event* steps (real-time games)
  continue when the game reports what the step asks for (a fruit eaten, a flag reached …).
- **Wrong moves** are not applied: the mark stays and the coach adds one short line (a
  *nudge*). Nothing is lost – no lives, no time. Two mistakes are taught on purpose: Arrows lets
  a blocked arrow cost a heart, and the real-time games let a crash happen and put the player
  back to a checkpoint.
- **Free play.** Most scripts end with a step in which the player finishes the board alone;
  the game's own helpers work there as in a real game (Undo, Hint, Solitaire's and FreeCell's
  *Finish*). Moves that would make the board unsolvable are refused (e.g. TriPeaks).
- **End.** *Tutorial done* with *Play …* (the game's first variant) and *Back to the menu*.
- **Leaving** – *Skip tutorial*, the back arrow, *Back to the menu* – asks nothing and goes
  back to the game's lobby without leaving the tutorial in the history (`returnTo` in
  `core/navigation.ts`); *Play* replaces the tutorial's history entry.
- **Nothing is saved:** no game, no statistics, no records, no streaks, no daily result, no
  stopwatch. A running game of the same game stays as it was.

## Engine (`src/core/tutorial.ts`)

Pure and framework-free. A script is a list of steps over the game's own state `S`, moves `M`
and – for the real-time games – events `E`:

| Step      | Continues                                         | Fields                                              |
| --------- | ------------------------------------------------- | --------------------------------------------------- |
| `explain` | with *Next*                                       | `text`, `target?`                                   |
| `act`     | after the expected move (and once `doneWhen` holds) | `expects(move, state)`, `allows?`, `nudge?`, `doneWhen?` |
| `event`   | when the game reports a matching event            | `until(event)`                                      |

`target` names what to mark in the game's own terms: `cells`, an `item` (an arrow, a tube …),
card `piles` (with the cards a move picks up) or a `control` (a HUD item, a button, the
stock). The view maps it to its board.

The view keeps a `TutorialState` (`index`, `nudge`, `praised`, `done`) and calls:

- `offerMove(script, state, move, game)` before applying a move – `accept: false` means the
  move is not applied (and the nudge is set);
- `afterMove(script, state, move, before, game)` after applying an accepted move;
- `reportEvent(script, state, event)` for events of the real-time games;
- `nextStep(script, state)` for *Next*; `currentStep(script, state)` for the coach.

`allows` lets a step accept moves that do not finish it (a line drawn in parts, practice
moves); `doneWhen` makes a step of several moves (fill the whole row, clear the board).

`isTutorialDone(game)` / `markTutorialDone(game)` keep the list of finished or skipped
tutorials under `riddles:tutorial:done` (an array of game ids). It only decides whether the
first-start question appears; it is part of the backup export and is cleared with *Delete all
data*.

## Views and components

| Piece                                   | Role                                                                                       |
| --------------------------------------- | ------------------------------------------------------------------------------------------ |
| `games/<id>/logic/tutorial.ts`          | The hand-made start position (or stacked deal / practice course) and the script            |
| `games/<id>/<Game>Tutorial.vue`         | The tutorial view: the game's real board and rules, the coach, the moves through the engine |
| `components/cards/CardTutorialView.vue` | The shared tutorial view of the four card games (on `CardTable`)                            |
| `components/TutorialCoach.vue`          | The coach card: *Tutorial · Step n of m*, text, nudge, *Next*, *Skip tutorial*, the end card |
| `components/TutorialOffer.vue`          | The one-time question before the first game                                                |
| `components/useLobbyTutorial.ts`        | The lobby side: the tutorial route for *How to play*, the first-start question             |
| `games/routes.ts` → `tutorialRoute`     | `/<slug>/tutorial`, named `<id>-tutorial`; no guard, no props                              |

The lobbies (`PuzzleLobby`, `CardGameLobby`, `ArcadeLobby`) find the tutorial by its route
name (`router.hasRoute('<id>-tutorial')`), so a game only has to add the route. The play
views pass the same route to their rules dialog (`PlayBar`'s and `ArcadeBar`'s `tutorial`
prop; Sudoku, Tilt Maze and `CardGameView` have their own dialogs).

The coach sits where the game shows its hint card, usually under the board. It is a `role="status"` region with `aria-live="polite"`, so a screen reader hears each step,
nudge and the end; all buttons work with the keyboard.

### Marks

- One **mark colour** for every game: `--color-mark` (amber; light `#d97706`, dark `#fbbf24`),
  never the game colour – card backs, arrows and pieces already use that.
- **Contrast ≥ 3 : 1** against the board and the marked piece in both themes. Next to a surface
  of similar brightness the mark is set apart by a glow as well.
- Marks are **steady outlines**, not pulsing ones (a fading line drops below 3 : 1).
- **The whole thing that moves** is marked: an arrow's shaft and head, every card of a run.
- Card marks are a **ring a little off the card**, so the table shows between ring and card;
  the table keeps room for it at its edges. Grid boards keep a margin around the cells so a
  mark is never cut off (Arrows: a quarter cell), and a tap on that margin hits no cell.
- DOM boards draw the mark with their own hint highlight (`markCells`, `hint`, …); canvas
  boards (Cave Flyer, Tilt Maze, Bubbles' aim line) get a `coach` input and draw it themselves.
  No board dims the rest – a mark alone was clear enough in every game.

### Real-time games

Snake, Bubbles, Cave Flyer and Tilt Maze run their own loops:

- **Frozen between steps:** while only *Next* is possible the game stands still, and a large
  see-through **pause sign** lies in the middle of the board; it goes as soon as the player may
  act. An event step starts with the player's first input.
- **Slower:** Snake moves slower than its slow speed; Cave Flyer flies at 0.6 of its calm speed,
  Tilt Maze rolls at 0.7.
- **Practice worlds:** Snake on a 9 × 9 board with the fruit placed by the script, Cave Flyer on
  a picked calm stretch of the grotto, Tilt Maze on a 4 × 5 maze with one flag and one hole,
  Bubbles on a hand-made field with a fixed order of bubbles.
- **Checkpoints:** a crash or a fall goes back to the last success inside the step (Snake: the
  last fruit eaten), never to the step's start or a game over; what was done inside the step
  still counts.
- **Practise, don't just touch:** a step that teaches a control asks for it several times
  (Snake: four turns, then three more fruit; Cave Flyer: rise and sink three times).
- Objects already on the board stay where they are when a step begins; only a step's first
  object is placed by the script.

## Texts

Per game in its namespace: `<id>.tutorial.<step>` and the nudges (often
`<id>.tutorial.<step>Nudge`), in `i18n.ts` and `i18n.de.ts`. Shared texts are
`common.tutorial.*` (*Tutorial*, *Step {n} of {total}*, *Next*, *Skip tutorial*, *Exactly!*,
*Tutorial done*, *Play {variant}*, *Back to the menu*, the first-start question). `defineGame`
rejects German texts whose keys differ from the English ones.

## Tests

- `core/__tests__/tutorial.test.ts` – the engine: accept, refuse with nudge, `allows`,
  `doneWhen`, events, *Next*, the end, the list of done tutorials.
- `games/<id>/logic/__tests__/tutorial.test.ts` – per game: the start position passes the
  game's own checks; a **replay** plays every step with a move the step expects (and events
  for the real-time games, driven by the game's bot or scripted input) and reaches the end with
  the board solved; wrong moves are refused with their nudge; the card games' stacked deals are
  checked by the solver.
- The text keys of a script are typed (`MessageKey`), so a missing English text fails the type
  check; `defineGame` checks that German has the same keys.
- `ArrowsLobby.test.ts` checks the *Play the tutorial* button and the one-time first-start
  question; other lobby tests mark the tutorial as done to start a game directly.
- `e2e/tutorial.spec.ts` – the offer before a first game, the Arrows tutorial with *Next* by
  keyboard, axe checks of the offer and the coach, *Skip* back to the lobby. The gameplay e2e
  tests mark their games' tutorials as done.

## Adding a tutorial to a new game

1. `logic/tutorial.ts`: a small, hand-made start position (a stacked deal for cards, a fixed
   course for real-time games) and a `TutorialScript` of 4–10 steps – one idea per step, a mark
   on the place it happens, a free-play step at the end where it fits.
2. `<Game>Tutorial.vue`: the real board in tutorial mode – every move goes through
   `offerMove` / `afterMove`, the step's `target` becomes the board's mark, `TutorialCoach`
   below; nothing is saved. Card games use `CardTutorialView`.
3. `routes.ts`: `tutorialRoute('<id>', () => import('./<Game>Tutorial.vue'))`. The lobby's
   *How to play* card and the first-start question follow from the route; pass the route to
   the play view's rules dialog.
4. Texts in `i18n.ts` / `i18n.de.ts` under `tutorial`.
5. `logic/__tests__/tutorial.test.ts` with a replay of the whole script.
6. A *Tutorial* section in `docs/games/<id>.md`.

Check the marks in both themes, try every move by tap and by drag where both exist, and keep
the game's own helpers (Undo, Hint, auto-finish) working where they belong.
