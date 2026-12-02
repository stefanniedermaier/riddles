# Solitaire

The classic patience (genre *Klondike*, plan: [plan/17-card-games.md](../../plan/17-card-games.md),
engine: [cards.md](cards.md)).

## Rules

- 7 columns with 1–7 cards (top card face up), 24 cards in the stock, 4 foundations (one per suit).
- Columns: build down in alternating colours; any face-up run can move; only a king goes to an
  empty column. Uncovered cards turn up.
- Foundations: ace to king by suit; cards can come back from a foundation.
- Stock: deal 1 or 3 cards to the waste; only the top waste card plays.
- *Finish* plays the rest once stock and waste are empty and every card is face up.

## Variants (= statistics variants)

| Variant               | Draw | Turning the waste over |
| --------------------- | ---- | ---------------------- |
| Draw 1                | 1    | unlimited              |
| Draw 1 · one pass     | 1    | never                  |
| Draw 3                | 3    | unlimited              |
| Draw 3 · three passes | 3    | twice (three passes)   |

The HUD shows the passes left for the limited variants. *Draw 1 · one pass* is almost never
winnable: the solver proves most of these deals unsolvable, so *Only solvable deals* does not
apply to it (the rules in the game say so).

## Points

+10 to a foundation · +5 waste → column · +5 turning up a card · −15 foundation → column ·
turning the waste over: first time free, then −50 (draw 1) / −20 (draw 3). Plus the common rules
in [cards.md](cards.md).

## Shared deals & daily deal

A won deal can be shared as a link to the same deal; the **daily deal** is *Draw 1*
(generator version 1). Its daily toggle: **Daily puzzle on the home screen** (*Settings → Game
settings → Solitaire*, or the settings button in the game's menu). See
[cards.md](cards.md#shared-deals-and-the-daily-deal).

## Tutorial

Start it from *How to play* in the lobby or the rules dialog of the play view. A short endgame:
ace to nine of every suit are on the foundations, the 16 cards ten to king are left, some face
down, four in the stock.

1. E – all cards onto the foundations, by suit from ace to king.
2. A – build down in alternating colours: the 10♥ onto the J♠ (drag or tap).
3. E – the card underneath turns face up by itself.
4. A – the 10♠ onto its foundation.
5. A – turn a card from the stock.
6. A – play the waste's top card (Q♦ onto K♣).
7. A – move a run (J♠ with the 10♥) onto the Q♦.
8. A – a king into the empty column.
9. A – finish alone; *Finish* collects the rest once every card is face up.
10. E – *Undo*, *Hint*, *Finish*.

E = explanation (*Next*), A = action (waits for the move; others are refused with a nudge).

Files: `logic/tutorial.ts` (position and script), `SolitaireTutorial.vue`,
`logic/__tests__/tutorial.test.ts` (replay of every step). Shared parts:
[tutorials](../tutorials.md).

## Storage

`solitaire:current:v1` (seed, variant, moves), `solitaire:pool:v1`, `solitaire:settings`.
