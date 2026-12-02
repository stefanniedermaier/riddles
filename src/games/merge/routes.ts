import type { RouteRecordRaw } from 'vue-router'

import { keyedBy } from '../keyedView'
import { playProps, tutorialRoute } from '../routes'

export const routes: RouteRecordRaw[] = [
  {
    path: '/merge',
    name: 'merge',
    component: () => import('./MergeLobby.vue'),
  },
  {
    // New run: `?new=1`; without query the saved run of the variant is resumed.
    path: '/merge/play/:variant(small|classic|large)',
    props: playProps,
    name: 'merge-play',
    component: keyedBy('variant', () => import('./MergePlay.vue')),
  },
  tutorialRoute('merge', () => import('./MergeTutorial.vue')),
]
