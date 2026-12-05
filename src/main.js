import './styles/tokens.css';
import './styles/base.css';
import './styles/play.css';
import { createApp } from 'vue';
import App from './App.vue';
import { isFramed, showFramedNotice } from './core/framing';
import { installI18n } from './core/i18n';
import { runMigrations } from './core/migrations';
import { initWhatsNew } from './core/whatsNew';
import { installInstallPrompt } from './core/install';
import { installRipple } from './core/ripple';
import { installRouteFocus } from './core/routeFocus';
import { rewriteLegacyHash } from './core/site';
import { installStillness } from './core/stillness';
import { installTheme } from './core/theme';
import { games } from './games/registry';
import { createAppRouter } from './router';
// Inside another site's frame (clickjacking) the app does not start: only a link to open it.
if (isFramed())
    showFramedNotice(document.getElementById('app'));
else
    start();
function start() {
    // First, while the storage of a fresh install is still empty: release notes after an update.
    void initWhatsNew();
    // Convert data of older versions before any view reads it.
    runMigrations(games.flatMap((game) => (game.migrate ? [game.migrate] : [])));
    installTheme();
    // Starts loading the texts of the active language (a chunk of its own) right away.
    const texts = installI18n();
    installInstallPrompt();
    installRipple();
    installStillness();
    // Old hash links (`#/sudoku`) become paths before the router reads the address.
    rewriteLegacyHash();
    const router = createAppRouter();
    installRouteFocus(router);
    // Mount once the texts are there (from the service worker cache: no visible delay). Should
    // they fail to load, the app still mounts rather than staying blank.
    void texts
        .catch(() => undefined)
        .then(() => createApp(App).use(router).mount('#app'));
}
