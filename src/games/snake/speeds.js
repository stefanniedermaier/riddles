import { defineSpeedSetting } from '@/core/arcadeStore';
import { isSpeed, SPEEDS } from './logic/types';
import { snakeSettings } from './settings';
/** The speed options (settings view) and the speed of new runs as a typed model. */
export const { speedOptions, chosenSpeed } = defineSpeedSetting(snakeSettings, 'snake', SPEEDS, isSpeed, 'normal');
