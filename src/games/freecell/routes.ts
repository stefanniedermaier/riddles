import { standardRoutes, tutorialRoute } from '../routes'

export const routes = [
  ...standardRoutes(
    'freecell',
    () => import('./FreeCellLobby.vue'),
    () => import('./FreeCellPlay.vue'),
  ),
  tutorialRoute('freecell', () => import('./FreeCellTutorial.vue')),
]
