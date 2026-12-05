/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { idOf, isUp } from '@/core/cards/cards';
import { t } from '@/core/i18n';
import { createTouchGuard } from '@/core/touchGuard';
import PlayingCard from './PlayingCard.vue';
import { CARD_RATIO, cardWidth, gapFor } from './sizing';
const { defineProps, defineEmits, } = {};
const props = defineProps();
const emit = defineEmits();
const table = ref(null);
const size = ref({ width: 360, height: 560 });
let observer = null;
onMounted(() => {
    const el = table.value;
    if (!el)
        return;
    // The height comes from the scroll area around the table (the table itself grows with
    // its piles, so its own height would feed back into the card size).
    const area = el.parentElement ?? el;
    const measure = () => {
        if (el.clientWidth > 0)
            size.value = { width: el.clientWidth, height: area.clientHeight || 560 };
    };
    measure();
    if (typeof ResizeObserver !== 'undefined') {
        observer = new ResizeObserver(measure);
        observer.observe(el);
        if (area !== el)
            observer.observe(area);
    }
});
onBeforeUnmount(() => observer?.disconnect());
/** Smallest visible strip of a covered face-up card in a fanned column (px). */
const MIN_UP_STEP = 24;
const gap = computed(() => gapFor(props.columns));
const cardW = computed(() => cardWidth(props.piles, props.columns, size.value.width, size.value.height));
const cardH = computed(() => cardW.value * CARD_RATIO);
/** Centres the table when the cards hit their maximum size. */
const offsetX = computed(() => Math.max(0, (size.value.width - props.columns * cardW.value - (props.columns - 1) * gap.value) / 2));
const layout = computed(() => {
    const w = cardW.value;
    const h = cardH.value;
    const step = w + gap.value;
    const cards = [];
    const boxes = [];
    props.piles.forEach((pile, pileIndex) => {
        const x = offsetX.value + pile.x * step;
        const y = pile.y * (h + gap.value * 2);
        let bottom = y + h;
        if (pile.fan === 'down') {
            // A long column is squeezed to fit the height: face-down cards first, then face-up
            // ones, but only down to the point where the rank in the corner stays readable.
            const room = size.value.height - y - h - 4;
            const above = pile.slots.slice(0, -1);
            const downs = above.filter((slot) => !isUp(slot)).length;
            const ups = above.length - downs;
            // A face-up card shows a strip of at least 24 px (a target size of WCAG 2.5.8), also
            // with small cards (FreeCell's eight columns on a phone) – as long as the column fits.
            let downStep = h * 0.15;
            let upStep = Math.max(h * 0.28, MIN_UP_STEP);
            if (downs * downStep + ups * upStep > room) {
                if (downs)
                    downStep = Math.max(h * 0.05, Math.min(downStep, (room - ups * upStep) / downs));
                if (ups && downs * downStep + ups * upStep > room)
                    upStep = Math.max(h * 0.2, (room - downs * downStep) / ups);
            }
            let offset = 0;
            pile.slots.forEach((slot, i) => {
                cards.push({ id: idOf(slot), pile: pile.id, index: i, x, y: y + offset, z: pileIndex * 200 + i, up: isUp(slot) });
                offset += isUp(slot) ? upStep : downStep;
            });
            offset -= pile.slots.length ? (isUp(pile.slots.at(-1)) ? upStep : downStep) : 0;
            bottom = y + offset + h;
        }
        else {
            const visible = pile.fan === 'right' ? 3 : 1;
            const first = Math.max(0, pile.slots.length - visible);
            pile.slots.forEach((slot, i) => {
                const shift = pile.fan === 'right' && i >= first ? (i - first) * w * 0.28 : 0;
                cards.push({ id: idOf(slot), pile: pile.id, index: i, x: x + shift, y, z: pileIndex * 200 + i, up: isUp(slot) });
            });
        }
        boxes.push({ pile, x, y, bottom });
    });
    const height = Math.max(...boxes.map((b) => b.bottom), h) + 4;
    return { cards, boxes, height };
});
function cardLabel(id) {
    const card = props.deck[id];
    if (!card)
        return '';
    return t('cards.card', {
        rank: t(`cards.ranks.r${card.rank}`),
        suit: t(`cards.suits.s${card.suit}`),
    });
}
/**
 * Labels and hint marks per card, computed once per layout (not per render: during a drag the
 * table re-renders and Spider has 104 cards).
 */
const cardInfo = computed(() => {
    const pileLabels = new Map(props.piles.map((pile) => [pile.id, pile.label]));
    const hinted = new Set(props.piles.filter((pile) => props.hint?.includes(pile.id)).map((pile) => `${pile.id}:${pile.slots.length - 1}`));
    const moved = props.hintMoved;
    const source = moved && props.piles.find((pile) => pile.id === moved.pile);
    if (moved && source) {
        for (let i = Math.max(0, source.slots.length - moved.n); i < source.slots.length; i++)
            hinted.add(`${source.id}:${i}`);
    }
    const faceDown = t('cards.faceDown');
    return new Map(layout.value.cards.map((card) => [
        card.id,
        {
            label: `${pileLabels.get(card.pile) ?? ''}: ${card.up ? cardLabel(card.id) : faceDown}`,
            hint: hinted.has(`${card.pile}:${card.index}`),
        },
    ]));
});
// --- Pointer input ----------------------------------------------------------------------
/**
 * The dragged cards. The pointer offset is not reactive: it goes straight into the CSS
 * variables `--dx` / `--dy` of the table, so a pointer move re-renders nothing.
 */
const drag = ref(null);
function setOffset(dx, dy) {
    table.value?.style.setProperty('--dx', `${dx}px`);
    table.value?.style.setProperty('--dy', `${dy}px`);
}
/** A second finger (pinch to zoom) cancels the gesture: only one finger plays. */
const touches = createTouchGuard();
let down = null;
/** Allowed pointer offsets while dragging: the dragged cards stay inside the table. */
let limits = { minX: 0, maxX: 0, minY: 0, maxY: 0 };
/** Offsets that keep the cards from `index` on in `pile` inside the table area. */
function dragLimits(pile, index) {
    const stack = layout.value.cards.filter((card) => card.pile === pile && card.index >= index);
    if (!stack.length)
        return { minX: -Infinity, maxX: Infinity, minY: -Infinity, maxY: Infinity };
    const left = Math.min(...stack.map((card) => card.x));
    const right = Math.max(...stack.map((card) => card.x)) + cardW.value;
    const top = Math.min(...stack.map((card) => card.y));
    const bottom = Math.max(...stack.map((card) => card.y)) + cardH.value;
    const width = table.value?.clientWidth || size.value.width;
    const height = Math.max(layout.value.height, size.value.height);
    return {
        minX: -left,
        maxX: Math.max(-left, width - right),
        minY: -top,
        maxY: Math.max(-top, height - bottom),
    };
}
function onCardDown(event, pile, index) {
    if (!touches.down(event)) {
        // A second finger: drop nothing, the dragged cards go back.
        onCancel();
        return;
    }
    if (props.disabled || (event.pointerType === 'mouse' && event.button !== 0))
        return;
    down = { pile, index, x: event.clientX, y: event.clientY, id: event.pointerId };
    table.value?.setPointerCapture?.(event.pointerId);
}
function onMove(event) {
    if (!down || event.pointerId !== down.id)
        return;
    const dx = event.clientX - down.x;
    const dy = event.clientY - down.y;
    if (!drag.value) {
        if (Math.hypot(dx, dy) < 8 || !props.canPick(down.pile, down.index))
            return;
        drag.value = { pile: down.pile, index: down.index };
        limits = dragLimits(down.pile, down.index);
    }
    // Clamped: cards pulled over the edge would be cut off and make the area scroll.
    setOffset(Math.min(limits.maxX, Math.max(limits.minX, dx)), Math.min(limits.maxY, Math.max(limits.minY, dy)));
}
function pileAt(clientX, clientY) {
    const el = table.value;
    if (!el)
        return null;
    const rect = el.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    // Every pile catches a drop a little around it (half a card below its last card). Where two
    // catch zones overlap – a foundation right above a column – the pile whose cards are closest
    // wins: first vertically (the column the pointer is on, not the foundation above it), then
    // horizontally.
    let best = null;
    let bestDy = Infinity;
    let bestDx = Infinity;
    for (const box of layout.value.boxes) {
        const inX = x >= box.x - gap.value && x <= box.x + cardW.value + gap.value;
        const inY = y >= box.y - gap.value && y <= box.bottom + cardH.value * 0.5;
        if (!inX || !inY)
            continue;
        const dy = y < box.y ? box.y - y : y > box.bottom ? y - box.bottom : 0;
        const dx = Math.abs(x - (box.x + cardW.value / 2));
        if (dy < bestDy || (dy === bestDy && dx < bestDx)) {
            bestDy = dy;
            bestDx = dx;
            best = box.pile.id;
        }
    }
    return best;
}
function onUp(event) {
    touches.up(event);
    if (!down || event.pointerId !== down.id)
        return;
    const start = down;
    down = null;
    const dragged = drag.value;
    drag.value = null;
    if (dragged) {
        const to = pileAt(event.clientX, event.clientY);
        if (to && to !== dragged.pile)
            emit('drop', dragged.pile, dragged.index, to);
        return;
    }
    emit('tap', start.pile, start.index);
}
function onPointerCancel(event) {
    touches.up(event);
    onCancel();
}
function onCancel() {
    down = null;
    drag.value = null;
}
const isDragged = (card) => drag.value !== null && card.pile === drag.value.pile && card.index >= drag.value.index;
function cardStyle(card) {
    const dragged = isDragged(card);
    return {
        width: `${cardW.value}px`,
        height: `${cardH.value}px`,
        transform: dragged
            ? `translate(calc(${card.x}px + var(--dx, 0px)), calc(${card.y}px + var(--dy, 0px)))`
            : `translate(${card.x}px, ${card.y}px)`,
        zIndex: String(dragged ? 10000 + card.index : card.z + 1),
    };
}
function slotStyle(box) {
    return {
        width: `${cardW.value}px`,
        height: `${cardH.value}px`,
        transform: `translate(${box.x}px, ${box.y}px)`,
    };
}
// --- Keyboard: one tab stop, arrow keys move between piles and cards ---------------------
const cursor = ref(null);
/** A face-down card outside the stock: hidden from screen readers, so never focusable. */
function isHiddenCard(pile, index) {
    const slot = pile.slots[index];
    return slot !== undefined && !isUp(slot) && pile.id !== 's';
}
/**
 * Positions the keyboard can reach: the pickable cards of a pile; otherwise its top visible
 * card, or the empty pile itself (index 0). Piles of face-down cards only (TriPeaks' covered
 * cards) are skipped: they are hidden from screen readers.
 */
const stops = computed(() => props.piles.flatMap((pile) => {
    const indexes = pile.slots.map((_, i) => i).filter((i) => isUp(pile.slots[i]) && props.canPick(pile.id, i));
    if (indexes.length)
        return [{ pile: pile.id, indexes, pickable: true }];
    if (!pile.slots.length)
        return [{ pile: pile.id, indexes: [0], pickable: false }];
    const visible = pile.slots.map((_, i) => i).filter((i) => !isHiddenCard(pile, i));
    return visible.length ? [{ pile: pile.id, indexes: [visible.at(-1)], pickable: false }] : [];
}));
/** Where the keyboard starts: the first pile with a card to pick up, else the first stop. */
const defaultCursor = computed(() => {
    const stop = stops.value.find((s) => s.pickable) ?? stops.value[0];
    return stop ? { pile: stop.pile, index: stop.indexes.at(-1) } : null;
});
function isCursor(pile, index) {
    const c = cursor.value ?? defaultCursor.value;
    return c !== null && c.pile === pile && c.index === index;
}
function focusCursor() {
    void nextTick(() => table.value?.querySelector('[data-cursor="true"]')?.focus());
}
function onKeydown(event) {
    if (props.disabled)
        return;
    const list = stops.value;
    if (!list.length)
        return;
    const current = cursor.value ?? defaultCursor.value;
    let p = Math.max(0, list.findIndex((s) => s.pile === current.pile));
    let i = list[p].indexes.indexOf(current.index);
    if (i < 0)
        i = list[p].indexes.length - 1;
    switch (event.key) {
        case 'ArrowRight':
            p = (p + 1) % list.length;
            i = list[p].indexes.length - 1;
            break;
        case 'ArrowLeft':
            p = (p - 1 + list.length) % list.length;
            i = list[p].indexes.length - 1;
            break;
        case 'ArrowUp':
            i = Math.max(0, i - 1);
            break;
        case 'ArrowDown':
            i = Math.min(list[p].indexes.length - 1, i + 1);
            break;
        case 'Enter':
        case ' ':
            event.preventDefault();
            emit('tap', current.pile, current.index);
            return;
        default:
            return;
    }
    event.preventDefault();
    cursor.value = { pile: list[p].pile, index: list[p].indexes[i] };
    focusCursor();
}
watch(() => props.piles, () => {
    // Keep the cursor on an existing stop after a move.
    const c = cursor.value;
    if (!c)
        return;
    const stop = stops.value.find((s) => s.pile === c.pile);
    if (!stop)
        cursor.value = null;
    else if (!stop.indexes.includes(c.index))
        cursor.value = { pile: c.pile, index: stop.indexes.at(-1) };
});
function onFocus(pile, index) {
    cursor.value = { pile, index };
}
const __VLS_ctx = {
    ...{},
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
const __VLS_dotValueBindings = () => ({
    layout: {},
    cardInfo: {},
});
const __VLS_template = () => {
    const { layout, cardInfo } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['slot']} */ ;
    /** @type {__VLS_StyleScopedClasses['card']} */ ;
    /** @type {__VLS_StyleScopedClasses['playing-card__face']} */ ;
    /** @type {__VLS_StyleScopedClasses['card--hint']} */ ;
    /** @type {__VLS_StyleScopedClasses['slot--hint']} */ ;
    /** @type {__VLS_StyleScopedClasses['card']} */ ;
    /** @type {__VLS_StyleScopedClasses['slot']} */ ;
    /** @type {__VLS_StyleScopedClasses['card']} */ ;
    /** @type {__VLS_StyleScopedClasses['slot']} */ ;
    /** @type {__VLS_StyleScopedClasses['card']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ onPointermove: (onMove) },
        ...{ onPointerup: (onUp) },
        ...{ onPointercancel: (onPointerCancel) },
        ...{ onKeydown: (onKeydown) },
        ...{ onContextmenu: () => { } },
        ref: "table",
        ...{ class: "card-table no-select" },
        ...{ class: ({ 'card-table--dragging': __VLS_unwrap(drag, {})[0] }) },
        role: "group",
        'aria-label': (__VLS_unwrap(t, {})[0]('cards.table')),
        ...{ style: ({ height: `${layout.value.height}px`, '--card-w': `${__VLS_unwrap(cardW, {})[0]}px` }) },
    });
    /** @type {__VLS_StyleScopedClasses['card-table']} */ ;
    /** @type {__VLS_StyleScopedClasses['no-select']} */ ;
    /** @type {__VLS_StyleScopedClasses['card-table--dragging']} */ ;
    const __VLS_0 = __VLS_tryAsConstant((layout.value.boxes));
    for (const [box] of __VLS_vFor(__VLS_nonNull(__VLS_0))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
            ...{ onPointerdown: (...[$event]) => {
                    void $event;
                    return (onCardDown($event, box.pile.id, 0));
                    // @ts-ignore
                    [drag, t, layout, layout, cardW,];
                } },
            ...{ onFocus: (...[$event]) => {
                    void $event;
                    return (onFocus(box.pile.id, 0));
                    // @ts-ignore
                    [];
                } },
            key: (`slot-${box.pile.id}`),
            type: "button",
            ...{ class: "slot" },
            ...{ class: ({
                    'slot--hint': __VLS_ctx.hint?.includes(box.pile.id),
                    'slot--stock': box.pile.id === 's',
                    'slot--filled': box.pile.slots.length > 0,
                }) },
            ...{ style: (slotStyle(box)) },
            'aria-label': (box.pile.label),
            tabindex: (isCursor(box.pile.id, 0) && box.pile.slots.length === 0 ? 0 : -1),
            'data-cursor': (isCursor(box.pile.id, 0) && box.pile.slots.length === 0),
            'data-pile': (box.pile.id),
            disabled: (__VLS_ctx.disabled),
        });
        /** @type {__VLS_StyleScopedClasses['slot']} */ ;
        /** @type {__VLS_StyleScopedClasses['slot--hint']} */ ;
        /** @type {__VLS_StyleScopedClasses['slot--stock']} */ ;
        /** @type {__VLS_StyleScopedClasses['slot--filled']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "slot__mark" },
            'aria-hidden': "true",
        });
        /** @type {__VLS_StyleScopedClasses['slot__mark']} */ ;
        (box.pile.placeholder ?? '');
        // @ts-ignore
        [hint, disabled,];
    }
    const __VLS_1 = __VLS_tryAsConstant((layout.value.cards));
    for (const [card] of __VLS_vFor(__VLS_nonNull(__VLS_1))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
            ...{ onPointerdown: (...[$event]) => {
                    void $event;
                    return (onCardDown($event, card.pile, card.index));
                    // @ts-ignore
                    [layout,];
                } },
            ...{ onFocus: (...[$event]) => {
                    void $event;
                    return (onFocus(card.pile, card.index));
                    // @ts-ignore
                    [];
                } },
            key: (card.id),
            type: "button",
            ...{ class: "card" },
            ...{ class: ({
                    'card--dragged': __VLS_unwrap(isDragged, {})[0](card),
                    'card--selected': __VLS_ctx.selected && __VLS_ctx.selected.pile === card.pile && card.index >= __VLS_ctx.selected.index,
                    'card--hint': cardInfo.value.get(card.id)?.hint,
                }) },
            ...{ style: (cardStyle(card)) },
            'aria-label': (cardInfo.value.get(card.id)?.label),
            'aria-hidden': (!card.up && card.pile !== 's' ? 'true' : undefined),
            tabindex: (isCursor(card.pile, card.index) && (card.up || card.pile === 's') ? 0 : -1),
            'data-cursor': (isCursor(card.pile, card.index)),
            'data-pile': (card.pile),
            'data-index': (card.index),
            disabled: (__VLS_ctx.disabled),
        });
        /** @type {__VLS_StyleScopedClasses['card']} */ ;
        /** @type {__VLS_StyleScopedClasses['card--dragged']} */ ;
        /** @type {__VLS_StyleScopedClasses['card--selected']} */ ;
        /** @type {__VLS_StyleScopedClasses['card--hint']} */ ;
        const __VLS_2 = PlayingCard;
        // @ts-ignore
        const __VLS_3 = __VLS_asFunctionalComponent1(__VLS_2, new {}({
            // @ts-ignore
            card: (card.up ? (__VLS_ctx.deck[card.id] ?? null) : null),
            // @ts-ignore
            fourColor: (__VLS_ctx.fourColor),
        }));
        const __VLS_4 = __VLS_3({
            card: (card.up ? (__VLS_ctx.deck[card.id] ?? null) : null),
            fourColor: (__VLS_ctx.fourColor),
        }, ...__VLS_functionalComponentArgsRest(__VLS_3));
        // @ts-ignore
        [disabled, isDragged, selected, selected, selected, cardInfo, cardInfo, deck, fourColor,];
    }
    // @ts-ignore
    [];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeEmits: {},
    __typeProps: {},
});
export default {};
