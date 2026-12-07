import { standardRoutes, tutorialRoute } from '../routes'

export const routes = [
  ...standardRoutes(
    'crates',
    () => import('./CratesLobby.vue'),
    () => import('./CratesPlay.vue'),
  ),
  tutorialRoute('crates', () => import('./CratesTutorial.vue')),
]
