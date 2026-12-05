const isPileMove = (move) => 'from' in move && 'n' in move && 'to' in move;
/** An action step: move `n` cards from `from` onto `to` (both piles and the cards marked). */
export function moveStep(text, [from, n, to], nudge) {
    return {
        kind: 'act',
        text,
        target: { kind: 'piles', ids: [from, to], moved: { pile: from, n } },
        expects: (move) => isPileMove(move) && move.from === from && move.n === n && move.to === to,
        nudge,
    };
}
/** The last action step: free play – every legal move – until the deal is won. */
export function freePlayStep(text, rules) {
    return {
        kind: 'act',
        text,
        expects: (move, state) => rules.apply(state, move) !== null,
        doneWhen: (state) => rules.isWon(state),
    };
}
