import { computed } from 'vue'

import { t } from '@/core/i18n'
import { isSpeed, SPEEDS, type Speed } from './logic/types'
import { flyerSettings } from './settings'

/** The speed options (settings view and lobby). */
export const speedOptions = computed(() => SPEEDS.map((value) => ({ value, label: t(`caveflyer.speeds.${value}`) })))

/** Speed of new flights, as a typed model for `SegmentedControl`. */
export const chosenSpeed = computed<Speed>({
  get: () => (isSpeed(flyerSettings.value.speed) ? flyerSettings.value.speed : 'normal'),
  set: (speed) => {
    flyerSettings.value = { ...flyerSettings.value, speed }
  },
})
