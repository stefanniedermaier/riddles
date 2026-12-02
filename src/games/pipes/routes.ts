import { standardRoutes, tutorialRoute } from '../routes'

export const routes = [
  ...standardRoutes(
    'pipes',
    () => import('./PipesLobby.vue'),
    () => import('./PipesPlay.vue'),
  ),
  tutorialRoute('pipes', () => import('./PipesTutorial.vue')),
]
