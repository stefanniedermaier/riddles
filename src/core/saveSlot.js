/**
 * A storage slot for one running game: key and validation in one place.
 *
 * Home ("Continue" badge), the lobby and the play view all ask the same slot, so a stored
 * value that is invalid or from an old schema counts as "no saved game" everywhere.
 */
import { has, load, remove, save } from './storage';
export function defineSaveSlot(key, isValid) {
    return defineParsedSlot(key, (raw) => (isValid(raw) ? raw : undefined));
}
/**
 * A slot whose stored value goes through `parse`: it returns the game (possibly normalised,
 * e.g. an older shape brought up to date) or `null` / `undefined` for "no valid game".
 */
export function defineParsedSlot(key, parse) {
    const read = () => load(key, null, (raw) => parse(raw) ?? undefined);
    return {
        key,
        load: read,
        save: (value) => save(key, value),
        clear: () => remove(key),
        exists: () => has(key) && read() !== null,
    };
}
/**
 * One slot per variant – the running game of each mode of an arcade game. The slots are
 * created on first use and then reused.
 */
export function defineVariantSlots(keyOf, parse) {
    const slots = new Map();
    return (variant) => {
        let slot = slots.get(variant);
        if (!slot) {
            slot = defineParsedSlot(keyOf(variant), (raw) => parse(raw, variant));
            slots.set(variant, slot);
        }
        return slot;
    };
}
