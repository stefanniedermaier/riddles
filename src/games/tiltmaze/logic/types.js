export const DIFFICULTIES = ['easy', 'medium', 'hard', 'expert'];
export const isDifficulty = (value) => typeof value === 'string' && DIFFICULTIES.includes(value);
/** A wall on a side of a cell (bit flags in `Maze.walls`). */
export const NORTH = 1;
export const EAST = 2;
export const SOUTH = 4;
export const WEST = 8;
export const SPECS = {
    easy: { cols: 5, rows: 8, holes: 0, onPath: 0, traps: 0, loops: 0, checkpoints: 0, ball: 0.3 },
    medium: { cols: 7, rows: 11, holes: 5, onPath: 0, traps: 0, loops: 0.04, checkpoints: 1, ball: 0.3 },
    hard: { cols: 9, rows: 14, holes: 10, onPath: 2, traps: 8, loops: 0.08, checkpoints: 2, ball: 0.28 },
    // Expert (v3): a larger board, about twice the holes of Hard, and holes that pull harder.
    expert: { cols: 12, rows: 19, holes: 28, onPath: 7, traps: 19, loops: 0.12, checkpoints: 3, ball: 0.29, pull: 1.6 },
};
