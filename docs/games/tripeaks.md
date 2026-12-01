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

## Storage

`tripeaks:current:v1`, `tripeaks:pool:v1`, `tripeaks:settings`.
