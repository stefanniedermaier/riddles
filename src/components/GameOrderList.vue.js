/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, nextTick, onBeforeUnmount, ref } from 'vue';
import { t } from '@/core/i18n';
import { gameLayout, moveGame, orderedGames, setGameEnabled, visibleGames } from '@/games/layout';
import AppIcon from './AppIcon.vue';
import GameArt from './GameArt.vue';
import SwitchControl from './SwitchControl.vue';
/**
 * Settings list to enable/disable games and change their order by drag & drop
 * (pointer events on the handle – mouse and touch), with the up/down buttons of each row
 * (no dragging needed, WCAG 2.5.7) or with the arrow keys on the handle.
 *
 * Shown games are listed (and sorted) on top; hidden games move to a second list in a
 * collapsible section below – that keeps the list short. A hidden game keeps its place in
 * the stored order, so showing it again puts it back where it was.
 *
 * The list is taller than many screens: while dragging, the page scrolls by itself when the
 * pointer nears the top or bottom edge, and scrolling with the mouse wheel keeps the row
 * under the pointer (and reorders it).
 */
const listComponent = ref(null);
/** The rendered <ul> of the TransitionGroup. */
const listEl = () => listComponent.value?.$el ?? null;
const announcement = ref('');
const enabledCount = computed(() => gameLayout.value.order.length - gameLayout.value.disabled.length);
const isEnabled = (id) => !gameLayout.value.disabled.includes(id);
const shownIds = computed(() => visibleGames.value.map((game) => game.id));
const hiddenGames = computed(() => orderedGames.value.filter((game) => !isEnabled(game.id)));
/** Position of a game among the shown games (the sortable list). */
const slotOf = (id) => shownIds.value.indexOf(id);
/** Moves a shown game to a slot of the shown list (hidden games keep their places). */
function moveToSlot(id, slot) {
    const other = shownIds.value[slot];
    if (other === undefined || other === id)
        return;
    moveGame(id, gameLayout.value.order.indexOf(other));
}
function announce(id) {
    announcement.value = t('settings.gameMoved', {
        game: t(`${id}.name`),
        position: slotOf(id) + 1,
    });
}
const drag = ref(null);
/** Vertical offset of the dragged row relative to its current slot. */
const dragOffset = ref(0);
/** Last pointer position during a drag (the page may scroll without the pointer moving). */
let pointerY = 0;
let autoScrollFrame = 0;
/** A pointer this close to the top/bottom edge (px) scrolls the page – faster nearer the edge. */
const EDGE = 72;
const MAX_SPEED = 18;
function slotTop(index) {
    const el = listEl();
    if (!el || !drag.value)
        return 0;
    return el.getBoundingClientRect().top + index * drag.value.rowHeight;
}
function onHandleDown(event, id) {
    if (event.pointerType === 'mouse' && event.button !== 0)
        return;
    const el = listEl();
    if (!el)
        return;
    const handle = event.currentTarget;
    const row = handle.closest('[data-game]');
    if (!row)
        return;
    // Listen on window rather than relying on pointer capture: reordering moves the row (and
    // with it the handle) in the DOM, which would drop the capture mid-drag.
    window.addEventListener('pointermove', onHandleMove);
    window.addEventListener('pointerup', onHandleUp);
    window.addEventListener('pointercancel', onHandleUp);
    window.addEventListener('scroll', updateDrag, { passive: true });
    event.preventDefault();
    pointerY = event.clientY;
    drag.value = {
        id,
        pointerId: event.pointerId,
        grabOffset: event.clientY - row.getBoundingClientRect().top,
        rowHeight: row.getBoundingClientRect().height,
        startIndex: slotOf(id),
    };
    dragOffset.value = 0;
    autoScrollFrame = requestAnimationFrame(autoScroll);
}
function onHandleMove(event) {
    const current = drag.value;
    if (!current || event.pointerId !== current.pointerId)
        return;
    pointerY = event.clientY;
    updateDrag();
}
/** Moves the dragged row to the pointer (after a pointer move or a scroll of the page). */
function updateDrag() {
    const current = drag.value;
    if (!current)
        return;
    const count = shownIds.value.length;
    const rowTop = pointerY - current.grabOffset;
    const listTop = slotTop(0);
    // The slot whose centre the dragged row's centre is closest to.
    const target = Math.max(0, Math.min(count - 1, Math.round((rowTop - listTop) / current.rowHeight)));
    if (target !== slotOf(current.id))
        moveToSlot(current.id, target);
    dragOffset.value = rowTop - slotTop(slotOf(current.id));
}
/** Scrolls the page while the pointer is held near the top or bottom edge of the window. */
function autoScroll() {
    if (!drag.value)
        return;
    const fromBottom = window.innerHeight - pointerY;
    let speed = 0;
    if (pointerY < EDGE)
        speed = -MAX_SPEED * (1 - Math.max(0, pointerY) / EDGE);
    else if (fromBottom < EDGE)
        speed = MAX_SPEED * (1 - Math.max(0, fromBottom) / EDGE);
    if (speed !== 0)
        window.scrollBy(0, speed);
    autoScrollFrame = requestAnimationFrame(autoScroll);
}
function stopListening() {
    window.removeEventListener('pointermove', onHandleMove);
    window.removeEventListener('pointerup', onHandleUp);
    window.removeEventListener('pointercancel', onHandleUp);
    window.removeEventListener('scroll', updateDrag);
    cancelAnimationFrame(autoScrollFrame);
}
function onHandleUp(event) {
    const current = drag.value;
    if (!current || event.pointerId !== current.pointerId)
        return;
    stopListening();
    drag.value = null;
    dragOffset.value = 0;
    if (slotOf(current.id) !== current.startIndex)
        announce(current.id);
}
// --- Keyboard --------------------------------------------------------------------
async function onHandleKey(event, id) {
    const delta = event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0;
    if (delta === 0)
        return;
    event.preventDefault();
    const target = slotOf(id) + delta;
    if (target < 0 || target >= shownIds.value.length)
        return;
    moveToSlot(id, target);
    announce(id);
    await nextTick();
    listEl()?.querySelector(`[data-game="${id}"] .order__handle`)?.focus();
}
/** The up/down buttons: one step, announced; focus stays on a usable button of the row. */
async function moveBy(id, delta) {
    const target = slotOf(id) + delta;
    if (target < 0 || target >= shownIds.value.length)
        return;
    moveToSlot(id, target);
    announce(id);
    await nextTick();
    const row = listEl()?.querySelector(`[data-game="${id}"]`);
    const atEdge = delta < 0 ? slotOf(id) === 0 : slotOf(id) === shownIds.value.length - 1;
    const keep = delta < 0 ? '.order__step--up' : '.order__step--down';
    const other = delta < 0 ? '.order__step--down' : '.order__step--up';
    row?.querySelector(atEdge ? other : keep)?.focus();
}
onBeforeUnmount(stopListening);
function rowStyle(id) {
    if (drag.value?.id !== id)
        return undefined;
    return { transform: `translateY(${dragOffset.value}px)` };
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
const __VLS_dotValueBindings = () => ({
    drag: {},
    shownIds: {},
    hiddenGames: {},
});
const __VLS_template = () => {
    const { drag, shownIds, hiddenGames } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['order__row']} */ ;
    /** @type {__VLS_StyleScopedClasses['order__row']} */ ;
    /** @type {__VLS_StyleScopedClasses['order__row--off']} */ ;
    /** @type {__VLS_StyleScopedClasses['order__hidden-summary']} */ ;
    /** @type {__VLS_StyleScopedClasses['order__hidden']} */ ;
    /** @type {__VLS_StyleScopedClasses['order__hidden-chevron']} */ ;
    /** @type {__VLS_StyleScopedClasses['order__handle']} */ ;
    /** @type {__VLS_StyleScopedClasses['order__row']} */ ;
    /** @type {__VLS_StyleScopedClasses['order__name']} */ ;
    /** @type {__VLS_StyleScopedClasses['order__step']} */ ;
    /** @type {__VLS_StyleScopedClasses['order__row']} */ ;
    /** @type {__VLS_StyleScopedClasses['order__art']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "order" },
    });
    /** @type {__VLS_StyleScopedClasses['order']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
        ...{ class: "order__hint" },
    });
    /** @type {__VLS_StyleScopedClasses['order__hint']} */ ;
    (__VLS_unwrap(t, {})[0]('settings.gamesHint'));
    let __VLS_0;
    /** @ts-ignore @type { | typeof __VLS_components.TransitionGroup | typeof __VLS_components.TransitionGroup} */
    TransitionGroup;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        ref: "listComponent",
        // @ts-ignore
        tag: "ul",
        // @ts-ignore
        name: "order",
        // @ts-ignore
        ...{ class: "order__list" },
        // @ts-ignore
        ...{ class: ({ 'order__list--dragging': drag.value }) },
    }));
    const __VLS_2 = __VLS_1({
        ref: "listComponent",
        tag: "ul",
        name: "order",
        ...{ class: "order__list" },
        ...{ class: ({ 'order__list--dragging': drag.value }) },
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    /** @type {__VLS_StyleScopedClasses['order__list']} */ ;
    /** @type {__VLS_StyleScopedClasses['order__list--dragging']} */ ;
    var __VLS_3;
    const { default: __VLS_5 } = __VLS_nonNull(__VLS_3.slots);
    const __VLS_6 = __VLS_tryAsConstant((__VLS_unwrap(visibleGames, {})[0]));
    for (const [game] of __VLS_vFor(__VLS_nonNull(__VLS_6))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.li, __VLS_intrinsics.li)({
            key: (game.id),
            'data-game': (game.id),
            ...{ class: "order__row" },
            ...{ class: ({ 'order__row--dragging': drag.value?.id === game.id }) },
            ...{ style: (rowStyle(game.id)) },
        });
        /** @type {__VLS_StyleScopedClasses['order__row']} */ ;
        /** @type {__VLS_StyleScopedClasses['order__row--dragging']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
            ...{ onPointerdown: (...[$event]) => {
                    void $event;
                    return (onHandleDown($event, game.id));
                    // @ts-ignore
                    [t, drag, drag, visibleGames,];
                } },
            ...{ onKeydown: (...[$event]) => {
                    void $event;
                    return (onHandleKey($event, game.id));
                    // @ts-ignore
                    [];
                } },
            type: "button",
            ...{ class: "order__handle" },
            'aria-label': (__VLS_unwrap(t, {})[0]('settings.gameMove', { game: __VLS_unwrap(t, {})[0](`${game.id}.name`) })),
        });
        /** @type {__VLS_StyleScopedClasses['order__handle']} */ ;
        const __VLS_7 = AppIcon;
        // @ts-ignore
        const __VLS_8 = __VLS_asFunctionalComponent1(__VLS_7, new {}({
            // @ts-ignore
            name: "drag",
            // @ts-ignore
            size: (22),
        }));
        const __VLS_9 = __VLS_8({
            name: "drag",
            size: (22),
        }, ...__VLS_functionalComponentArgsRest(__VLS_8));
        const __VLS_12 = GameArt;
        // @ts-ignore
        const __VLS_13 = __VLS_asFunctionalComponent1(__VLS_12, new {}({
            // @ts-ignore
            game: (game.id),
            // @ts-ignore
            ...{ class: "order__art" },
        }));
        const __VLS_14 = __VLS_13({
            game: (game.id),
            ...{ class: "order__art" },
        }, ...__VLS_functionalComponentArgsRest(__VLS_13));
        /** @type {__VLS_StyleScopedClasses['order__art']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "order__name" },
        });
        /** @type {__VLS_StyleScopedClasses['order__name']} */ ;
        (__VLS_unwrap(t, {})[0](`${game.id}.name`));
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "order__steps" },
        });
        /** @type {__VLS_StyleScopedClasses['order__steps']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
            ...{ onClick: (...[$event]) => {
                    void $event;
                    return (moveBy(game.id, -1));
                    // @ts-ignore
                    [t, t, t,];
                } },
            type: "button",
            ...{ class: "order__step order__step--up" },
            disabled: (__VLS_unwrap(slotOf, {})[0](game.id) === 0),
            'aria-label': (__VLS_unwrap(t, {})[0]('settings.gameMoveUp', { game: __VLS_unwrap(t, {})[0](`${game.id}.name`) })),
        });
        /** @type {__VLS_StyleScopedClasses['order__step']} */ ;
        /** @type {__VLS_StyleScopedClasses['order__step--up']} */ ;
        const __VLS_17 = AppIcon;
        // @ts-ignore
        const __VLS_18 = __VLS_asFunctionalComponent1(__VLS_17, new {}({
            // @ts-ignore
            name: "chevronUp",
            // @ts-ignore
            size: (20),
        }));
        const __VLS_19 = __VLS_18({
            name: "chevronUp",
            size: (20),
        }, ...__VLS_functionalComponentArgsRest(__VLS_18));
        __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
            ...{ onClick: (...[$event]) => {
                    void $event;
                    return (moveBy(game.id, 1));
                    // @ts-ignore
                    [t, t, slotOf,];
                } },
            type: "button",
            ...{ class: "order__step order__step--down" },
            disabled: (__VLS_unwrap(slotOf, {})[0](game.id) === shownIds.value.length - 1),
            'aria-label': (__VLS_unwrap(t, {})[0]('settings.gameMoveDown', { game: __VLS_unwrap(t, {})[0](`${game.id}.name`) })),
        });
        /** @type {__VLS_StyleScopedClasses['order__step']} */ ;
        /** @type {__VLS_StyleScopedClasses['order__step--down']} */ ;
        const __VLS_22 = AppIcon;
        // @ts-ignore
        const __VLS_23 = __VLS_asFunctionalComponent1(__VLS_22, new {}({
            // @ts-ignore
            name: "chevronDown",
            // @ts-ignore
            size: (20),
        }));
        const __VLS_24 = __VLS_23({
            name: "chevronDown",
            size: (20),
        }, ...__VLS_functionalComponentArgsRest(__VLS_23));
        const __VLS_27 = SwitchControl;
        // @ts-ignore
        const __VLS_28 = __VLS_asFunctionalComponent1(__VLS_27, new {}({
            // @ts-ignore
            ...{ 'onUpdate:modelValue': {} },
            // @ts-ignore
            modelValue: (__VLS_unwrap(isEnabled, {})[0](game.id)),
            // @ts-ignore
            disabled: (__VLS_unwrap(isEnabled, {})[0](game.id) && __VLS_unwrap(enabledCount, {})[0] <= 1),
            // @ts-ignore
            label: (__VLS_unwrap(t, {})[0]('settings.gameShow', { game: __VLS_unwrap(t, {})[0](`${game.id}.name`) })),
        }));
        const __VLS_29 = __VLS_28({
            ...{ 'onUpdate:modelValue': {} },
            modelValue: (__VLS_unwrap(isEnabled, {})[0](game.id)),
            disabled: (__VLS_unwrap(isEnabled, {})[0](game.id) && __VLS_unwrap(enabledCount, {})[0] <= 1),
            label: (__VLS_unwrap(t, {})[0]('settings.gameShow', { game: __VLS_unwrap(t, {})[0](`${game.id}.name`) })),
        }, ...__VLS_functionalComponentArgsRest(__VLS_28));
        let __VLS_32;
        const __VLS_33 = {
            /** @type {typeof __VLS_32.'update:modelValue'} */
            'onUpdate:modelValue': (...[$event]) => {
                void $event;
                return (__VLS_unwrap(setGameEnabled, {})[0](game.id, $event));
                // @ts-ignore
                [t, t, t, t, slotOf, shownIds, isEnabled, isEnabled, enabledCount, setGameEnabled,];
            },
        };
        void __VLS_33;
        var __VLS_30;
        var __VLS_31;
        // @ts-ignore
        [];
    }
    // @ts-ignore
    [];
    if (hiddenGames.value.length) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.details, __VLS_intrinsics.details)({
            ...{ class: "order__hidden" },
        });
        /** @type {__VLS_StyleScopedClasses['order__hidden']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.summary, __VLS_intrinsics.summary)({
            ...{ class: "order__hidden-summary" },
        });
        /** @type {__VLS_StyleScopedClasses['order__hidden-summary']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "order__hidden-title" },
        });
        /** @type {__VLS_StyleScopedClasses['order__hidden-title']} */ ;
        (__VLS_unwrap(t, {})[0]('settings.hiddenGames', { count: hiddenGames.value.length }));
        const __VLS_34 = AppIcon;
        // @ts-ignore
        const __VLS_35 = __VLS_asFunctionalComponent1(__VLS_34, new {}({
            // @ts-ignore
            name: "chevronDown",
            // @ts-ignore
            size: (20),
            // @ts-ignore
            ...{ class: "order__hidden-chevron" },
        }));
        const __VLS_36 = __VLS_35({
            name: "chevronDown",
            size: (20),
            ...{ class: "order__hidden-chevron" },
        }, ...__VLS_functionalComponentArgsRest(__VLS_35));
        /** @type {__VLS_StyleScopedClasses['order__hidden-chevron']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.ul, __VLS_intrinsics.ul)({
            ...{ class: "order__list order__list--hidden" },
        });
        /** @type {__VLS_StyleScopedClasses['order__list']} */ ;
        /** @type {__VLS_StyleScopedClasses['order__list--hidden']} */ ;
        const __VLS_39 = __VLS_tryAsConstant((hiddenGames.value));
        for (const [game] of __VLS_vFor(__VLS_nonNull(__VLS_39))) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.li, __VLS_intrinsics.li)({
                key: (game.id),
                'data-game': (game.id),
                ...{ class: "order__row order__row--off" },
            });
            /** @type {__VLS_StyleScopedClasses['order__row']} */ ;
            /** @type {__VLS_StyleScopedClasses['order__row--off']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.span)({
                ...{ class: "order__handle order__handle--none" },
                'aria-hidden': "true",
            });
            /** @type {__VLS_StyleScopedClasses['order__handle']} */ ;
            /** @type {__VLS_StyleScopedClasses['order__handle--none']} */ ;
            const __VLS_40 = GameArt;
            // @ts-ignore
            const __VLS_41 = __VLS_asFunctionalComponent1(__VLS_40, new {}({
                // @ts-ignore
                game: (game.id),
                // @ts-ignore
                ...{ class: "order__art" },
            }));
            const __VLS_42 = __VLS_41({
                game: (game.id),
                ...{ class: "order__art" },
            }, ...__VLS_functionalComponentArgsRest(__VLS_41));
            /** @type {__VLS_StyleScopedClasses['order__art']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                ...{ class: "order__name" },
            });
            /** @type {__VLS_StyleScopedClasses['order__name']} */ ;
            (__VLS_unwrap(t, {})[0](`${game.id}.name`));
            __VLS_asFunctionalElement1(__VLS_intrinsics.span)({
                ...{ class: "order__steps order__steps--none" },
                'aria-hidden': "true",
            });
            /** @type {__VLS_StyleScopedClasses['order__steps']} */ ;
            /** @type {__VLS_StyleScopedClasses['order__steps--none']} */ ;
            const __VLS_45 = SwitchControl;
            // @ts-ignore
            const __VLS_46 = __VLS_asFunctionalComponent1(__VLS_45, new {}({
                // @ts-ignore
                ...{ 'onUpdate:modelValue': {} },
                // @ts-ignore
                modelValue: (false),
                // @ts-ignore
                label: (__VLS_unwrap(t, {})[0]('settings.gameShow', { game: __VLS_unwrap(t, {})[0](`${game.id}.name`) })),
            }));
            const __VLS_47 = __VLS_46({
                ...{ 'onUpdate:modelValue': {} },
                modelValue: (false),
                label: (__VLS_unwrap(t, {})[0]('settings.gameShow', { game: __VLS_unwrap(t, {})[0](`${game.id}.name`) })),
            }, ...__VLS_functionalComponentArgsRest(__VLS_46));
            let __VLS_50;
            const __VLS_51 = {
                /** @type {typeof __VLS_50.'update:modelValue'} */
                'onUpdate:modelValue': (...[$event]) => {
                    void $event;
                    if (!(hiddenGames.value.length))
                        throw 0;
                    return (__VLS_unwrap(setGameEnabled, {})[0](game.id, $event));
                    // @ts-ignore
                    [t, t, t, t, setGameEnabled, hiddenGames, hiddenGames, hiddenGames,];
                },
            };
            void __VLS_51;
            var __VLS_48;
            var __VLS_49;
            // @ts-ignore
            [];
        }
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
        ...{ class: "visually-hidden" },
        'aria-live': "polite",
    });
    /** @type {__VLS_StyleScopedClasses['visually-hidden']} */ ;
    (__VLS_unwrap(announcement, {})[0]);
    // @ts-ignore
    [announcement,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
