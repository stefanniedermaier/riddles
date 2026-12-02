import { standardRoutes, tutorialRoute } from '../routes'

export const routes = [
  ...standardRoutes(
    'solitaire',
    () => import('./SolitaireLobby.vue'),
    () => import('./SolitairePlay.vue'),
  ),
  tutorialRoute('solitaire', () => import('./SolitaireTutorial.vue')),
]
