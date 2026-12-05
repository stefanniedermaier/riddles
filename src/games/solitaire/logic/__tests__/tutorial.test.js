import { describe, expect, it } from 'vitest';
import { idOf, isUp } from '@/core/cards/cards';
import { solve } from '@/core/cards/solver';
import { afterMove, currentStep, nextStep, offerMove, startTutorial } from '@/core/tutorial';
import { dropMove, rules, tapMove } from '../rules';
import { SOLITAIRE_TUTORIAL, tutorialStart } from '../tutorial';
const allCards = (state) => [
    ...state.t.flat().map(idOf),
    ...state.f.flat(),
    ...state.s.map(idOf),
    ...state.w,
];
function playMove(game, state, move) {
    const offer = offerMove(SOLITAIRE_TUTORIAL, state, move, game);
    expect(offer.accept).toBe(true);
    const next = rules.apply(game, move).state;
    return { game: next, state: afterMove(SOLITAIRE_TUTORIAL, offer.state, move, game, next) };
}
describe('Solitaire tutorial', () => {
    it('starts from a whole deck, ace to nine on the foundations', () => {
        const start = tutorialStart();
        expect(new Set(allCards(start)).size).toBe(52);
        expect(start.f.every((pile) => pile.length === 9)).toBe(true);
        // Every column shows its top card.
        expect(start.t.every((pile) => isUp(pile.at(-1)))).toBe(true);
        expect(solve(rules, start).moves).not.toBeNull();
    });
    it('can be played through by the marked drags, the stock and a solver for the free part', () => {
        let game = tutorialStart();
        let state = startTutorial();
        for (let guard = 0; guard < 200 && !state.done; guard++) {
            const step = currentStep(SOLITAIRE_TUTORIAL, state);
            if (step.kind === 'explain') {
                state = nextStep(SOLITAIRE_TUTORIAL, state);
                continue;
            }
            if (step.kind !== 'act')
                throw new Error('Solitaire has no event steps');
            const target = step.target?.kind === 'piles' ? step.target : null;
            let move;
            if (target?.moved) {
                // A drag of the marked cards onto the other marked pile.
                const from = target.moved.pile;
                const length = from === 'w' ? game.w.length : game.t[Number(from[1])].length;
                const to = target.ids.find((id) => id !== from);
                move = dropMove(game, from, length - target.moved.n, to);
            }
            else if (target?.ids[0] === 's') {
                move = tapMove(game, 's', 0);
            }
            else {
                move = solve(rules, game).moves?.[0] ?? null;
            }
            expect(move).not.toBeNull();
            ({ game, state } = playMove(game, state, move));
        }
        expect(state.done).toBe(true);
        expect(rules.isWon(game)).toBe(true);
    });
    it('refuses another move with a nudge', () => {
        let state = nextStep(SOLITAIRE_TUTORIAL, startTutorial());
        const offer = offerMove(SOLITAIRE_TUTORIAL, state, { k: 'draw' }, tutorialStart());
        expect(offer.accept).toBe(false);
        state = offer.state;
        expect(state.nudge).toBe('solitaire.tutorial.followMarks');
    });
});
