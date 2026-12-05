/**
 * The state of a game – kept apart from the physics, so validating a stored game (Home, the
 * lobby) does not load the generator and the physics into the start bundle.
 */
import { isInt } from '@/core/guards';
import { isDifficulty } from './types';
const isNumber = (value) => typeof value === 'number' && Number.isFinite(value);
/** A stored run, validated (`null` if it is not one). */
export function parseRun(raw) {
    const r = raw;
    if (typeof r !== 'object' || r === null)
        return null;
    if (!isDifficulty(r.difficulty) || !isInt(r.seed) || r.seed < 0 || r.seed > 0xffffffff)
        return null;
    if (![r.x, r.y, r.vx, r.vy, r.holeX, r.holeY].every(isNumber))
        return null;
    if (![r.checkpoint, r.falls, r.ticks, r.falling].every(isInt))
        return null;
    if (typeof r.started !== 'boolean' || typeof r.won !== 'boolean')
        return null;
    if (r.ticks < 0 || r.falls < 0 || r.falling < 0 || r.checkpoint < -1)
        return null;
    return r;
}
