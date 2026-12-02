import { standardRoutes, tutorialRoute } from '../routes'

export const routes = [
  ...standardRoutes(
    'watersort',
    () => import('./WaterSortLobby.vue'),
    () => import('./WaterSortPlay.vue'),
  ),
  tutorialRoute('watersort', () => import('./WaterSortTutorial.vue')),
]
