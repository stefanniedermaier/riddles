/**
 * Worker requests shared by the card games: find a solvable deal, and find a solution from
 * the current position (hints). Each game's `generator.worker.ts` exposes `cardHandler(rules)`.
 */
import { hashSeed } from '../rng';
import { replay } from './game';
import { solve } from './solver';
export function cardHandler(rules, options) {
    return (request) => {
        const variant = request.variant;
        if (!rules.variants.includes(variant))
            throw new Error('unknown variant');
        if (request.kind === 'deal') {
            const attempts = options.attempts(variant);
            let seed = request.seed;
            for (let attempt = 0; attempt < attempts; attempt++) {
                seed = hashSeed('deal', request.seed, attempt) % 2_000_000_000;
                if (solve(rules, rules.deal(variant, seed), options.budget).moves)
                    return { seed };
            }
            return { seed };
        }
        if (!request.moves.every((move) => rules.isMove(move)))
            throw new Error('bad moves');
        const current = replay(rules, variant, request.seed, request.moves);
        if (!current)
            return { moves: null };
        return { moves: solve(rules, current.state, options.budget).moves };
    };
}
