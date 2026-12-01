/**
 * Persistence of Snake runs and records.
 *
 * - `snake:current:<variant>:v1` – the running game of a mode (saved after the first step)
 * - `snake:records:v1`           – the speed each mode's best score was reached with
 */
import { defineBestSpeeds } from '@/core/arcadeStore'
import { defineVariantSlots } from '@/core/saveSlot'

import { saveKey, VARIANTS, type Variant } from './index'
import { parseRun, type SnakeRun } from './logic/engine'
import { isSpeed } from './logic/types'

/** The running game of a mode. */
export const runSlot = defineVariantSlots<Variant, SnakeRun>(saveKey, parseRun)

export const loadRun = (variant: Variant): SnakeRun | null => runSlot(variant).load()

/** Speed of the best score per mode (the score itself is in the statistics). */
export const { bestSpeeds, recordBestSpeed } = defineBestSpeeds('snake:records:v1', VARIANTS, isSpeed)
