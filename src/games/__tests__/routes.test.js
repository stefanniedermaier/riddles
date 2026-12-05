import { describe, expect, it } from 'vitest';
import { createMemoryHistory, createRouter } from 'vue-router';
import { gameRoutes } from '../registry';
import { guardNewGameLink, playProps } from '../routes';
const router = createRouter({ history: createMemoryHistory(), routes: gameRoutes });
describe('play route props', () => {
    it('passes the path params and `?new=` as `newGame`', () => {
        expect(playProps(router.resolve('/crowns/play?new=easy'))).toEqual({ newGame: 'easy' });
        expect(playProps(router.resolve('/crowns/play'))).toEqual({ newGame: undefined });
        expect(playProps(router.resolve('/merge/play/large?new=1'))).toEqual({ variant: 'large', newGame: '1' });
        // Repeated query values are not a variant.
        expect(playProps(router.resolve('/crowns/play?new=easy&new=hard')).newGame).toBeUndefined();
    });
    it('gives Sudoku its `?mode=` as `requestedMode`', () => {
        const play = gameRoutes.find((r) => r.name === 'sudoku-play');
        const props = play.props;
        expect(props(router.resolve('/sudoku/play?new=easy&mode=mini'))).toEqual({
            newGame: 'easy',
            requestedMode: 'mini',
        });
    });
    it('every play view gets its route values as props', () => {
        for (const route of gameRoutes.filter((r) => String(r.name).endsWith('-play'))) {
            expect({ name: route.name, props: typeof route.props }).toEqual({ name: route.name, props: 'function' });
        }
    });
});
describe('new-game links from outside', () => {
    const guarded = () => {
        const app = createRouter({ history: createMemoryHistory(), routes: [{ path: '/', component: {} }, ...gameRoutes] });
        app.beforeEach((to, from) => guardNewGameLink(to, from));
        return app;
    };
    it('lead to the lobby when they open the app', async () => {
        const app = guarded();
        await app.push('/sudoku/play?new=easy&seed=abc&daily=2026-11-30');
        expect(app.currentRoute.value.name).toBe('sudoku');
        expect(app.currentRoute.value.query).toEqual({});
        const arcade = guarded();
        await arcade.push('/snake/play/classic?new=1');
        expect(arcade.currentRoute.value.name).toBe('snake');
    });
    it('start a new game within the app, and resuming is never redirected', async () => {
        const app = guarded();
        await app.push('/');
        await app.push('/sudoku/play?new=easy');
        expect(app.currentRoute.value.name).toBe('sudoku-play');
        expect(app.currentRoute.value.query.new).toBe('easy');
        const resume = guarded();
        await resume.push('/sudoku/play');
        expect(resume.currentRoute.value.name).toBe('sudoku-play');
    });
});
