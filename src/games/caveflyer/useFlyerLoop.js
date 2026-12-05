/** The real-time loop of Cave Flyer: the shared fixed-step loop at the flight's step (`DT`). */
import { useFixedLoop } from '@/core/useFixedLoop';
import { DT } from './logic/engine';
export const useFlyerLoop = (options) => useFixedLoop({ ...options, dt: DT });
