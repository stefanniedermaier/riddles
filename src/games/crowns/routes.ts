import { standardRoutes, tutorialRoute } from '../routes'

export const routes = [
  ...standardRoutes(
    'crowns',
    () => import('./CrownsLobby.vue'),
    () => import('./CrownsPlay.vue'),
  ),
  tutorialRoute('crowns', () => import('./CrownsTutorial.vue')),
]
