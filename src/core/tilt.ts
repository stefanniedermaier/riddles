/**
 * The device's tilt as a game input (plan 27) – game independent.
 *
 * The browser reports the attitude with `deviceorientation` (`beta` = front/back, `gamma` =
 * left/right, in degrees). Those Euler angles jump at their limits (`gamma` at ±90°), so they
 * are turned into the **direction of gravity in the device's frame**, which is continuous in
 * every attitude. Calibration remembers that direction as "level" (nobody holds a phone flat);
 * a tilt is then gravity in a frame rotated so that the calibrated direction points straight
 * down – its x and y parts are the sines of the tilt to either side.
 *
 * Coordinates of a `Tilt`: the device's screen in its natural (portrait) orientation, x to the
 * right, y down, each −1 … 1 (full tilt = `rangeDeg`). `screenTilt` turns that into the
 * coordinates of what is on screen (screen rotation and a content turned by CSS).
 *
 * - iOS asks for permission (`requestTiltPermission`, only inside a tap);
 * - a device without the sensor often still has the event but never fires it (or fires it with
 *   `null`): `receiving` stays `false`, and the game falls back to another control.
 *
 * Sensor values are only kept in memory while a game runs – never stored or sent.
 */

export interface Tilt {
  x: number
  y: number
}

type Vec3 = [number, number, number]

const RAD = Math.PI / 180

/**
 * Direction of gravity ("down") in the device frame (x right, y to the top edge, z out of the
 * screen) for `beta` and `gamma` in degrees (W3C device orientation, Z-X'-Y'' angles).
 */
export function gravityOf(beta: number, gamma: number): Vec3 {
  const b = beta * RAD
  const g = gamma * RAD
  return [Math.sin(g) * Math.cos(b), -Math.sin(b), -Math.cos(g) * Math.cos(b)]
}

const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]

/**
 * `g` in a frame rotated (by the smallest rotation) so that `level` points straight down
 * (Rodrigues' formula). For `level` = straight down this is `g` itself.
 */
export function relativeTo(g: Vec3, level: Vec3): Vec3 {
  const down: Vec3 = [0, 0, -1]
  const axis = cross(level, down)
  const sin = Math.hypot(...axis)
  const cos = dot(level, down)
  if (sin < 1e-9) return cos > 0 ? g : [g[0], -g[1], -g[2]]
  const k: Vec3 = [axis[0] / sin, axis[1] / sin, axis[2] / sin]
  const kxg = cross(k, g)
  const kdg = dot(k, g)
  return [0, 1, 2].map((i) => g[i]! * cos + kxg[i]! * sin + k[i]! * kdg * (1 - cos)) as Vec3
}

/**
 * The tilt of `g` against `level`, in portrait screen coordinates (x right, y down), scaled so
 * that `rangeDeg` is a full tilt, inside the unit circle, with a dead zone around level.
 */
export function tiltOf(g: Vec3, level: Vec3, rangeDeg: number, deadZoneDeg = 1.5): Tilt {
  const r = relativeTo(g, level)
  const scale = Math.sin(rangeDeg * RAD)
  // Device y points to the top edge; screen y points down.
  let x = r[0] / scale
  let y = -r[1] / scale
  const m = Math.hypot(x, y)
  const dead = Math.sin(deadZoneDeg * RAD) / scale
  if (m <= dead) return { x: 0, y: 0 }
  const scaled = Math.min(1, (m - dead) / (1 - dead))
  x = (x / m) * scaled
  y = (y / m) * scaled
  return { x: x + 0, y: y + 0 }
}

/** Rotates a screen vector by `deg` (clockwise on screen, y down). */
export function rotate(v: Tilt, deg: number): Tilt {
  const a = (((deg % 360) + 360) % 360) * RAD
  const c = Math.round(Math.cos(a) * 1e12) / 1e12
  const s = Math.round(Math.sin(a) * 1e12) / 1e12
  return { x: v.x * c - v.y * s + 0, y: v.x * s + v.y * c + 0 }
}

/** The screen's rotation from the device's natural orientation (0, 90, 180, 270). */
export function screenAngle(): number {
  const angle =
    (typeof screen !== 'undefined' ? screen.orientation?.angle : undefined) ??
    (globalThis as { orientation?: number }).orientation ??
    0
  return ((Math.round(angle / 90) * 90) % 360 + 360) % 360
}

/**
 * A tilt in the coordinates of what is on screen: `screenDeg` is the screen's rotation
 * (`screenAngle`), `contentDeg` a clockwise CSS rotation of the content (0 or 90).
 */
export function screenTilt(device: Tilt, screenDeg: number, contentDeg = 0): Tilt {
  return rotate(device, -(screenDeg + contentDeg))
}

// --- Permission -----------------------------------------------------------------------------

type PermissionApi = { requestPermission?: () => Promise<'granted' | 'denied' | 'default'> }

function api(): PermissionApi | undefined {
  return typeof DeviceOrientationEvent === 'undefined' ? undefined : (DeviceOrientationEvent as unknown as PermissionApi)
}

export type TiltSupport = 'available' | 'needs-permission' | 'unavailable'

export function tiltSupport(): TiltSupport {
  const event = api()
  if (!event || typeof window === 'undefined' || !('ondeviceorientation' in window)) return 'unavailable'
  return typeof event.requestPermission === 'function' ? 'needs-permission' : 'available'
}

/** Asks for the sensor where the browser wants that (iOS). Call it inside a tap. */
export async function requestTiltPermission(): Promise<'granted' | 'denied' | 'unavailable'> {
  const support = tiltSupport()
  if (support === 'unavailable') return 'unavailable'
  if (support === 'available') return 'granted'
  try {
    return (await api()!.requestPermission!()) === 'granted' ? 'granted' : 'denied'
  } catch {
    return 'denied'
  }
}

// --- Sensor ---------------------------------------------------------------------------------

export interface TiltSensor {
  start(): void
  stop(): void
  /** The next reading becomes level. */
  calibrate(): void
  /** The current tilt (portrait device coordinates), or `null` before the first reading. */
  read(): Tilt | null
  /** Whether readings arrive. */
  readonly receiving: boolean
  /** Full tilt angle in degrees. */
  range: number
}

export interface TiltSensorOptions {
  range?: number
  /** Smoothing time constant (ms) of the low-pass filter. */
  smoothMs?: number
  /** Injectable for tests. */
  target?: Pick<EventTarget, 'addEventListener' | 'removeEventListener'>
  now?: () => number
}

export function createTiltSensor(options: TiltSensorOptions = {}): TiltSensor {
  const target = options.target ?? (typeof window !== 'undefined' ? window : undefined)
  const now = options.now ?? (() => performance.now())
  const smoothMs = options.smoothMs ?? 70
  let level: Vec3 | null = null
  let wantLevel = true
  let filtered: Vec3 | null = null
  let lastAt = 0
  let receiving = false
  let listening = false

  function onOrientation(event: Event): void {
    const { beta, gamma } = event as DeviceOrientationEvent
    if (typeof beta !== 'number' || typeof gamma !== 'number' || !Number.isFinite(beta) || !Number.isFinite(gamma)) return
    const g = gravityOf(beta, gamma)
    const at = now()
    if (!filtered) {
      filtered = g
    } else {
      const k = 1 - Math.exp(-Math.max(0, at - lastAt) / smoothMs)
      filtered = [0, 1, 2].map((i) => filtered![i]! + (g[i]! - filtered![i]!) * k) as Vec3
      const n = Math.hypot(...filtered)
      filtered = [filtered[0] / n, filtered[1] / n, filtered[2] / n]
    }
    lastAt = at
    receiving = true
    if (wantLevel) {
      level = filtered
      wantLevel = false
    }
  }

  const sensor: TiltSensor = {
    range: options.range ?? 25,
    start() {
      if (listening || !target) return
      listening = true
      target.addEventListener('deviceorientation', onOrientation)
    },
    stop() {
      if (!listening || !target) return
      listening = false
      target.removeEventListener('deviceorientation', onOrientation)
      filtered = null
    },
    calibrate() {
      if (filtered) level = filtered
      else wantLevel = true
    },
    read() {
      if (!filtered || !level) return null
      return tiltOf(filtered, level, sensor.range)
    },
    get receiving() {
      return receiving
    },
  }
  return sensor
}
