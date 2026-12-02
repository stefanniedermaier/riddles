# Code Breaker

A deduction game (plan: [plan/16-code-breaker.md](../../plan/16-code-breaker.md), genre *code
breaking*). Find the hidden colour code; every guess tells you how close you are. Name and
artwork are original.

## Rules

- The code has 4–6 positions with 6–8 colours. Every colour has its own shape, so colours never
  have to be told apart by hue alone.
- Feedback per guess (dots, in no particular order): **filled dot** = right colour in the right
  position, **ring** = right colour in a wrong position (each code peg counts at most once).
- Solved with all dots filled; with no guesses left the round is lost and the code is shown.

## Controls

| Action           | Effect                                                                  |
| ---------------- | ----------------------------------------------------------------------- |
| Tap a colour     | fills the selected slot, then the next empty one                         |
| Tap a slot       | selects it; tapping a selected filled slot clears it                     |
| Clear            | empties the current row                                                  |
| Guess            | submits a complete row (on Easy each colour only once)                   |
| Hint             | fills the row with a code that fits every clue so far (still to be submitted) |
| New code         | gives up and starts a new code (confirmation)                            |
| Keyboard         | 1–8 colours, Backspace clears the last peg, Enter guesses                |

Settings (*Settings → Game settings → Code Breaker*, or the settings button in the game's
menu): **Check guesses** (off) – a complete row that contradicts earlier clues is marked;
**Show possible codes** (off) – how many codes still fit.

## Difficulties

| Difficulty | Positions | Colours | Repeats | Guesses |
| ---------- | --------- | ------- | ------- | ------- |
| Easy       | 4         | 6       | no      | 10      |
| Medium     | 4         | 6       | yes     | 10      |
| Hard       | 5         | 7       | yes     | 10      |
| Expert     | 6         | 8       | yes     | 12      |

A test plays random codes with a strategy that always guesses a code consistent with all clues
so far: it finds every code within the limit on every difficulty.

## Logic (`logic/logic.ts`)

`score` (exact / partial), `isConsistent`, `possibleCodes` (enumeration, ≤ 8⁶ = 262 144 codes)
and `consistentGuess` (search from a random starting point). Codes are generated from a seed;
no worker or pool.

## Shared puzzles & daily puzzle

Every puzzle follows from its seed (`seeded` in `index.ts`, generator version 1), so after a
win the share button sends a link to **the same puzzle**: the friend's lobby offers *Play this
puzzle*, and their result dialog compares both times. The **daily puzzle** is *Medium*: the
same for everyone on the same date; the first finished attempt of the day counts towards the
daily streak. It sits in the game's menu and – unless switched off with **Daily puzzle on the
home screen** (*Settings → Game settings → Code Breaker*, or the settings button in the game's
menu; `components/GameSettingsPanel.vue`) – under *Today's puzzles* on the home screen.
Details: [architecture](../architecture.md#shared-puzzles-and-the-daily-puzzle-plan-19).

## Tutorial

Start it from *How to play* in the lobby or the rules dialog of the play view. A fixed code on
the Easy board (4 pegs, 6 colours, no colour twice). The guesses are the player's own.

1. E – a secret code of four pegs is hidden at the top.
2. A – make any first guess (taps or the keys 1–6, then *Guess*).
3. E – the dots of that guess: filled = right colour and place, ring = right colour, wrong
   place.
4. E – the counter of codes that still fit (a setting in real games).
5. A – guess a code that fits the dots so far (*Hint* fills one in); a code that does not fit
   is refused.
6. A – keep guessing fitting codes until four filled dots appear.
7. E – ten guesses in a real game; from Medium on colours can repeat.

After a few guesses the code is revealed, so the tutorial always ends; a guess that hits the
code early jumps to the last step.

E = explanation (*Next*), A = action (waits for the move; others are refused with a nudge).

Files: `logic/tutorial.ts` (position and script), `CodeBreakerTutorial.vue`,
`logic/__tests__/tutorial.test.ts` (replay of every step). Shared parts:
[tutorials](../tutorials.md).

## Storage

| Key                       | Content                                                     |
| ------------------------- | ----------------------------------------------------------- |
| `codebreaker:current:v1`  | code, guesses, current row, time, hints – saved after the first action |
| `codebreaker:settings`    | the two settings above                                      |

Statistics per difficulty (time); a lost round counts as started, not finished.
