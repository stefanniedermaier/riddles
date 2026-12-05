import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import AppBar from '@/components/AppBar.vue';
import AppButton from '@/components/AppButton.vue';
import AppIcon from '@/components/AppIcon.vue';
import GameArt from '@/components/GameArt.vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import GameOrderList from '@/components/GameOrderList.vue';
import GameSettingsPanel from '@/components/GameSettingsPanel.vue';
import SegmentedControl from '@/components/SegmentedControl.vue';
import { useDragScroll } from '@/core/dragScroll';
import { formatDate } from '@/core/format';
import { t } from '@/core/i18n';
import { ImportError, MAX_IMPORT_SIZE, clearAll, exportData, importData, parseExport, requestPersistentStorage, } from '@/core/storage';
import { showToast } from '@/core/toast';
import { applyUpdate, checkForUpdate } from '@/core/update';
import { markSeen, showAllNotes } from '@/core/whatsNew';
import { repoUrl } from '@/core/legal';
import { onRovingKey, rovingTabindex } from '@/core/rovingFocus';
import { visibleGames } from '@/games/layout';
import { hasSettings } from '@/games/settingsPanels';
const version = __APP_VERSION__;
/** Licence notices of the bundled third-party packages (generated at build time). */
const licensesUrl = `${import.meta.env.BASE_URL}licenses.txt`;
// --- Updates: check now and install right away ------------------------------
const checkingUpdate = ref(false);
async function updateApp() {
    if (checkingUpdate.value)
        return;
    checkingUpdate.value = true;
    const result = await checkForUpdate();
    checkingUpdate.value = false;
    if (result === 'available') {
        showToast(t('pwa.updating'));
        applyUpdate();
    }
    else if (result === 'current')
        showToast(t('pwa.upToDate'));
    else if (result === 'offline')
        showToast(t('pwa.offline'));
    else
        showToast(t('pwa.checkFailed'));
}
const localeOptions = computed(() => [
    { value: 'system', label: t('settings.languageSystem') },
    // Each language in its own name, marked up as that language for screen readers.
    { value: 'en', label: 'English', lang: 'en' },
    { value: 'de', label: 'Deutsch', lang: 'de' },
]);
const themeOptions = computed(() => [
    { value: 'system', label: t('settings.themeSystem') },
    { value: 'light', label: t('settings.themeLight') },
    { value: 'dark', label: t('settings.themeDark') },
]);
const motionOptions = computed(() => [
    { value: 'system', label: t('settings.motionSystem') },
    { value: 'full', label: t('settings.motionFull') },
    { value: 'reduced', label: t('settings.motionReduced') },
]);
// --- Game settings: pick a game, then change its options -------------------
const route = useRoute();
/** Shown games that have options (their own or the daily puzzle), in the player's order. */
const configurableGames = computed(() => visibleGames.value.filter((game) => hasSettings(game.id)).map((game) => ({ id: game.id })));
const selectedGame = ref(null);
const selectedIndex = computed(() => configurableGames.value.findIndex((game) => game.id === selectedGame.value));
/** Arrow keys, Home and End switch tabs (automatic activation, WAI-ARIA APG). */
function onTabKey(event) {
    const target = onRovingKey(event);
    const game = target === null ? undefined : configurableGames.value[target];
    if (game)
        selectedGame.value = game.id;
}
// Preselect the game from `?game=<id>` (deep link), otherwise the first one.
watch([configurableGames, () => route.query.game], ([list, requested]) => {
    const ids = list.map((game) => game.id);
    if (typeof requested === 'string' && ids.includes(requested)) {
        selectedGame.value = requested;
    }
    else if (!selectedGame.value || !ids.includes(selectedGame.value)) {
        selectedGame.value = ids[0] ?? null;
    }
}, { immediate: true });
// Keep the chosen game visible in the horizontally scrolling picker (without scrolling the
// page itself, so `scrollIntoView` is not used).
async function revealSelectedGame() {
    await nextTick();
    const tab = document.getElementById(`game-tab-${selectedGame.value}`);
    const picker = tab?.parentElement;
    if (!tab || !picker)
        return;
    picker.scrollLeft = tab.offsetLeft - picker.offsetLeft - (picker.clientWidth - tab.offsetWidth) / 2;
}
watch(selectedGame, revealSelectedGame);
/** The picker scrolls sideways; on desktop with the mouse wheel and by dragging. */
const pickerEl = ref(null);
useDragScroll(pickerEl);
onMounted(revealSelectedGame);
// --- Export ---------------------------------------------------------------
async function exportBackup() {
    // The player cares about their data: ask the browser not to evict it (no prompt at startup).
    void requestPersistentStorage();
    const file = exportData(version);
    const name = `riddles-backup-${file.exportedAt.slice(0, 10)}.json`;
    const blob = new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' });
    // On phones the share sheet is the most reliable way to save a file (especially iOS).
    const isTouch = window.matchMedia?.('(pointer: coarse)').matches;
    const shareFile = new File([blob], name, { type: 'application/json' });
    if (isTouch && navigator.canShare?.({ files: [shareFile] })) {
        try {
            await navigator.share({ files: [shareFile], title: name });
            return;
        }
        catch (error) {
            if (error instanceof DOMException && error.name === 'AbortError')
                return;
            // fall through to download
        }
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
// --- Import ---------------------------------------------------------------
const fileInput = ref(null);
const pendingImport = ref(null);
async function onFileChosen(event) {
    const input = event.target;
    const file = input.files?.[0];
    input.value = '';
    if (!file)
        return;
    if (file.size > MAX_IMPORT_SIZE) {
        showToast(t('settings.importFailed'));
        return;
    }
    try {
        pendingImport.value = parseExport(await file.text());
    }
    catch {
        showToast(t('settings.importFailed'));
    }
}
function confirmImport() {
    if (!pendingImport.value)
        return;
    try {
        importData(pendingImport.value);
    }
    catch (error) {
        pendingImport.value = null;
        showToast(t(error instanceof ImportError && error.message === 'storage-failed' ? 'settings.importNoSpace' : 'settings.importFailed'));
        return;
    }
    // The backup carries the version it was made with; its release notes are not news.
    markSeen();
    window.location.reload();
}
// --- Reset ----------------------------------------------------------------
const confirmReset = ref(false);
function resetAll() {
    clearAll();
    window.location.reload();
}
const __VLS_ctx = {};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
void __VLS_ctx, __VLS_components, __VLS_intrinsics, __VLS_directives;
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
const __VLS_dotValueBindings = () => ({
    settings: {},
    configurableGames: {},
    selectedGame: {},
    fileInput: {},
    confirmReset: {},
    updateAvailable: {},
    checkingUpdate: {},
    pendingImport: {},
});
const __VLS_template = () => {
    const { settings, configurableGames, selectedGame, fileInput, confirmReset, updateAvailable, checkingUpdate, pendingImport } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['game-picker']} */ ;
    /** @type {__VLS_StyleScopedClasses['game-picker']} */ ;
    /** @type {__VLS_StyleScopedClasses['game-picker']} */ ;
    /** @type {__VLS_StyleScopedClasses['drag-scrolling']} */ ;
    /** @type {__VLS_StyleScopedClasses['game-picker__item']} */ ;
    const __VLS_0 = AppBar;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('settings.title')),
        // @ts-ignore
        backTo: "/",
    }));
    const __VLS_2 = __VLS_1({
        title: (__VLS_unwrap(t, {})[0]('settings.title')),
        backTo: "/",
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    __VLS_asFunctionalElement1(__VLS_intrinsics.main, __VLS_intrinsics.main)({
        ...{ class: "page" },
    });
    /** @type {__VLS_StyleScopedClasses['page']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({
        ...{ class: "section-title" },
    });
    /** @type {__VLS_StyleScopedClasses['section-title']} */ ;
    (__VLS_unwrap(t, {})[0]('settings.general'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.section, __VLS_intrinsics.section)({
        ...{ class: "card group" },
    });
    /** @type {__VLS_StyleScopedClasses['card']} */ ;
    /** @type {__VLS_StyleScopedClasses['group']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "field" },
    });
    /** @type {__VLS_StyleScopedClasses['field']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "field__label" },
    });
    /** @type {__VLS_StyleScopedClasses['field__label']} */ ;
    (__VLS_unwrap(t, {})[0]('settings.language'));
    const __VLS_5 = SegmentedControl;
    // @ts-ignore
    const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new {}({
        // @ts-ignore
        modelValue: (settings.value.locale),
        // @ts-ignore
        options: (__VLS_unwrap(localeOptions, {})[0]),
        // @ts-ignore
        label: (__VLS_unwrap(t, {})[0]('settings.language')),
    }));
    const __VLS_7 = __VLS_6({
        modelValue: (settings.value.locale),
        options: (__VLS_unwrap(localeOptions, {})[0]),
        label: (__VLS_unwrap(t, {})[0]('settings.language')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_6));
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "field" },
    });
    /** @type {__VLS_StyleScopedClasses['field']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "field__label" },
    });
    /** @type {__VLS_StyleScopedClasses['field__label']} */ ;
    (__VLS_unwrap(t, {})[0]('settings.theme'));
    const __VLS_10 = SegmentedControl;
    // @ts-ignore
    const __VLS_11 = __VLS_asFunctionalComponent1(__VLS_10, new {}({
        // @ts-ignore
        modelValue: (settings.value.theme),
        // @ts-ignore
        options: (__VLS_unwrap(themeOptions, {})[0]),
        // @ts-ignore
        label: (__VLS_unwrap(t, {})[0]('settings.theme')),
    }));
    const __VLS_12 = __VLS_11({
        modelValue: (settings.value.theme),
        options: (__VLS_unwrap(themeOptions, {})[0]),
        label: (__VLS_unwrap(t, {})[0]('settings.theme')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_11));
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "field" },
    });
    /** @type {__VLS_StyleScopedClasses['field']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "field__label" },
    });
    /** @type {__VLS_StyleScopedClasses['field__label']} */ ;
    (__VLS_unwrap(t, {})[0]('settings.motion'));
    const __VLS_15 = SegmentedControl;
    // @ts-ignore
    const __VLS_16 = __VLS_asFunctionalComponent1(__VLS_15, new {}({
        // @ts-ignore
        modelValue: (settings.value.motion),
        // @ts-ignore
        options: (__VLS_unwrap(motionOptions, {})[0]),
        // @ts-ignore
        label: (__VLS_unwrap(t, {})[0]('settings.motion')),
    }));
    const __VLS_17 = __VLS_16({
        modelValue: (settings.value.motion),
        options: (__VLS_unwrap(motionOptions, {})[0]),
        label: (__VLS_unwrap(t, {})[0]('settings.motion')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_16));
    __VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({
        ...{ class: "section-title" },
    });
    /** @type {__VLS_StyleScopedClasses['section-title']} */ ;
    (__VLS_unwrap(t, {})[0]('settings.games'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.section, __VLS_intrinsics.section)({
        ...{ class: "card" },
    });
    /** @type {__VLS_StyleScopedClasses['card']} */ ;
    const __VLS_20 = GameOrderList;
    // @ts-ignore
    const __VLS_21 = __VLS_asFunctionalComponent1(__VLS_20, new {}({}));
    const __VLS_22 = __VLS_21({}, ...__VLS_functionalComponentArgsRest(__VLS_21));
    if (configurableGames.value.length) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({
            ...{ class: "section-title" },
        });
        /** @type {__VLS_StyleScopedClasses['section-title']} */ ;
        (__VLS_unwrap(t, {})[0]('settings.gameSettings'));
        __VLS_asFunctionalElement1(__VLS_intrinsics.section, __VLS_intrinsics.section)({
            ...{ class: "card" },
        });
        /** @type {__VLS_StyleScopedClasses['card']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
            ...{ class: "muted info game-settings__hint" },
        });
        /** @type {__VLS_StyleScopedClasses['muted']} */ ;
        /** @type {__VLS_StyleScopedClasses['info']} */ ;
        /** @type {__VLS_StyleScopedClasses['game-settings__hint']} */ ;
        (__VLS_unwrap(t, {})[0]('settings.gameSettingsHint'));
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ref: "pickerEl",
            ...{ class: "game-picker" },
            role: "tablist",
            'aria-label': (__VLS_unwrap(t, {})[0]('settings.gameSettings')),
        });
        /** @type {__VLS_StyleScopedClasses['game-picker']} */ ;
        const __VLS_25 = __VLS_tryAsConstant((configurableGames.value));
        for (const [game, index] of __VLS_vFor(__VLS_nonNull(__VLS_25))) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
                ...{ onClick: (...[$event]) => {
                        void $event;
                        if (!(configurableGames.value.length))
                            throw 0;
                        return (selectedGame.value = game.id);
                        // @ts-ignore
                        [t, t, t, t, t, t, t, t, t, t, t, t, settings, settings, settings, localeOptions, themeOptions, motionOptions, configurableGames, configurableGames, selectedGame,];
                    } },
                ...{ onKeydown: (onTabKey) },
                id: (`game-tab-${game.id}`),
                key: (game.id),
                type: "button",
                role: "tab",
                ...{ class: "game-picker__item" },
                ...{ class: ({ 'game-picker__item--active': selectedGame.value === game.id }) },
                'aria-selected': (selectedGame.value === game.id),
                tabindex: (__VLS_unwrap(rovingTabindex, {})[0](index, __VLS_unwrap(selectedIndex, {})[0])),
                'aria-controls': "game-settings-panel",
            });
            /** @type {__VLS_StyleScopedClasses['game-picker__item']} */ ;
            /** @type {__VLS_StyleScopedClasses['game-picker__item--active']} */ ;
            const __VLS_26 = GameArt;
            // @ts-ignore
            const __VLS_27 = __VLS_asFunctionalComponent1(__VLS_26, new {}({
                // @ts-ignore
                game: (game.id),
                // @ts-ignore
                ...{ class: "game-picker__art" },
            }));
            const __VLS_28 = __VLS_27({
                game: (game.id),
                ...{ class: "game-picker__art" },
            }, ...__VLS_functionalComponentArgsRest(__VLS_27));
            /** @type {__VLS_StyleScopedClasses['game-picker__art']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
            (__VLS_unwrap(t, {})[0](`${game.id}.name`));
            // @ts-ignore
            [t, selectedGame, selectedGame, rovingTabindex, selectedIndex,];
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            id: "game-settings-panel",
            role: "tabpanel",
            ...{ class: "game-settings__panel" },
            'aria-labelledby': (selectedGame.value ? `game-tab-${selectedGame.value}` : undefined),
        });
        /** @type {__VLS_StyleScopedClasses['game-settings__panel']} */ ;
        if (selectedGame.value) {
            const __VLS_31 = GameSettingsPanel;
            // @ts-ignore
            const __VLS_32 = __VLS_asFunctionalComponent1(__VLS_31, new {}({
                // @ts-ignore
                key: (selectedGame.value),
                // @ts-ignore
                game: (selectedGame.value),
            }));
            const __VLS_33 = __VLS_32({
                key: (selectedGame.value),
                game: (selectedGame.value),
            }, ...__VLS_functionalComponentArgsRest(__VLS_32));
        }
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({
        ...{ class: "section-title" },
    });
    /** @type {__VLS_StyleScopedClasses['section-title']} */ ;
    (__VLS_unwrap(t, {})[0]('settings.data'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.section, __VLS_intrinsics.section)({
        ...{ class: "card group" },
    });
    /** @type {__VLS_StyleScopedClasses['card']} */ ;
    /** @type {__VLS_StyleScopedClasses['group']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
        ...{ class: "muted info" },
    });
    /** @type {__VLS_StyleScopedClasses['muted']} */ ;
    /** @type {__VLS_StyleScopedClasses['info']} */ ;
    (__VLS_unwrap(t, {})[0]('settings.dataInfo'));
    let __VLS_36;
    /** @ts-ignore @type { | typeof __VLS_components.RouterLink | typeof __VLS_components.RouterLink} */
    RouterLink;
    // @ts-ignore
    const __VLS_37 = __VLS_asFunctionalComponent1(__VLS_36, new {}({
        // @ts-ignore
        to: "/privacy",
        // @ts-ignore
        ...{ class: "about__link" },
    }));
    const __VLS_38 = __VLS_37({
        to: "/privacy",
        ...{ class: "about__link" },
    }, ...__VLS_functionalComponentArgsRest(__VLS_37));
    /** @type {__VLS_StyleScopedClasses['about__link']} */ ;
    var __VLS_39;
    const { default: __VLS_41 } = __VLS_nonNull(__VLS_39.slots);
    const __VLS_42 = AppIcon;
    // @ts-ignore
    const __VLS_43 = __VLS_asFunctionalComponent1(__VLS_42, new {}({
        // @ts-ignore
        name: "lock",
        // @ts-ignore
        size: (16),
    }));
    const __VLS_44 = __VLS_43({
        name: "lock",
        size: (16),
    }, ...__VLS_functionalComponentArgsRest(__VLS_43));
    (__VLS_unwrap(t, {})[0]('privacy.link'));
    // @ts-ignore
    [t, t, t, selectedGame, selectedGame, selectedGame, selectedGame, selectedGame,];
    const __VLS_47 = AppButton || AppButton;
    // @ts-ignore
    const __VLS_48 = __VLS_asFunctionalComponent1(__VLS_47, new {}({
        // @ts-ignore
        ...{ 'onClick': {} },
        // @ts-ignore
        icon: "download",
        // @ts-ignore
        block: true,
    }));
    const __VLS_49 = __VLS_48({
        ...{ 'onClick': {} },
        icon: "download",
        block: true,
    }, ...__VLS_functionalComponentArgsRest(__VLS_48));
    let __VLS_52;
    const __VLS_53 = {
        /** @type {typeof __VLS_52.click} */
        onClick: (exportBackup),
    };
    void __VLS_53;
    var __VLS_50;
    var __VLS_51;
    const { default: __VLS_54 } = __VLS_nonNull(__VLS_50.slots);
    (__VLS_unwrap(t, {})[0]('settings.export'));
    // @ts-ignore
    [t,];
    const __VLS_55 = AppButton || AppButton;
    // @ts-ignore
    const __VLS_56 = __VLS_asFunctionalComponent1(__VLS_55, new {}({
        // @ts-ignore
        ...{ 'onClick': {} },
        // @ts-ignore
        icon: "upload",
        // @ts-ignore
        block: true,
    }));
    const __VLS_57 = __VLS_56({
        ...{ 'onClick': {} },
        icon: "upload",
        block: true,
    }, ...__VLS_functionalComponentArgsRest(__VLS_56));
    let __VLS_60;
    const __VLS_61 = {
        /** @type {typeof __VLS_60.click} */
        onClick: (...[$event]) => {
            void $event;
            return (fileInput.value?.click());
            // @ts-ignore
            [fileInput,];
        },
    };
    void __VLS_61;
    var __VLS_58;
    var __VLS_59;
    const { default: __VLS_62 } = __VLS_nonNull(__VLS_58.slots);
    (__VLS_unwrap(t, {})[0]('settings.import'));
    // @ts-ignore
    [t,];
    const __VLS_63 = AppButton || AppButton;
    // @ts-ignore
    const __VLS_64 = __VLS_asFunctionalComponent1(__VLS_63, new {}({
        // @ts-ignore
        ...{ 'onClick': {} },
        // @ts-ignore
        icon: "trash",
        // @ts-ignore
        variant: "danger",
        // @ts-ignore
        block: true,
    }));
    const __VLS_65 = __VLS_64({
        ...{ 'onClick': {} },
        icon: "trash",
        variant: "danger",
        block: true,
    }, ...__VLS_functionalComponentArgsRest(__VLS_64));
    let __VLS_68;
    const __VLS_69 = {
        /** @type {typeof __VLS_68.click} */
        onClick: (...[$event]) => {
            void $event;
            return (confirmReset.value = true);
            // @ts-ignore
            [confirmReset,];
        },
    };
    void __VLS_69;
    var __VLS_66;
    var __VLS_67;
    const { default: __VLS_70 } = __VLS_nonNull(__VLS_66.slots);
    (__VLS_unwrap(t, {})[0]('settings.reset'));
    // @ts-ignore
    [t,];
    __VLS_asFunctionalElement1(__VLS_intrinsics.input)({
        ...{ onChange: (onFileChosen) },
        ref: "fileInput",
        type: "file",
        accept: "application/json,.json",
        ...{ class: "visually-hidden" },
        tabindex: "-1",
        'aria-label': (__VLS_unwrap(t, {})[0]('settings.import')),
    });
    /** @type {__VLS_StyleScopedClasses['visually-hidden']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({
        ...{ class: "section-title" },
    });
    /** @type {__VLS_StyleScopedClasses['section-title']} */ ;
    (__VLS_unwrap(t, {})[0]('settings.about'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.section, __VLS_intrinsics.section)({
        ...{ class: "card group about" },
    });
    /** @type {__VLS_StyleScopedClasses['card']} */ ;
    /** @type {__VLS_StyleScopedClasses['group']} */ ;
    /** @type {__VLS_StyleScopedClasses['about']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({});
    (__VLS_unwrap(t, {})[0]('app.name'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "muted" },
    });
    /** @type {__VLS_StyleScopedClasses['muted']} */ ;
    (__VLS_unwrap(t, {})[0]('settings.version', { version: __VLS_unwrap(version, {})[0] }));
    const __VLS_71 = AppButton || AppButton;
    // @ts-ignore
    const __VLS_72 = __VLS_asFunctionalComponent1(__VLS_71, new {}({
        // @ts-ignore
        ...{ 'onClick': {} },
        // @ts-ignore
        icon: "restart",
        // @ts-ignore
        variant: (updateAvailable.value ? 'primary' : 'secondary'),
        // @ts-ignore
        block: true,
        // @ts-ignore
        disabled: (checkingUpdate.value),
    }));
    const __VLS_73 = __VLS_72({
        ...{ 'onClick': {} },
        icon: "restart",
        variant: (updateAvailable.value ? 'primary' : 'secondary'),
        block: true,
        disabled: (checkingUpdate.value),
    }, ...__VLS_functionalComponentArgsRest(__VLS_72));
    let __VLS_76;
    const __VLS_77 = {
        /** @type {typeof __VLS_76.click} */
        onClick: (updateApp),
    };
    void __VLS_77;
    var __VLS_74;
    var __VLS_75;
    const { default: __VLS_78 } = __VLS_nonNull(__VLS_74.slots);
    (checkingUpdate.value ? __VLS_unwrap(t, {})[0]('pwa.checking') : updateAvailable.value ? __VLS_unwrap(t, {})[0]('pwa.updateNow') : __VLS_unwrap(t, {})[0]('pwa.check'));
    // @ts-ignore
    [t, t, t, t, t, t, t, version, updateAvailable, updateAvailable, checkingUpdate, checkingUpdate,];
    const __VLS_79 = AppButton || AppButton;
    // @ts-ignore
    const __VLS_80 = __VLS_asFunctionalComponent1(__VLS_79, new {}({
        // @ts-ignore
        ...{ 'onClick': {} },
        // @ts-ignore
        icon: "info",
        // @ts-ignore
        block: true,
    }));
    const __VLS_81 = __VLS_80({
        ...{ 'onClick': {} },
        icon: "info",
        block: true,
    }, ...__VLS_functionalComponentArgsRest(__VLS_80));
    let __VLS_84;
    const __VLS_85 = {
        /** @type {typeof __VLS_84.click} */
        onClick: (__VLS_unwrap(showAllNotes, {})[0]),
    };
    void __VLS_85;
    var __VLS_82;
    var __VLS_83;
    const { default: __VLS_86 } = __VLS_nonNull(__VLS_82.slots);
    (__VLS_unwrap(t, {})[0]('whatsNew.show'));
    // @ts-ignore
    [t, showAllNotes,];
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
        ...{ class: "muted" },
    });
    /** @type {__VLS_StyleScopedClasses['muted']} */ ;
    (__VLS_unwrap(t, {})[0]('settings.license'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.a, __VLS_intrinsics.a)({
        href: (__VLS_unwrap(repoUrl, {})[0]),
        target: "_blank",
        rel: "noopener",
        ...{ class: "about__link" },
    });
    /** @type {__VLS_StyleScopedClasses['about__link']} */ ;
    (__VLS_unwrap(t, {})[0]('settings.source'));
    const __VLS_87 = AppIcon;
    // @ts-ignore
    const __VLS_88 = __VLS_asFunctionalComponent1(__VLS_87, new {}({
        // @ts-ignore
        name: "external",
        // @ts-ignore
        size: (16),
    }));
    const __VLS_89 = __VLS_88({
        name: "external",
        size: (16),
    }, ...__VLS_functionalComponentArgsRest(__VLS_88));
    __VLS_asFunctionalElement1(__VLS_intrinsics.a, __VLS_intrinsics.a)({
        href: (__VLS_unwrap(licensesUrl, {})[0]),
        target: "_blank",
        rel: "noopener",
        ...{ class: "about__link" },
    });
    /** @type {__VLS_StyleScopedClasses['about__link']} */ ;
    (__VLS_unwrap(t, {})[0]('settings.thirdParty'));
    let __VLS_92;
    /** @ts-ignore @type { | typeof __VLS_components.RouterLink | typeof __VLS_components.RouterLink} */
    RouterLink;
    // @ts-ignore
    const __VLS_93 = __VLS_asFunctionalComponent1(__VLS_92, new {}({
        // @ts-ignore
        to: "/imprint",
        // @ts-ignore
        ...{ class: "about__link" },
    }));
    const __VLS_94 = __VLS_93({
        to: "/imprint",
        ...{ class: "about__link" },
    }, ...__VLS_functionalComponentArgsRest(__VLS_93));
    /** @type {__VLS_StyleScopedClasses['about__link']} */ ;
    var __VLS_95;
    const { default: __VLS_97 } = __VLS_nonNull(__VLS_95.slots);
    (__VLS_unwrap(t, {})[0]('imprint.link'));
    // @ts-ignore
    [t, t, t, t, repoUrl, licensesUrl,];
    const __VLS_98 = ConfirmDialog;
    // @ts-ignore
    const __VLS_99 = __VLS_asFunctionalComponent1(__VLS_98, new {}({
        // @ts-ignore
        ...{ 'onConfirm': {} },
        // @ts-ignore
        ...{ 'onCancel': {} },
        // @ts-ignore
        open: (pendingImport.value !== null),
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('settings.import')),
        // @ts-ignore
        message: (
        // @ts-ignore
        __VLS_unwrap(t, {})[0]('settings.importConfirm', { date: pendingImport.value ? __VLS_unwrap(formatDate, {})[0](pendingImport.value.exportedAt) : '' })
        // @ts-ignore
        ),
        // @ts-ignore
        confirmLabel: (__VLS_unwrap(t, {})[0]('settings.import')),
        // @ts-ignore
        danger: true,
    }));
    const __VLS_100 = __VLS_99({
        ...{ 'onConfirm': {} },
        ...{ 'onCancel': {} },
        open: (pendingImport.value !== null),
        title: (__VLS_unwrap(t, {})[0]('settings.import')),
        message: (__VLS_unwrap(t, {})[0]('settings.importConfirm', { date: pendingImport.value ? __VLS_unwrap(formatDate, {})[0](pendingImport.value.exportedAt) : '' })),
        confirmLabel: (__VLS_unwrap(t, {})[0]('settings.import')),
        danger: true,
    }, ...__VLS_functionalComponentArgsRest(__VLS_99));
    let __VLS_103;
    const __VLS_104 = {
        /** @type {typeof __VLS_103.confirm} */
        onConfirm: (confirmImport),
    };
    void __VLS_104;
    const __VLS_105 = {
        /** @type {typeof __VLS_103.cancel} */
        onCancel: (...[$event]) => {
            void $event;
            return (pendingImport.value = null);
            // @ts-ignore
            [t, t, t, pendingImport, pendingImport, pendingImport, pendingImport, formatDate,];
        },
    };
    void __VLS_105;
    var __VLS_101;
    var __VLS_102;
    const __VLS_106 = ConfirmDialog;
    // @ts-ignore
    const __VLS_107 = __VLS_asFunctionalComponent1(__VLS_106, new {}({
        // @ts-ignore
        ...{ 'onConfirm': {} },
        // @ts-ignore
        ...{ 'onCancel': {} },
        // @ts-ignore
        open: (confirmReset.value),
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('settings.reset')),
        // @ts-ignore
        message: (__VLS_unwrap(t, {})[0]('settings.resetConfirm')),
        // @ts-ignore
        confirmLabel: (__VLS_unwrap(t, {})[0]('settings.reset')),
        // @ts-ignore
        danger: true,
    }));
    const __VLS_108 = __VLS_107({
        ...{ 'onConfirm': {} },
        ...{ 'onCancel': {} },
        open: (confirmReset.value),
        title: (__VLS_unwrap(t, {})[0]('settings.reset')),
        message: (__VLS_unwrap(t, {})[0]('settings.resetConfirm')),
        confirmLabel: (__VLS_unwrap(t, {})[0]('settings.reset')),
        danger: true,
    }, ...__VLS_functionalComponentArgsRest(__VLS_107));
    let __VLS_111;
    const __VLS_112 = {
        /** @type {typeof __VLS_111.confirm} */
        onConfirm: (resetAll),
    };
    void __VLS_112;
    const __VLS_113 = {
        /** @type {typeof __VLS_111.cancel} */
        onCancel: (...[$event]) => {
            void $event;
            return (confirmReset.value = false);
            // @ts-ignore
            [t, t, t, confirmReset, confirmReset,];
        },
    };
    void __VLS_113;
    var __VLS_109;
    var __VLS_110;
    // @ts-ignore
    [];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
