import { standardRoutes, tutorialRoute } from '../routes'

export const routes = [
  ...standardRoutes(
    'mines',
    () => import('./MinesLobby.vue'),
    () => import('./MinesPlay.vue'),
  ),
  tutorialRoute('mines', () => import('./MinesTutorial.vue')),
]
