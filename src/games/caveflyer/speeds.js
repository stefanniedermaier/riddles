import { defineSpeedSetting } from '@/core/arcadeStore';
import { isSpeed, SPEEDS } from './logic/types';
import { flyerSettings } from './settings';
/** The speed options (settings view) and the speed of new flights as a typed model. */
export const { speedOptions, chosenSpeed } = defineSpeedSetting(flyerSettings, 'caveflyer', SPEEDS, isSpeed, 'normal');
