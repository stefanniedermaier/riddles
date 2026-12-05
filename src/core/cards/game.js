/**
 * The contract between a patience game's rules and the shared play view, solver and
 * persistence: a game is a pure state machine `deal → apply(move) → …`.
 *
 * A running game is stored as its seed, variant and move list; the state is rebuilt by
 * replaying the moves (`replay`). Undo replays all but the last move.
 */
/** Storage key of a card game's running game (`<id>:current:v1`). */
export function cardSaveKey(gameId) {
    return `${gameId}:current:v1`;
}
/** Points-mode constants shared by all card games. */
export const UNDO_COST = 2;
export const HINT_COST = 20;
export const WIN_BONUS = 500;
/** Time bonus at a win: fast games pay, slow ones still get the base bonus. */
export const timeBonus = (ms) => Math.max(0, 900 - Math.floor(ms / 1000));
/** Rebuilds a game from its deal and moves; null if a move is illegal (corrupt save). */
export function replay(rules, variant, seed, moves) {
    let state = rules.deal(variant, seed);
    let points = 0;
    for (const move of moves) {
        const next = rules.apply(state, move);
        if (!next)
            return null;
        state = next.state;
        points += next.points;
    }
    return { state, points };
}
/** The displayed score: move points minus undo and hint costs, never below 0. */
export function scoreOf(points, undos, hints, bonus = 0) {
    return Math.max(0, points - undos * UNDO_COST - hints * HINT_COST + bonus);
}
