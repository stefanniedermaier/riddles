import { standardRoutes, tutorialRoute } from '../routes'

export const routes = [
  ...standardRoutes(
    'blocks',
    () => import('./BlocksLobby.vue'),
    () => import('./BlocksPlay.vue'),
  ),
  tutorialRoute('blocks', () => import('./BlocksTutorial.vue')),
]
