/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, useTemplateRef, watch } from 'vue';
import { t } from '@/core/i18n';
import { isApplePlatform } from '@/core/share';
import { useRecordsShare } from '@/core/useRecordsShare';
import AppButton from './AppButton.vue';
import AppIcon from './AppIcon.vue';
import GameArt from './GameArt.vue';
const { defineProps, withDefaults, } = {};
const props = withDefaults(defineProps(), { look: 'icon' });
/** Loaded lazily: the registry imports the game modules, which import the lobbies. */
const descriptor = shallowRef(null);
const visible = ref(props.look === 'icon');
const root = useTemplateRef('root');
let observer = null;
onMounted(async () => {
    if (props.look === 'text' && typeof IntersectionObserver === 'function') {
        observer = new IntersectionObserver((entries) => {
            if (!entries.some((entry) => entry.isIntersecting))
                return;
            visible.value = true;
            observer?.disconnect();
        });
    }
    const { games } = await import('@/games/registry');
    descriptor.value = games.find((candidate) => candidate?.id === props.game) ?? null;
});
// The button appears once the descriptor is loaded and there are records.
watch(root, (element) => {
    if (element)
        observer?.observe(element);
});
onBeforeUnmount(() => observer?.disconnect());
const sharing = useRecordsShare({
    game: () => descriptor.value,
    artSource: useTemplateRef('artSource'),
    active: () => visible.value,
});
const hasRecords = computed(() => sharing.records.value.length > 0);
const label = computed(() => t('records.shareGame', { game: t(`${props.game}.name`) }));
const shareIcon = isApplePlatform() ? 'share' : 'shareNodes';
const __VLS_defaults = { look: 'icon' };
void __VLS_defaults;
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
const __VLS_dotValueBindings = () => ({
    hasRecords: {},
    sharing: {},
});
const __VLS_template = () => {
    const { hasRecords, sharing } = __VLS_dotValueBindings();
    void {};
    if (hasRecords.value) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ref: "root",
            ...{ class: "share-records" },
        });
        /** @type {__VLS_StyleScopedClasses['share-records']} */ ;
        if (__VLS_ctx.look === 'icon') {
            __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
                ...{ onClick: (sharing.value.send) },
                type: "button",
                ...{ class: "icon-btn" },
                'aria-label': (__VLS_unwrap(label, {})[0]),
                title: (__VLS_unwrap(label, {})[0]),
            });
            /** @type {__VLS_StyleScopedClasses['icon-btn']} */ ;
            const __VLS_0 = AppIcon;
            // @ts-ignore
            const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
                // @ts-ignore
                name: "trophy",
            }));
            const __VLS_2 = __VLS_1({
                name: "trophy",
            }, ...__VLS_functionalComponentArgsRest(__VLS_1));
        }
        else {
            const __VLS_5 = AppButton || AppButton;
            // @ts-ignore
            const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new {}({
                // @ts-ignore
                ...{ 'onClick': {} },
                // @ts-ignore
                variant: "ghost",
                // @ts-ignore
                icon: (__VLS_unwrap(shareIcon, {})[0]),
            }));
            const __VLS_7 = __VLS_6({
                ...{ 'onClick': {} },
                variant: "ghost",
                icon: (__VLS_unwrap(shareIcon, {})[0]),
            }, ...__VLS_functionalComponentArgsRest(__VLS_6));
            let __VLS_10;
            const __VLS_11 = {
                /** @type {typeof __VLS_10.click} */
                onClick: (sharing.value.send),
            };
            void __VLS_11;
            var __VLS_8;
            var __VLS_9;
            const { default: __VLS_12 } = __VLS_nonNull(__VLS_8.slots);
            (__VLS_unwrap(t, {})[0]('records.share'));
            // @ts-ignore
            [hasRecords, look, sharing, sharing, label, label, shareIcon, t,];
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ref: "artSource",
            ...{ class: "share-records__art theme-light" },
            'aria-hidden': "true",
        });
        /** @type {__VLS_StyleScopedClasses['share-records__art']} */ ;
        /** @type {__VLS_StyleScopedClasses['theme-light']} */ ;
        const __VLS_13 = GameArt;
        // @ts-ignore
        const __VLS_14 = __VLS_asFunctionalComponent1(__VLS_13, new {}({
            // @ts-ignore
            game: (__VLS_ctx.game),
        }));
        const __VLS_15 = __VLS_14({
            game: (__VLS_ctx.game),
        }, ...__VLS_functionalComponentArgsRest(__VLS_14));
    }
    // @ts-ignore
    [game,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeProps: {},
    props: {},
});
export default {};
