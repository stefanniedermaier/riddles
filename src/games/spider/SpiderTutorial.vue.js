/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import CardTutorialView from '@/components/cards/CardTutorialView.vue';
import { spider } from './game';
import { DECKS } from './logic/rules';
import { SPIDER_TUTORIAL, tutorialStart } from './logic/tutorial';
/** The tutorial deal uses two suits (a mixed run needs them); *Play* starts with one suit. */
const game = { ...spider, deck: () => DECKS.suits2 };
const __VLS_ctx = {};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
void __VLS_ctx, __VLS_components, __VLS_intrinsics, __VLS_directives;
const __VLS_template = () => {
    const __VLS_0 = CardTutorialView;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        game: (__VLS_unwrap(game, {})[0]),
        // @ts-ignore
        script: (__VLS_unwrap(SPIDER_TUTORIAL, {})[0]),
        // @ts-ignore
        start: (__VLS_unwrap(tutorialStart, {})[0]),
        // @ts-ignore
        playVariant: "suits1",
    }));
    const __VLS_2 = __VLS_1({
        game: (__VLS_unwrap(game, {})[0]),
        script: (__VLS_unwrap(SPIDER_TUTORIAL, {})[0]),
        start: (__VLS_unwrap(tutorialStart, {})[0]),
        playVariant: "suits1",
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    // @ts-ignore
    [game, SPIDER_TUTORIAL, tutorialStart,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
