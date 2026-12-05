import { isDateKey } from './daily';
import { load, save } from './storage';
/** A seed for a link: base 36, at most 7 characters. */
export const encodeSeed = (seed) => (seed >>> 0).toString(36);
/** A seed from a link, or `undefined` when it is not one. */
export function decodeSeed(text) {
    if (typeof text !== 'string' || !/^[0-9a-z]{1,7}$/.test(text))
        return undefined;
    const seed = Number.parseInt(text, 36);
    return seed <= 0xffffffff ? seed : undefined;
}
const KEY = 'shared:origin:v1';
function isOrigin(raw) {
    const o = raw;
    return (typeof o === 'object' &&
        o !== null &&
        Number.isInteger(o.seed) &&
        typeof o.variant === 'string' &&
        (o.daily === undefined || isDateKey(o.daily)) &&
        (o.friend === undefined ||
            (typeof o.friend === 'object' &&
                o.friend !== null &&
                typeof o.friend.result === 'string' &&
                (o.friend.kind === undefined || o.friend.kind === 'time' || o.friend.kind === 'score') &&
                (o.friend.distance === undefined || (Number.isFinite(o.friend.distance) && o.friend.distance >= 0)))) &&
        (o.speed === undefined || typeof o.speed === 'string'));
}
function read() {
    return load(KEY, {}, (raw) => {
        if (typeof raw !== 'object' || raw === null || Array.isArray(raw))
            return undefined;
        return Object.fromEntries(Object.entries(raw).filter(([, origin]) => isOrigin(origin)));
    });
}
/** Remembers where the next game of `game` comes from. */
export function setOrigin(game, origin) {
    save(KEY, { ...read(), [game]: origin });
}
/** Where the game with `seed` came from (a link or the daily), or `null`. */
export function originOf(game, seed) {
    if (seed === undefined)
        return null;
    const origin = read()[game];
    return origin && origin.seed === seed ? origin : null;
}
/** Moves the origin to another seed (a card game turns the daily seed into its final, solvable deal). */
export function moveOrigin(game, from, to) {
    const origin = originOf(game, from);
    if (origin)
        setOrigin(game, { ...origin, seed: to });
}
