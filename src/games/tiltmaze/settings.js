import { useGameSettings } from '@/core/settings';
export const CONTROLS = ['auto', 'tilt', 'touch'];
export const SENSITIVITIES = ['low', 'normal', 'high'];
/** Full tilt (degrees) per sensitivity. */
export const RANGE = { low: 35, normal: 25, high: 16 };
/** Tilt Maze settings, persisted under `riddles:tiltmaze:settings`. */
export const mazeSettings = useGameSettings('tiltmaze', {
    /** `auto`: tilt where the device has the sensor, else touch; `tilt`; `touch` (no motion). */
    control: 'auto',
    sensitivity: 'normal',
    /** A short vibration on hard wall hits, falls and the goal (where the device can). */
    vibration: true,
});
export const controlOf = (value) => (CONTROLS.includes(value) ? value : 'auto');
export const sensitivityOf = (value) => SENSITIVITIES.includes(value) ? value : 'normal';
