/** Small type guards for validating persisted data. */

/** Whether `value` is an integer number (no `NaN`, `Infinity` or fraction). */
export const isInt = (value: unknown): value is number => Number.isInteger(value)

/** Whether `value` is an integer ≥ 0 (counters, indices). */
export const isNonNegativeInt = (value: unknown): value is number => isInt(value) && value >= 0
