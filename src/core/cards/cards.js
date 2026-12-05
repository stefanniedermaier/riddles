const SUITS = [0, 1, 2, 3];
/** Whether the slot holds a face-up card. */
export const isUp = (slot) => slot >= 0;
/** The card id of a slot, face up or down. */
export const idOf = (slot) => (slot >= 0 ? slot : -slot - 1);
/** The slot of card `id` lying face down. */
export const faceDown = (id) => -id - 1;
/** The same card turned face up (face-up slots stay as they are). */
export const faceUp = (slot) => idOf(slot);
/** Hearts and diamonds are red. */
export const isRed = (suit) => suit === 1 || suit === 2;
/**
 * `decks` full decks of 52 cards whose suits cycle through `suits` (Spider with one or two
 * suits uses 8 or 4 sets of the same suits). Card `i` has rank `i % 13 + 1`.
 */
export function makeDeck(decks = 1, suits = SUITS) {
    return Array.from({ length: decks * 52 }, (_, id) => ({
        suit: suits[Math.floor(id / 13) % suits.length],
        rank: (id % 13) + 1,
    }));
}
/** Card ids 0 … n − 1 in random order. */
export function shuffledIds(count, rng) {
    return rng.shuffle(Array.from({ length: count }, (_, i) => i));
}
export const RANK_LABELS = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
