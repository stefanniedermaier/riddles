import { standardRoutes, tutorialRoute } from '../routes'

export const routes = [
  ...standardRoutes(
    'links',
    () => import('./LinksLobby.vue'),
    () => import('./LinksPlay.vue'),
  ),
  tutorialRoute('links', () => import('./LinksTutorial.vue')),
]
