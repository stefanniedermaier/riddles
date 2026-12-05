const DEFAULT_BUDGET = 150_000;
export function solve(rules, start, budget = DEFAULT_BUDGET) {
    if (rules.isWon(start))
        return { moves: [], exhausted: false };
    const visited = new Set([rules.key(start)]);
    const stack = [
        { state: start, moves: rules.solverMoves(start), index: 0, move: null },
    ];
    let nodes = 0;
    while (stack.length > 0) {
        const top = stack[stack.length - 1];
        if (top.index >= top.moves.length) {
            stack.pop();
            continue;
        }
        const move = top.moves[top.index++];
        const next = rules.apply(top.state, move);
        if (!next)
            continue;
        const key = rules.key(next.state);
        if (visited.has(key))
            continue;
        visited.add(key);
        if (rules.isWon(next.state)) {
            return { moves: [...stack.slice(1).map((frame) => frame.move), move], exhausted: false };
        }
        if (++nodes > budget)
            return { moves: null, exhausted: true };
        stack.push({ state: next.state, moves: rules.solverMoves(next.state), index: 0, move });
    }
    return { moves: null, exhausted: false };
}
