/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import AppBar from '@/components/AppBar.vue';
import GameBackdrop from '@/components/GameBackdrop.vue';
import AppButton from '@/components/AppButton.vue';
import PauseMenu from '@/components/PauseMenu.vue';
import AppDialog from '@/components/AppDialog.vue';
import AppIcon from '@/components/AppIcon.vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import HintPanel from '@/components/HintPanel.vue';
import LoadingOverlay from '@/components/LoadingOverlay.vue';
import ResultDialog from '@/components/ResultDialog.vue';
import { formatDuration } from '@/core/format';
import { t } from '@/core/i18n';
import { checkMessage } from '@/core/check';
import { showToast } from '@/core/toast';
import { describeHint } from './explain';
import { isMode, statVariant } from './logic/types';
import NumberPad from './NumberPad.vue';
import SudokuBoard from './SudokuBoard.vue';
import { useSudokuGame } from './useSudokuGame';
import SudokuRules from './SudokuRules.vue';
const { defineProps, } = {};
const props = defineProps();
const router = useRouter();
/** Mode requested by the route (`?mode=mini`, the `requestedMode` prop); classic otherwise. */
const routeMode = computed(() => (isMode(props.requestedMode) ? props.requestedMode : 'classic'));
const sudoku = useSudokuGame({ mode: () => routeMode.value, newGame: () => props.newGame, seed: () => props.seed });
const { game, status, mode, geo, notesMode, hint, result, showResult, stopwatch, digitCounts, canUndo, checkedWrong } = sudoku;
function check() {
    showToast(checkMessage(sudoku.check()));
}
const menuOpen = ref(false);
const confirm = ref(null);
const difficulty = computed(() => game.value?.puzzle.difficulty ?? 'easy');
const difficultyLabel = computed(() => {
    const label = t(`difficulty.${difficulty.value}`);
    return mode.value === 'mini' ? `${t('sudoku.modes.miniShort')} · ${label}` : label;
});
const timeLabel = computed(() => formatDuration(stopwatch.elapsedMs.value));
const hintView = computed(() => (hint.value ? describeHint(hint.value, geo.value.size) : null));
const hintAction = computed(() => {
    switch (hint.value?.kind) {
        case 'mistake':
            return t('sudoku.hint.eraseMistakes');
        case 'step':
        case 'reveal':
            return t('sudoku.hint.fillIn');
        default:
            return undefined;
    }
});
// --- start / resume -------------------------------------------------------
function startNew(level) {
    void sudoku.startNew(level);
}
// `?new=<difficulty>` (and `?seed=`) starts a game, otherwise the saved one is resumed.
sudoku.init();
// Pause the clock while a dialog covers the board.
const showRules = ref(false);
const overlayOpen = computed(() => menuOpen.value || showRules.value || confirm.value !== null);
watch(overlayOpen, (open) => {
    if (status.value !== 'playing')
        return;
    if (open)
        stopwatch.pause();
    else
        stopwatch.start();
});
// --- menu actions -----------------------------------------------------------
function openConfirm(kind) {
    menuOpen.value = false;
    confirm.value = kind;
}
function onConfirm() {
    const kind = confirm.value;
    confirm.value = null;
    if (kind === 'restart')
        sudoku.restart();
    else if (kind === 'new')
        startNew(difficulty.value);
}
function toLobby() {
    menuOpen.value = false;
    sudoku.goToMenu();
}
function toHome() {
    sudoku.goHome();
}
// --- keyboard (desktop) -----------------------------------------------------
function onKeydown(event) {
    if (status.value !== 'playing' || overlayOpen.value)
        return;
    if ((event.metaKey || event.ctrlKey) && !event.shiftKey && event.key.toLowerCase() === 'z') {
        sudoku.undo();
        event.preventDefault();
        return;
    }
    if (event.metaKey || event.ctrlKey || event.altKey)
        return;
    const key = event.key;
    let handled = true;
    if (/^[1-9]$/.test(key))
        sudoku.input(Number(key));
    else if (key === 'Backspace' || key === 'Delete' || key === '0')
        sudoku.erase();
    else if (key === 'ArrowUp')
        sudoku.moveSelection(-1, 0);
    else if (key === 'ArrowDown')
        sudoku.moveSelection(1, 0);
    else if (key === 'ArrowLeft')
        sudoku.moveSelection(0, -1);
    else if (key === 'ArrowRight')
        sudoku.moveSelection(0, 1);
    else if (key === 'n' || key === 'N')
        notesMode.value = !notesMode.value;
    else if (key === 'h' || key === 'H')
        sudoku.requestHint();
    else if (key === 'Escape' && hint.value)
        sudoku.closeHint();
    else
        handled = false;
    if (handled)
        event.preventDefault();
}
onMounted(() => window.addEventListener('keydown', onKeydown));
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown));
const resultRows = computed(() => result.value
    ? [
        { label: t('common.difficulty'), value: difficultyLabel.value },
        { label: t('common.time'), value: formatDuration(result.value.timeMs), highlight: result.value.newBest },
        { label: t('common.mistakes'), value: String(result.value.mistakes) },
        { label: t('common.hints'), value: String(result.value.hintsUsed) },
    ]
    : []);
const __VLS_ctx = {
    ...{},
    ...{},
    ...{},
};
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
void {};
const __VLS_dotValueBindings = () => ({
    game: {},
    status: {},
    showRules: {},
    menuOpen: {},
    sudokuSettings: {},
    hintView: {},
    sudoku: {},
    canUndo: {},
    notesMode: {},
    geo: {},
    confirm: {},
    showResult: {},
    result: {},
    router: {},
});
const __VLS_template = () => {
    const { game, status, showRules, menuOpen, sudokuSettings, hintView, sudoku, canUndo, notesMode, geo, confirm, showResult, result, router } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['tool']} */ ;
    /** @type {__VLS_StyleScopedClasses['tool']} */ ;
    const __VLS_0 = AppBar || AppBar;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        backTo: ({ name: 'sudoku' }),
    }));
    const __VLS_2 = __VLS_1({
        backTo: ({ name: 'sudoku' }),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    var __VLS_3;
    const { default: __VLS_5 } = __VLS_nonNull(__VLS_3.slots);
    {
        const { title: __VLS_6 } = __VLS_nonNull(__VLS_3.slots);
        __VLS_asFunctionalElement1(__VLS_intrinsics.h1, __VLS_intrinsics.h1)({
            ...{ class: "title" },
        });
        /** @type {__VLS_StyleScopedClasses['title']} */ ;
        (__VLS_unwrap(t, {})[0]('sudoku.name'));
        if (game.value) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                ...{ class: "title__level" },
            });
            /** @type {__VLS_StyleScopedClasses['title__level']} */ ;
            (__VLS_unwrap(difficultyLabel, {})[0]);
        }
        // @ts-ignore
        [t, game, difficultyLabel,];
    }
    {
        const { actions: __VLS_7 } = __VLS_nonNull(__VLS_3.slots);
        if (status.value === 'playing') {
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                ...{ class: "timer tabular" },
                'aria-label': (__VLS_unwrap(t, {})[0]('common.time')),
            });
            /** @type {__VLS_StyleScopedClasses['timer']} */ ;
            /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
            const __VLS_8 = AppIcon;
            // @ts-ignore
            const __VLS_9 = __VLS_asFunctionalComponent1(__VLS_8, new {}({
                // @ts-ignore
                name: "clock",
                // @ts-ignore
                size: (16),
            }));
            const __VLS_10 = __VLS_9({
                name: "clock",
                size: (16),
            }, ...__VLS_functionalComponentArgsRest(__VLS_9));
            (__VLS_unwrap(timeLabel, {})[0]);
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
            ...{ onClick: (...[$event]) => {
                    void $event;
                    return (showRules.value = true);
                    // @ts-ignore
                    [t, status, timeLabel, showRules,];
                } },
            type: "button",
            ...{ class: "icon-btn" },
            'aria-label': (__VLS_unwrap(t, {})[0]('common.rules')),
        });
        /** @type {__VLS_StyleScopedClasses['icon-btn']} */ ;
        const __VLS_13 = AppIcon;
        // @ts-ignore
        const __VLS_14 = __VLS_asFunctionalComponent1(__VLS_13, new {}({
            // @ts-ignore
            name: "info",
        }));
        const __VLS_15 = __VLS_14({
            name: "info",
        }, ...__VLS_functionalComponentArgsRest(__VLS_14));
        if (status.value === 'playing') {
            __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
                ...{ onClick: (...[$event]) => {
                        void $event;
                        if (!(status.value === 'playing'))
                            throw 0;
                        return (menuOpen.value = true);
                        // @ts-ignore
                        [t, status, menuOpen,];
                    } },
                type: "button",
                ...{ class: "icon-btn" },
                'aria-label': (__VLS_unwrap(t, {})[0]('common.menu')),
            });
            /** @type {__VLS_StyleScopedClasses['icon-btn']} */ ;
            const __VLS_18 = AppIcon;
            // @ts-ignore
            const __VLS_19 = __VLS_asFunctionalComponent1(__VLS_18, new {}({
                // @ts-ignore
                name: "menu",
            }));
            const __VLS_20 = __VLS_19({
                name: "menu",
            }, ...__VLS_functionalComponentArgsRest(__VLS_19));
        }
        // @ts-ignore
        [t,];
    }
    // @ts-ignore
    [];
    __VLS_asFunctionalElement1(__VLS_intrinsics.main, __VLS_intrinsics.main)({
        ...{ class: "page play" },
    });
    /** @type {__VLS_StyleScopedClasses['page']} */ ;
    /** @type {__VLS_StyleScopedClasses['play']} */ ;
    const __VLS_23 = GameBackdrop;
    // @ts-ignore
    const __VLS_24 = __VLS_asFunctionalComponent1(__VLS_23, new {}({
        // @ts-ignore
        game: "sudoku",
    }));
    const __VLS_25 = __VLS_24({
        game: "sudoku",
    }, ...__VLS_functionalComponentArgsRest(__VLS_24));
    if (status.value === 'loading') {
        const __VLS_28 = LoadingOverlay;
        // @ts-ignore
        const __VLS_29 = __VLS_asFunctionalComponent1(__VLS_28, new {}({
            // @ts-ignore
            label: (__VLS_unwrap(t, {})[0]('common.generating')),
        }));
        const __VLS_30 = __VLS_29({
            label: (__VLS_unwrap(t, {})[0]('common.generating')),
        }, ...__VLS_functionalComponentArgsRest(__VLS_29));
    }
    else if (game.value) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "board-wrap" },
        });
        /** @type {__VLS_StyleScopedClasses['board-wrap']} */ ;
        const __VLS_33 = SudokuBoard;
        // @ts-ignore
        const __VLS_34 = __VLS_asFunctionalComponent1(__VLS_33, new {}({
            // @ts-ignore
            ...{ 'onSelect': {} },
            // @ts-ignore
            givens: (game.value.puzzle.givens),
            // @ts-ignore
            values: (game.value.values),
            // @ts-ignore
            notes: (game.value.notes),
            // @ts-ignore
            selected: (game.value.selected),
            // @ts-ignore
            highlightPeers: (sudokuSettings.value.highlightPeers),
            // @ts-ignore
            highlightSameDigits: (sudokuSettings.value.highlightSameDigits),
            // @ts-ignore
            focusCells: (hintView.value?.focusCells),
            // @ts-ignore
            targetCell: (hintView.value?.targetCell),
            // @ts-ignore
            wrongCells: (hintView.value?.wrongCells ?? __VLS_unwrap(checkedWrong, {})[0]),
        }));
        const __VLS_35 = __VLS_34({
            ...{ 'onSelect': {} },
            givens: (game.value.puzzle.givens),
            values: (game.value.values),
            notes: (game.value.notes),
            selected: (game.value.selected),
            highlightPeers: (sudokuSettings.value.highlightPeers),
            highlightSameDigits: (sudokuSettings.value.highlightSameDigits),
            focusCells: (hintView.value?.focusCells),
            targetCell: (hintView.value?.targetCell),
            wrongCells: (hintView.value?.wrongCells ?? __VLS_unwrap(checkedWrong, {})[0]),
        }, ...__VLS_functionalComponentArgsRest(__VLS_34));
        let __VLS_38;
        const __VLS_39 = {
            /** @type {typeof __VLS_38.select} */
            onSelect: (sudoku.value.select),
        };
        void __VLS_39;
        var __VLS_36;
        var __VLS_37;
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "controls" },
        });
        /** @type {__VLS_StyleScopedClasses['controls']} */ ;
        if (hintView.value) {
            const __VLS_40 = HintPanel || HintPanel;
            // @ts-ignore
            const __VLS_41 = __VLS_asFunctionalComponent1(__VLS_40, new {}({
                // @ts-ignore
                ...{ 'onApply': {} },
                // @ts-ignore
                ...{ 'onClose': {} },
                // @ts-ignore
                title: (hintView.value.title),
                // @ts-ignore
                actionLabel: (__VLS_unwrap(hintAction, {})[0]),
            }));
            const __VLS_42 = __VLS_41({
                ...{ 'onApply': {} },
                ...{ 'onClose': {} },
                title: (hintView.value.title),
                actionLabel: (__VLS_unwrap(hintAction, {})[0]),
            }, ...__VLS_functionalComponentArgsRest(__VLS_41));
            let __VLS_45;
            const __VLS_46 = {
                /** @type {typeof __VLS_45.apply} */
                onApply: (sudoku.value.applyHint),
            };
            void __VLS_46;
            const __VLS_47 = {
                /** @type {typeof __VLS_45.close} */
                onClose: (sudoku.value.closeHint),
            };
            void __VLS_47;
            var __VLS_43;
            var __VLS_44;
            const { default: __VLS_48 } = __VLS_nonNull(__VLS_43.slots);
            const __VLS_49 = __VLS_tryAsConstant((hintView.value.lines));
            for (const [line, i] of __VLS_vFor(__VLS_nonNull(__VLS_49))) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
                    key: (i),
                });
                if (line.label) {
                    __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({});
                    (line.label);
                }
                (line.text);
                // @ts-ignore
                [t, game, game, game, game, game, status, sudokuSettings, sudokuSettings, hintView, hintView, hintView, hintView, hintView, hintView, checkedWrong, sudoku, sudoku, sudoku, hintAction,];
            }
            // @ts-ignore
            [];
        }
        else {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                ...{ class: "tools" },
            });
            /** @type {__VLS_StyleScopedClasses['tools']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
                ...{ onClick: (sudoku.value.undo) },
                type: "button",
                ...{ class: "tool" },
                disabled: (!canUndo.value),
            });
            /** @type {__VLS_StyleScopedClasses['tool']} */ ;
            const __VLS_50 = AppIcon;
            // @ts-ignore
            const __VLS_51 = __VLS_asFunctionalComponent1(__VLS_50, new {}({
                // @ts-ignore
                name: "undo",
                // @ts-ignore
                size: (22),
            }));
            const __VLS_52 = __VLS_51({
                name: "undo",
                size: (22),
            }, ...__VLS_functionalComponentArgsRest(__VLS_51));
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
            (__VLS_unwrap(t, {})[0]('sudoku.play.undo'));
            __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
                ...{ onClick: (...[$event]) => {
                        void $event;
                        if (!!(status.value === 'loading'))
                            throw 0;
                        if (!(game.value))
                            throw 0;
                        if (!!(hintView.value))
                            throw 0;
                        return (notesMode.value = !notesMode.value);
                        // @ts-ignore
                        [t, sudoku, canUndo, notesMode, notesMode,];
                    } },
                type: "button",
                ...{ class: "tool" },
                ...{ class: ({ 'tool--active': notesMode.value }) },
                'aria-pressed': (notesMode.value),
            });
            /** @type {__VLS_StyleScopedClasses['tool']} */ ;
            /** @type {__VLS_StyleScopedClasses['tool--active']} */ ;
            const __VLS_55 = AppIcon;
            // @ts-ignore
            const __VLS_56 = __VLS_asFunctionalComponent1(__VLS_55, new {}({
                // @ts-ignore
                name: "pencil",
                // @ts-ignore
                size: (22),
            }));
            const __VLS_57 = __VLS_56({
                name: "pencil",
                size: (22),
            }, ...__VLS_functionalComponentArgsRest(__VLS_56));
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
            (__VLS_unwrap(t, {})[0]('sudoku.play.notes'));
            __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
                ...{ onClick: (sudoku.value.erase) },
                type: "button",
                ...{ class: "tool" },
            });
            /** @type {__VLS_StyleScopedClasses['tool']} */ ;
            const __VLS_60 = AppIcon;
            // @ts-ignore
            const __VLS_61 = __VLS_asFunctionalComponent1(__VLS_60, new {}({
                // @ts-ignore
                name: "eraser",
                // @ts-ignore
                size: (22),
            }));
            const __VLS_62 = __VLS_61({
                name: "eraser",
                size: (22),
            }, ...__VLS_functionalComponentArgsRest(__VLS_61));
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
            (__VLS_unwrap(t, {})[0]('sudoku.play.erase'));
            if (!sudokuSettings.value.instantMistakes) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
                    ...{ onClick: (check) },
                    type: "button",
                    ...{ class: "tool" },
                    title: (__VLS_unwrap(t, {})[0]('common.check')),
                });
                /** @type {__VLS_StyleScopedClasses['tool']} */ ;
                const __VLS_65 = AppIcon;
                // @ts-ignore
                const __VLS_66 = __VLS_asFunctionalComponent1(__VLS_65, new {}({
                    // @ts-ignore
                    name: "inspect",
                    // @ts-ignore
                    size: (22),
                }));
                const __VLS_67 = __VLS_66({
                    name: "inspect",
                    size: (22),
                }, ...__VLS_functionalComponentArgsRest(__VLS_66));
                __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
                (__VLS_unwrap(t, {})[0]('common.checkShort'));
            }
            __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
                ...{ onClick: (sudoku.value.requestHint) },
                type: "button",
                ...{ class: "tool" },
            });
            /** @type {__VLS_StyleScopedClasses['tool']} */ ;
            const __VLS_70 = AppIcon;
            // @ts-ignore
            const __VLS_71 = __VLS_asFunctionalComponent1(__VLS_70, new {}({
                // @ts-ignore
                name: "hint",
                // @ts-ignore
                size: (22),
            }));
            const __VLS_72 = __VLS_71({
                name: "hint",
                size: (22),
            }, ...__VLS_functionalComponentArgsRest(__VLS_71));
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
            (__VLS_unwrap(t, {})[0]('sudoku.play.hint'));
            const __VLS_75 = NumberPad;
            // @ts-ignore
            const __VLS_76 = __VLS_asFunctionalComponent1(__VLS_75, new {}({
                // @ts-ignore
                ...{ 'onInput': {} },
                // @ts-ignore
                counts: (__VLS_unwrap(digitCounts, {})[0]),
                // @ts-ignore
                notesMode: (notesMode.value),
                // @ts-ignore
                size: (geo.value.size),
            }));
            const __VLS_77 = __VLS_76({
                ...{ 'onInput': {} },
                counts: (__VLS_unwrap(digitCounts, {})[0]),
                notesMode: (notesMode.value),
                size: (geo.value.size),
            }, ...__VLS_functionalComponentArgsRest(__VLS_76));
            let __VLS_80;
            const __VLS_81 = {
                /** @type {typeof __VLS_80.input} */
                onInput: (sudoku.value.input),
            };
            void __VLS_81;
            var __VLS_78;
            var __VLS_79;
        }
    }
    const __VLS_82 = PauseMenu || PauseMenu;
    // @ts-ignore
    const __VLS_83 = __VLS_asFunctionalComponent1(__VLS_82, new {}({
        // @ts-ignore
        ...{ 'onNew': {} },
        // @ts-ignore
        ...{ 'onQuit': {} },
        // @ts-ignore
        open: (menuOpen.value),
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('common.menu')),
        // @ts-ignore
        newIcon: "plus",
        // @ts-ignore
        quitLabel: (__VLS_unwrap(t, {})[0]('sudoku.play.backToLobby')),
    }));
    const __VLS_84 = __VLS_83({
        ...{ 'onNew': {} },
        ...{ 'onQuit': {} },
        open: (menuOpen.value),
        title: (__VLS_unwrap(t, {})[0]('common.menu')),
        newIcon: "plus",
        quitLabel: (__VLS_unwrap(t, {})[0]('sudoku.play.backToLobby')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_83));
    let __VLS_87;
    const __VLS_88 = {
        /** @type {typeof __VLS_87.new} */
        onNew: (...[$event]) => {
            void $event;
            return (openConfirm('new'));
            // @ts-ignore
            [t, t, t, t, t, t, t, menuOpen, sudokuSettings, sudoku, sudoku, sudoku, notesMode, notesMode, notesMode, digitCounts, geo,];
        },
    };
    void __VLS_88;
    const __VLS_89 = {
        /** @type {typeof __VLS_87.quit} */
        onQuit: (toLobby),
    };
    void __VLS_89;
    var __VLS_85;
    var __VLS_86;
    const { default: __VLS_90 } = __VLS_nonNull(__VLS_85.slots);
    const __VLS_91 = AppButton || AppButton;
    // @ts-ignore
    const __VLS_92 = __VLS_asFunctionalComponent1(__VLS_91, new {}({
        // @ts-ignore
        ...{ 'onClick': {} },
        // @ts-ignore
        icon: "restart",
        // @ts-ignore
        block: true,
    }));
    const __VLS_93 = __VLS_92({
        ...{ 'onClick': {} },
        icon: "restart",
        block: true,
    }, ...__VLS_functionalComponentArgsRest(__VLS_92));
    let __VLS_96;
    const __VLS_97 = {
        /** @type {typeof __VLS_96.click} */
        onClick: (...[$event]) => {
            void $event;
            return (openConfirm('restart'));
            // @ts-ignore
            [];
        },
    };
    void __VLS_97;
    var __VLS_94;
    var __VLS_95;
    const { default: __VLS_98 } = __VLS_nonNull(__VLS_94.slots);
    (__VLS_unwrap(t, {})[0]('sudoku.play.restart'));
    // @ts-ignore
    [t,];
    // @ts-ignore
    [];
    const __VLS_99 = ConfirmDialog;
    // @ts-ignore
    const __VLS_100 = __VLS_asFunctionalComponent1(__VLS_99, new {}({
        // @ts-ignore
        ...{ 'onConfirm': {} },
        // @ts-ignore
        ...{ 'onCancel': {} },
        // @ts-ignore
        open: (confirm.value !== null),
        // @ts-ignore
        message: (
        // @ts-ignore
        confirm.value === 'restart'
            // @ts-ignore
            ? __VLS_unwrap(t, {})[0]('sudoku.play.restartConfirm')
            // @ts-ignore
            : __VLS_unwrap(t, {})[0]('sudoku.play.newGameConfirm', { difficulty: __VLS_unwrap(difficultyLabel, {})[0] })
        // @ts-ignore
        ),
        // @ts-ignore
        confirmLabel: (confirm.value === 'restart' ? __VLS_unwrap(t, {})[0]('sudoku.play.restart') : __VLS_unwrap(t, {})[0]('common.newGame')),
    }));
    const __VLS_101 = __VLS_100({
        ...{ 'onConfirm': {} },
        ...{ 'onCancel': {} },
        open: (confirm.value !== null),
        message: (confirm.value === 'restart'
            ? __VLS_unwrap(t, {})[0]('sudoku.play.restartConfirm')
            : __VLS_unwrap(t, {})[0]('sudoku.play.newGameConfirm', { difficulty: __VLS_unwrap(difficultyLabel, {})[0] })),
        confirmLabel: (confirm.value === 'restart' ? __VLS_unwrap(t, {})[0]('sudoku.play.restart') : __VLS_unwrap(t, {})[0]('common.newGame')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_100));
    let __VLS_104;
    const __VLS_105 = {
        /** @type {typeof __VLS_104.confirm} */
        onConfirm: (onConfirm),
    };
    void __VLS_105;
    const __VLS_106 = {
        /** @type {typeof __VLS_104.cancel} */
        onCancel: (...[$event]) => {
            void $event;
            return (confirm.value = null);
            // @ts-ignore
            [t, t, t, t, difficultyLabel, confirm, confirm, confirm, confirm,];
        },
    };
    void __VLS_106;
    var __VLS_102;
    var __VLS_103;
    const __VLS_107 = ResultDialog || ResultDialog;
    // @ts-ignore
    const __VLS_108 = __VLS_asFunctionalComponent1(__VLS_107, new {}({
        // @ts-ignore
        onMenu: (toLobby),
        // @ts-ignore
        menuLabel: (__VLS_unwrap(t, {})[0]('sudoku.play.backToLobby')),
        // @ts-ignore
        onHome: (toHome),
        // @ts-ignore
        open: (showResult.value && result.value !== null),
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('common.solved')),
        // @ts-ignore
        share: (
        // @ts-ignore
        result.value && game.value
            // @ts-ignore
            ? {
                // @ts-ignore
                game: 'sudoku',
                // @ts-ignore
                variant: __VLS_unwrap(statVariant, {})[0](__VLS_unwrap(mode, {})[0], game.value.puzzle.difficulty),
                // @ts-ignore
                seed: game.value.puzzle.seed,
                // @ts-ignore
                result: __VLS_unwrap(formatDuration, {})[0](result.value.timeMs),
                // @ts-ignore
                kind: 'time',
                // @ts-ignore
                newBest: result.value.newBest,
                // @ts-ignore
            }
            // @ts-ignore
            : undefined
        // @ts-ignore
        ),
        // @ts-ignore
        subtitle: (__VLS_unwrap(t, {})[0]('sudoku.play.solvedSubtitle', { difficulty: __VLS_unwrap(difficultyLabel, {})[0] })),
        // @ts-ignore
        rows: (__VLS_unwrap(resultRows, {})[0]),
        // @ts-ignore
        badge: (result.value?.newBest ? __VLS_unwrap(t, {})[0]('common.newBest') : undefined),
    }));
    const __VLS_109 = __VLS_108({
        onMenu: (toLobby),
        menuLabel: (__VLS_unwrap(t, {})[0]('sudoku.play.backToLobby')),
        onHome: (toHome),
        open: (showResult.value && result.value !== null),
        title: (__VLS_unwrap(t, {})[0]('common.solved')),
        share: (result.value && game.value
            ? {
                game: 'sudoku',
                variant: __VLS_unwrap(statVariant, {})[0](__VLS_unwrap(mode, {})[0], game.value.puzzle.difficulty),
                seed: game.value.puzzle.seed,
                result: __VLS_unwrap(formatDuration, {})[0](result.value.timeMs),
                kind: 'time',
                newBest: result.value.newBest,
            }
            : undefined),
        subtitle: (__VLS_unwrap(t, {})[0]('sudoku.play.solvedSubtitle', { difficulty: __VLS_unwrap(difficultyLabel, {})[0] })),
        rows: (__VLS_unwrap(resultRows, {})[0]),
        badge: (result.value?.newBest ? __VLS_unwrap(t, {})[0]('common.newBest') : undefined),
    }, ...__VLS_functionalComponentArgsRest(__VLS_108));
    var __VLS_110;
    const { default: __VLS_112 } = __VLS_nonNull(__VLS_110.slots);
    {
        const { actions: __VLS_113 } = __VLS_nonNull(__VLS_110.slots);
        const __VLS_114 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_115 = __VLS_asFunctionalComponent1(__VLS_114, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            variant: "primary",
            // @ts-ignore
            icon: "plus",
            // @ts-ignore
            block: true,
        }));
        const __VLS_116 = __VLS_115({
            ...{ 'onClick': {} },
            variant: "primary",
            icon: "plus",
            block: true,
        }, ...__VLS_functionalComponentArgsRest(__VLS_115));
        let __VLS_119;
        const __VLS_120 = {
            /** @type {typeof __VLS_119.click} */
            onClick: (...[$event]) => {
                void $event;
                return (startNew(__VLS_unwrap(difficulty, {})[0]));
                // @ts-ignore
                [t, t, t, t, game, game, game, difficultyLabel, showResult, result, result, result, result, result, statVariant, mode, formatDuration, resultRows, difficulty,];
            },
        };
        void __VLS_120;
        var __VLS_117;
        var __VLS_118;
        const { default: __VLS_121 } = __VLS_nonNull(__VLS_117.slots);
        (__VLS_unwrap(t, {})[0]('common.newGame'));
        // @ts-ignore
        [t,];
        // @ts-ignore
        [];
    }
    // @ts-ignore
    [];
    const __VLS_122 = AppDialog || AppDialog;
    // @ts-ignore
    const __VLS_123 = __VLS_asFunctionalComponent1(__VLS_122, new {}({
        // @ts-ignore
        ...{ 'onClose': {} },
        // @ts-ignore
        open: (showRules.value),
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('sudoku.rules.title')),
    }));
    const __VLS_124 = __VLS_123({
        ...{ 'onClose': {} },
        open: (showRules.value),
        title: (__VLS_unwrap(t, {})[0]('sudoku.rules.title')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_123));
    let __VLS_127;
    const __VLS_128 = {
        /** @type {typeof __VLS_127.close} */
        onClose: (...[$event]) => {
            void $event;
            return (showRules.value = false);
            // @ts-ignore
            [t, showRules, showRules,];
        },
    };
    void __VLS_128;
    var __VLS_125;
    var __VLS_126;
    const { default: __VLS_129 } = __VLS_nonNull(__VLS_125.slots);
    const __VLS_130 = SudokuRules;
    // @ts-ignore
    const __VLS_131 = __VLS_asFunctionalComponent1(__VLS_130, new {}({
        // @ts-ignore
        mode: (__VLS_unwrap(mode, {})[0]),
    }));
    const __VLS_132 = __VLS_131({
        mode: (__VLS_unwrap(mode, {})[0]),
    }, ...__VLS_functionalComponentArgsRest(__VLS_131));
    {
        const { actions: __VLS_135 } = __VLS_nonNull(__VLS_125.slots);
        const __VLS_136 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_137 = __VLS_asFunctionalComponent1(__VLS_136, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            icon: "play",
            // @ts-ignore
            block: true,
        }));
        const __VLS_138 = __VLS_137({
            ...{ 'onClick': {} },
            icon: "play",
            block: true,
        }, ...__VLS_functionalComponentArgsRest(__VLS_137));
        let __VLS_141;
        const __VLS_142 = {
            /** @type {typeof __VLS_141.click} */
            onClick: (...[$event]) => {
                void $event;
                return (router.value.push({ name: 'sudoku-tutorial' }));
                // @ts-ignore
                [mode, router,];
            },
        };
        void __VLS_142;
        var __VLS_139;
        var __VLS_140;
        const { default: __VLS_143 } = __VLS_nonNull(__VLS_139.slots);
        (__VLS_unwrap(t, {})[0]('common.tutorial.start'));
        // @ts-ignore
        [t,];
        // @ts-ignore
        [];
    }
    // @ts-ignore
    [];
    // @ts-ignore
    [];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeProps: {},
});
export default {};
