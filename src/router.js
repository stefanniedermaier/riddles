import { createRouter, createWebHistory } from 'vue-router';
import { routerBase } from '@/core/site';
import { gameRoutes } from '@/games/registry';
import { guardNewGameLink } from '@/games/routes';
import HomeView from '@/views/HomeView.vue';
// Real paths (one address per page for search engines). Every public page exists as a
// prerendered file (`scripts/prerender.mjs`); other paths reach the app through 404.html
// or, once installed, the service worker. German pages run under `/de/`.
export function createAppRouter() {
    const router = createRouter({
        history: createWebHistory(routerBase(window.location.pathname)),
        routes: [
            { path: '/', name: 'home', component: HomeView },
            { path: '/settings', name: 'settings', component: () => import('@/views/SettingsView.vue') },
            { path: '/stats', name: 'stats', component: () => import('@/views/StatsView.vue') },
            { path: '/privacy', name: 'privacy', component: () => import('@/views/PrivacyView.vue') },
            { path: '/imprint', name: 'imprint', component: () => import('@/views/ImprintView.vue') },
            ...gameRoutes,
            {
                path: '/:pathMatch(.*)*',
                name: 'not-found',
                component: () => import('@/views/NotFoundView.vue'),
            },
        ],
        scrollBehavior: () => ({ top: 0 }),
    });
    // A link from outside never discards a saved game (`?new=` only works within the app).
    router.beforeEach((to, from) => guardNewGameLink(to, from));
    return router;
}
