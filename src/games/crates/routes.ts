import { playProps, queryString, standardRoutes, tutorialRoute } from '../routes'

export const routes = [
  ...standardRoutes(
    'crates',
    () => import('./CratesLobby.vue'),
    () => import('./CratesPlay.vue'),
    // `?mode=exit` picks the *Way out* rooms.
    (route) => ({ ...playProps(route), requestedMode: queryString(route.query.mode) }),
  ),
  tutorialRoute('crates', () => import('./CratesTutorial.vue')),
]
