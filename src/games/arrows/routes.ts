import { standardRoutes, tutorialRoute } from '../routes'

export const routes = [
  ...standardRoutes(
    'arrows',
    () => import('./ArrowsLobby.vue'),
    () => import('./ArrowsPlay.vue'),
  ),
  tutorialRoute('arrows', () => import('./ArrowsTutorial.vue')),
]
