# TriPeaks

Clear three peaks (plan: [plan/17-card-games.md](../../plan/17-card-games.md), engine:
[cards.md](cards.md)).

## Rules

- 28 cards in three overlapping peaks (rows of 3, 6, 9, 10); a card is open when both cards
  covering it are gone. 23 cards in the stock, one on the waste.
- Tap an open card one rank higher or lower than the waste card (any suit); it becomes the new
  waste card. Only on Easy do ace and king connect (K–A–2); the label of Medium says
  so (*no K–A*).
- Tap the stock for the next card when nothing fits. With an empty stock and no fitting card the
  game is lost – the dialog offers *Undo*, *Try again* and *New deal*.

## Variants

| Variant | Ace–king | Deals                           |
| ------- | -------- | ------------------------------- |
| Easy    | yes      | only solvable                   |
| Medium  | no       | only solvable                   |
| Hard    | no       | any deal (often unwinnable)     |

## Points

The *n*-th card in a row scores *n* × 10 (drawing from the stock ends the streak) · +250 per
cleared peak, +1000 for the third · +50 per stock card left at a win. Plus the common rules.

## Shared deals & daily deal

A won deal can be shared as a link to the same deal; the **daily deal** is *Medium · no K–A*
(generator version 1). Its daily toggle: **Daily puzzle on the home screen** (*Settings → Game
settings → TriPeaks*, or the settings button in the game's menu). See
[cards.md](cards.md#shared-deals-and-the-daily-deal).

## Tutorial

Start it from *How to play* in the lobby or the rules dialog of the play view. A stacked deal
on the real layout (Easy, so ace and king connect), stacked so that playing any card that fits
– and drawing only when none does – always wins.

1. E – clear the 28 cards of the peaks; only open cards can be played.
2. E – a card one higher or lower than the waste card fits, whatever the suit.
3. A – play a card onto the waste (tap or drag).
4. A – a chain of three more cards.
5. E – uncovered cards turn face up.
6. A – nothing fits: draw from the stock.
7. A – the ace onto a king (Easy).
8. E – the peak bonus and the end of the stock.
9. A – clear the peaks alone; a move that would make the deal unwinnable is refused.

E = explanation (*Next*), A = action (waits for the move; others are refused with a nudge).

Files: `logic/tutorial.ts` (position and script), `TriPeaksTutorial.vue`,
`logic/__tests__/tutorial.test.ts` (replay of every step). Shared parts:
[tutorials](../tutorials.md).

## Storage

`tripeaks:current:v1`, `tripeaks:pool:v1`, `tripeaks:settings`.
