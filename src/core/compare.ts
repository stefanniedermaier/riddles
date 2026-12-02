/**
 * Comparators for `Array.prototype.sort`.
 *
 * `compareCodeUnits` orders strings by their UTF-16 code units – what `sort()` without a
 * comparator does, but stated on purpose. It is the right order for keys that must not depend
 * on the language (canonical positions in the solvers, storage keys, `YYYY-MM-DD` dates) and
 * much faster than `localeCompare`.
 */
export const compareCodeUnits = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0)
