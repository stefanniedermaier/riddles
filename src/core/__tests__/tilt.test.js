import { afterEach, describe, expect, it, vi } from 'vitest';
import { createTiltSensor, gravityOf, relativeTo, requestTiltPermission, rotate, screenTilt, tiltOf, tiltSupport, } from '../tilt';
/** A vector rounded to 6 digits (and without −0), for exact comparisons. */
const r6 = (v) => ({ x: Math.round(v.x * 1e6) / 1e6 + 0, y: Math.round(v.y * 1e6) / 1e6 + 0 });
describe('gravityOf', () => {
    it('points out of the back of a phone lying flat', () => {
        const [x, y, z] = gravityOf(0, 0);
        expect(x).toBeCloseTo(0);
        expect(y).toBeCloseTo(0);
        expect(z).toBeCloseTo(-1);
    });
    it('points to the lower edge when the top is lifted, to the right edge when that is lowered', () => {
        expect(gravityOf(30, 0)[1]).toBeCloseTo(-0.5);
        expect(gravityOf(0, 30)[0]).toBeCloseTo(0.5);
    });
    it('is continuous where gamma wraps around (±90°)', () => {
        // The same attitude described in two ways.
        const a = gravityOf(170, -89.999);
        const b = gravityOf(10, 89.999);
        a.forEach((value, i) => expect(value).toBeCloseTo(b[i], 3));
    });
});
describe('relativeTo / tiltOf', () => {
    it('is level in the calibrated attitude, whatever it is', () => {
        for (const [beta, gamma] of [
            [0, 0],
            [35, 0],
            [20, -40],
            [-10, 60],
        ]) {
            const g = gravityOf(beta, gamma);
            const r = relativeTo(g, g);
            expect(r[2]).toBeCloseTo(-1);
            expect(r6(tiltOf(g, g, 25))).toEqual(r6({ x: 0, y: 0 }));
        }
    });
    it('maps lifting the top edge to "down" and lowering the right edge to "right"', () => {
        const level = gravityOf(30, 0);
        const forward = tiltOf(gravityOf(42, 0), level, 25);
        expect(forward.y).toBeGreaterThan(0.3);
        expect(Math.abs(forward.x)).toBeLessThan(1e-6);
        const right = tiltOf(gravityOf(30, 12), level, 25);
        expect(right.x).toBeGreaterThan(0.3);
    });
    it('has the same sensitivity in a held attitude as from flat', () => {
        const fromFlat = tiltOf(gravityOf(10, 0), gravityOf(0, 0), 25).y;
        const fromHeld = tiltOf(gravityOf(50, 0), gravityOf(40, 0), 25).y;
        expect(fromHeld).toBeCloseTo(fromFlat, 6);
    });
    it('reaches full tilt at the range and stays inside the unit circle', () => {
        expect(tiltOf(gravityOf(25, 0), gravityOf(0, 0), 25, 0).y).toBeCloseTo(1);
        const t = tiltOf(gravityOf(40, 40), gravityOf(0, 0), 25);
        expect(Math.hypot(t.x, t.y)).toBeCloseTo(1);
    });
    it('ignores a tiny tilt (dead zone)', () => {
        expect(r6(tiltOf(gravityOf(1, 0), gravityOf(0, 0), 25))).toEqual(r6({ x: 0, y: 0 }));
    });
});
describe('rotate / screenTilt', () => {
    it('rotates clockwise on screen', () => {
        expect(r6(rotate({ x: 1, y: 0 }, 90))).toEqual(r6({ x: 0, y: 1 }));
        expect(r6(rotate({ x: 0, y: 1 }, 90))).toEqual(r6({ x: -1, y: 0 }));
        expect(r6(rotate({ x: 1, y: 0 }, -90))).toEqual(r6({ x: 0, y: -1 }));
    });
    it('follows the screen rotation', () => {
        // Device bottom edge lowered (gravity towards the device's bottom).
        const towardsBottom = { x: 0, y: 1 };
        // Portrait: that is down on screen.
        expect(r6(screenTilt(towardsBottom, 0))).toEqual(r6({ x: 0, y: 1 }));
        // Turned left (landscape-primary, angle 90): the device's bottom is on the right.
        expect(r6(screenTilt(towardsBottom, 90))).toEqual(r6({ x: 1, y: 0 }));
        // Turned right (angle 270): the device's bottom is on the left.
        expect(r6(screenTilt(towardsBottom, 270))).toEqual(r6({ x: -1, y: 0 }));
        // Upside down.
        expect(r6(screenTilt(towardsBottom, 180))).toEqual(r6({ x: 0, y: -1 }));
    });
    it('a portrait screen with content turned by 90° behaves like a landscape screen', () => {
        for (const v of [
            { x: 1, y: 0 },
            { x: 0, y: 1 },
            { x: 0.3, y: -0.6 },
        ]) {
            expect(r6(screenTilt(v, 0, 90))).toEqual(r6(screenTilt(v, 90, 0)));
        }
    });
});
describe('createTiltSensor', () => {
    function setup() {
        const target = new EventTarget();
        let time = 0;
        const sensor = createTiltSensor({ target, now: () => time, smoothMs: 1, range: 25 });
        const send = (beta, gamma, dt = 100) => {
            time += dt;
            const event = new Event('deviceorientation');
            Object.assign(event, { beta, gamma });
            target.dispatchEvent(event);
        };
        return { sensor, send };
    }
    it('has no reading before the first event and ignores empty events', () => {
        const { sensor, send } = setup();
        sensor.start();
        expect(sensor.read()).toBeNull();
        send(null, null);
        expect(sensor.receiving).toBe(false);
        expect(sensor.read()).toBeNull();
    });
    it('takes the first reading as level and reports tilts against it', () => {
        const { sensor, send } = setup();
        sensor.start();
        send(35, 0);
        expect(sensor.receiving).toBe(true);
        expect(r6(sensor.read())).toEqual(r6({ x: 0, y: 0 }));
        send(45, 0);
        expect(sensor.read().y).toBeGreaterThan(0.3);
    });
    it('recalibrates to the current attitude', () => {
        const { sensor, send } = setup();
        sensor.start();
        send(0, 0);
        send(20, 10);
        expect(sensor.read().y).toBeGreaterThan(0.5);
        sensor.calibrate();
        expect(r6(sensor.read())).toEqual(r6({ x: 0, y: 0 }));
    });
    it('smooths sudden jumps', () => {
        const target = new EventTarget();
        let time = 0;
        const sensor = createTiltSensor({ target, now: () => time, smoothMs: 100 });
        sensor.start();
        const send = (beta) => {
            time += 16;
            target.dispatchEvent(Object.assign(new Event('deviceorientation'), { beta, gamma: 0 }));
        };
        send(0);
        send(20);
        const first = sensor.read().y;
        expect(first).toBeGreaterThan(0);
        expect(first).toBeLessThan(0.4);
    });
    it('stops listening', () => {
        const { sensor, send } = setup();
        sensor.start();
        send(0, 0);
        sensor.stop();
        send(20, 0);
        expect(sensor.read()).toBeNull();
    });
});
describe('permission', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });
    it('needs no permission where the browser does not ask (Android)', async () => {
        vi.stubGlobal('DeviceOrientationEvent', class {
        });
        Object.assign(window, { ondeviceorientation: null });
        expect(tiltSupport()).toBe('available');
        await expect(requestTiltPermission()).resolves.toBe('granted');
    });
    it('asks on iOS', async () => {
        const requestPermission = vi.fn().mockResolvedValue('granted');
        vi.stubGlobal('DeviceOrientationEvent', Object.assign(class {
        }, { requestPermission }));
        Object.assign(window, { ondeviceorientation: null });
        expect(tiltSupport()).toBe('needs-permission');
        await expect(requestTiltPermission()).resolves.toBe('granted');
        requestPermission.mockResolvedValue('denied');
        await expect(requestTiltPermission()).resolves.toBe('denied');
        requestPermission.mockRejectedValue(new Error('not in a gesture'));
        await expect(requestTiltPermission()).resolves.toBe('denied');
    });
    it('is unavailable without the event', async () => {
        vi.stubGlobal('DeviceOrientationEvent', undefined);
        expect(tiltSupport()).toBe('unavailable');
        await expect(requestTiltPermission()).resolves.toBe('unavailable');
    });
});
