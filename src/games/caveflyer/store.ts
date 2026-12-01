/**
 * Persistence of Cave Flyer runs and records.
 *
 * - `caveflyer:current:<variant>:v3` – the running flight (saved on every pause and when leaving)
 * - `caveflyer:records:v1`           – the speed the best score was reached with
 */
import { defineBestSpeeds } from '@/core/arcadeStore'
import { defineVariantSlots } from '@/core/saveSlot'

import { saveKey, VARIANTS, type Variant } from './index'
import { parseRun, type FlyerRun } from './logic/engine'
import { isSpeed } from './logic/types'

/** The running flight of a mode. */
export const runSlot = defineVariantSlots<Variant, FlyerRun>(saveKey, parseRun)

export const loadRun = (variant: Variant): FlyerRun | null => runSlot(variant).load()

/** Speed of the best score per mode (the score itself is in the statistics). */
export const { bestSpeeds, recordBestSpeed } = defineBestSpeeds('caveflyer:records:v1', VARIANTS, isSpeed)
