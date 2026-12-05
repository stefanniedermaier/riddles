import { gameModules } from './modules';
/** All games in default display order. */
export const games = gameModules.map((module) => module.descriptor);
export const gameRoutes = gameModules.flatMap((module) => module.routes);
export function getGame(id) {
    const game = games.find((candidate) => candidate.id === id);
    if (!game)
        throw new Error(`Unknown game ${id}`);
    return game;
}
