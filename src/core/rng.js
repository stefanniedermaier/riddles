export function createRng(seed) {
    let state = seed >>> 0;
    const next = () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = state;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const int = (maxExclusive) => Math.floor(next() * maxExclusive);
    return {
        next,
        int,
        range: (min, maxInclusive) => min + int(maxInclusive - min + 1),
        chance: (p) => next() < p,
        pick: (items) => {
            if (items.length === 0)
                throw new Error('pick() on empty array');
            return items[int(items.length)];
        },
        shuffle: (items) => {
            for (let i = items.length - 1; i > 0; i--) {
                const j = int(i + 1);
                const tmp = items[i];
                items[i] = items[j];
                items[j] = tmp;
            }
            return items;
        },
        getState: () => state,
    };
}
/** Random element of a non-empty array, unseeded (decoration such as particles). */
export function pickRandom(items) {
    return items[Math.floor(Math.random() * items.length)];
}
/** A random 32-bit seed from the platform's cryptographic RNG. */
export function randomSeed() {
    const buffer = new Uint32Array(1);
    globalThis.crypto.getRandomValues(buffer);
    return buffer[0];
}
/**
 * Derives a well-mixed 32-bit seed from arbitrary parts,
 * e.g. `hashSeed('shapes-level', 12)` or `hashSeed(seed, attempt)`.
 */
export function hashSeed(...parts) {
    // FNV-1a over the joined string …
    let h = 0x811c9dc5;
    const text = parts.join('\u0000');
    for (let i = 0; i < text.length; i++) {
        h ^= text.charCodeAt(i);
        h = Math.imul(h, 0x01000193);
    }
    // … followed by the murmur3 finaliser for better avalanche.
    h ^= h >>> 16;
    h = Math.imul(h, 0x85ebca6b);
    h ^= h >>> 13;
    h = Math.imul(h, 0xc2b2ae35);
    h ^= h >>> 16;
    return h >>> 0;
}
