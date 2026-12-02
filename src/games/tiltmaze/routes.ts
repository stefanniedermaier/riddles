import { standardRoutes, tutorialRoute } from '../routes'

export const routes = [
  ...standardRoutes(
    'tiltmaze',
    () => import('./MazeLobby.vue'),
    () => import('./MazePlay.vue'),
  ),
  tutorialRoute('tiltmaze', () => import('./MazeTutorial.vue')),
]
