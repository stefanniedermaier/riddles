import type { RouteRecordRaw } from 'vue-router'

import { keyedBy } from '../keyedView'
import { playProps } from '../routes'

export const routes: RouteRecordRaw[] = [
  {
    path: '/caveflyer',
    name: 'caveflyer',
    component: () => import('./FlyerLobby.vue'),
  },
  {
    // New flight: `?new=1`; without query the saved flight is resumed.
    path: '/caveflyer/play/:variant(endless|dark)',
    props: playProps,
    name: 'caveflyer-play',
    component: keyedBy('variant', () => import('./FlyerPlay.vue')),
  },
]
