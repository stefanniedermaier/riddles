import { standardRoutes, tutorialRoute } from '../routes'

export const routes = [
  ...standardRoutes(
    'nonogram',
    () => import('./NonogramLobby.vue'),
    () => import('./NonogramPlay.vue'),
  ),
  tutorialRoute('nonogram', () => import('./NonogramTutorial.vue')),
]
