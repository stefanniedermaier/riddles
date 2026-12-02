import { standardRoutes, tutorialRoute } from '../routes'

export const routes = [
  ...standardRoutes(
    'tripeaks',
    () => import('./TriPeaksLobby.vue'),
    () => import('./TriPeaksPlay.vue'),
  ),
  tutorialRoute('tripeaks', () => import('./TriPeaksTutorial.vue')),
]
