import { standardRoutes, tutorialRoute } from '../routes'

export const routes = [
  ...standardRoutes(
    'codebreaker',
    () => import('./CodeBreakerLobby.vue'),
    () => import('./CodeBreakerPlay.vue'),
  ),
  tutorialRoute('codebreaker', () => import('./CodeBreakerTutorial.vue')),
]
