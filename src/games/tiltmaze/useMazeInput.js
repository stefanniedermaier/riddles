import { computed, ref, watch } from 'vue';
import { isTypingTarget } from '@/core/input';
import { createTiltSensor, rotate, screenAngle, screenTilt, tiltSupport } from '@/core/tilt';
import { DT } from './logic/physics';
import { controlOf, mazeSettings, RANGE, sensitivityOf } from './settings';
/** Keyboard: how fast a held arrow key tilts fully (seconds). */
const KEY_RAMP_S = 0.15;
const KEY_DIRS = {
    ArrowLeft: { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 },
    ArrowUp: { x: 0, y: -1 },
    ArrowDown: { x: 0, y: 1 },
    a: { x: -1, y: 0 },
    d: { x: 1, y: 0 },
    w: { x: 0, y: -1 },
    s: { x: 0, y: 1 },
};
const keyOf = (event) => (event.key.length === 1 ? event.key.toLowerCase() : event.key);
/**
 * The controls of a maze (play view and tutorial): the tilt sensor where wanted and possible,
 * the touch stick (drag on the board) and held arrow keys, merged into one tilt per step.
 */
export function useMazeInput() {
    const control = computed(() => controlOf(mazeSettings.value.control));
    const coarsePointer = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
    /** Tilt where wanted and possible (`auto`: only on touch devices with the sensor event). */
    const useTilt = ref(control.value === 'tilt'
        ? tiltSupport() !== 'unavailable'
        : control.value === 'auto' && coarsePointer && tiltSupport() !== 'unavailable');
    watch(control, (value) => {
        useTilt.value = value !== 'touch' && tiltSupport() !== 'unavailable' && (value === 'tilt' || coarsePointer);
    });
    const sensor = createTiltSensor({ range: RANGE[sensitivityOf(mazeSettings.value.sensitivity)] });
    watch(() => mazeSettings.value.sensitivity, (value) => (sensor.range = RANGE[sensitivityOf(value)]));
    /** The board is drawn turned back on a phone whose screen turned to landscape (see `MazeField`). */
    const rotation = ref(0);
    let stickTilt = null;
    const keys = new Set();
    let keyTilt = { x: 0, y: 0 };
    /** Held arrow keys (screen directions, so they match what is seen on a turned board). */
    function updateKeyTilt() {
        let x = 0;
        let y = 0;
        for (const key of keys) {
            x += KEY_DIRS[key]?.x ?? 0;
            y += KEY_DIRS[key]?.y ?? 0;
        }
        const target = rotate({ x: Math.sign(x), y: Math.sign(y) }, -rotation.value);
        const k = Math.min(1, DT / KEY_RAMP_S);
        keyTilt = { x: keyTilt.x + (target.x - keyTilt.x) * k, y: keyTilt.y + (target.y - keyTilt.y) * k };
        if (Math.abs(keyTilt.x) < 1e-3 && Math.abs(keyTilt.y) < 1e-3)
            keyTilt = { x: 0, y: 0 };
        return keyTilt;
    }
    /** The tilt of this step: the stick first, then the keys, then the device. */
    function inputTilt() {
        const fromKeys = updateKeyTilt();
        if (stickTilt)
            return stickTilt;
        if (fromKeys.x || fromKeys.y)
            return fromKeys;
        if (useTilt.value) {
            const device = sensor.read();
            if (device)
                return screenTilt(device, screenAngle(), rotation.value);
        }
        return { x: 0, y: 0 };
    }
    /** The touch stick (`MazeField`'s `stick` event). */
    function setStick(tilt) {
        stickTilt = tilt;
    }
    /** The keys' tilt eases in from zero again (keys still held stay held). */
    function calmKeys() {
        keyTilt = { x: 0, y: 0 };
    }
    /** Forgets the stick and every held key (on pause). */
    function release() {
        stickTilt = null;
        keys.clear();
        calmKeys();
    }
    /**
     * A key press: a direction is held (`'move'`), Space or Enter outside a button starts
     * (`'start'`), P or Escape pauses (`'pause'`); handled keys do not scroll the page.
     */
    function keydown(event) {
        if (event.ctrlKey || event.metaKey || event.altKey || isTypingTarget(event.target))
            return null;
        const element = event.target instanceof Element ? event.target : null;
        const key = keyOf(event);
        if (key in KEY_DIRS) {
            event.preventDefault();
            keys.add(key);
            return 'move';
        }
        if ((key === ' ' || key === 'Enter') && !element?.closest('button, a')) {
            event.preventDefault();
            return 'start';
        }
        if (key === 'p' || key === 'Escape') {
            event.preventDefault();
            return 'pause';
        }
        return null;
    }
    function keyup(event) {
        keys.delete(keyOf(event));
    }
    return { useTilt, coarsePointer, sensor, rotation, inputTilt, setStick, calmKeys, release, keydown, keyup };
}
