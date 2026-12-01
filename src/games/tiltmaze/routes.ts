import { standardRoutes } from '../routes'

export const routes = standardRoutes(
  'tiltmaze',
  () => import('./MazeLobby.vue'),
  () => import('./MazePlay.vue'),
)
