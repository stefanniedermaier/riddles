import { computed } from 'vue'

import { defineSpeedSetting } from '@/core/arcadeStore'
import { t } from '@/core/i18n'
import { isSpeed, SPEEDS } from './logic/types'
import { AIM_LINES, bubblesSettings, CONTROLS, isAimLine, isControls, type AimLine, type Controls } from './settings'

/** The speed options of the time mode (settings view) and the speed of new time runs. */
export const { speedOptions, chosenSpeed } = defineSpeedSetting(bubblesSettings, 'bubbles', SPEEDS, isSpeed, 'normal')

export const aimLineOptions = computed(() => AIM_LINES.map((value) => ({ value, label: t(`bubbles.aimLines.${value}`) })))

export const chosenAimLine = computed<AimLine>({
  get: () => (isAimLine(bubblesSettings.value.aimLine) ? bubblesSettings.value.aimLine : 'target'),
  set: (aimLine) => {
    bubblesSettings.value = { ...bubblesSettings.value, aimLine }
  },
})

export const controlsOptions = computed(() => CONTROLS.map((value) => ({ value, label: t(`bubbles.controls.${value}`) })))

/** How to aim by touch, as a typed model for `SegmentedControl`. */
export const chosenControls = computed<Controls>({
  get: () => (isControls(bubblesSettings.value.controls) ? bubblesSettings.value.controls : 'below'),
  set: (controls) => {
    bubblesSettings.value = { ...bubblesSettings.value, controls }
  },
})
