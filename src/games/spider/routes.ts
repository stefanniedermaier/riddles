import { standardRoutes, tutorialRoute } from '../routes'

export const routes = [
  ...standardRoutes(
    'spider',
    () => import('./SpiderLobby.vue'),
    () => import('./SpiderPlay.vue'),
  ),
  tutorialRoute('spider', () => import('./SpiderTutorial.vue')),
]
