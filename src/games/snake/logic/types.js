/** Modes (statistics variants) and speeds of Snake. */
export const VARIANTS = ['classic', 'open', 'maze'];
/** `calm`: the snake only moves when the player gives a direction (one step per input). */
export const SPEEDS = ['slow', 'normal', 'fast', 'calm'];
export const DIRECTIONS = ['up', 'down', 'left', 'right'];
export const OPPOSITE = { up: 'down', down: 'up', left: 'right', right: 'left' };
export const isSpeed = (value) => SPEEDS.includes(value);
