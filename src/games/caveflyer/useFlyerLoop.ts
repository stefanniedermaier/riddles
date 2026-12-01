/** The real-time loop of Cave Flyer: the shared fixed-step loop at the flight's step (`DT`). */
import { useFixedLoop, type FixedLoopOptions } from '@/core/useFixedLoop'

import { DT } from './logic/engine'

export type FlyerLoopOptions = Omit<FixedLoopOptions, 'dt'>

export const useFlyerLoop = (options: FlyerLoopOptions) => useFixedLoop({ ...options, dt: DT })
