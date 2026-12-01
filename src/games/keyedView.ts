import { defineComponent, h, type Component } from 'vue'

type ViewModule = { default: Component }

/**
 * Lazy route component of a play view that is created afresh whenever the route param `param`
 * (the mode) changes – Vue Router would otherwise reuse the view for another mode. The route's
 * props go through to the view unchanged.
 *
 * Use as `component: keyedBy('variant', () => import('./SnakePlay.vue'))`; the import stays
 * a literal in the game's `routes.ts`, so the view keeps its own chunk.
 */
export function keyedBy(param: string, load: () => Promise<ViewModule>): () => Promise<Component> {
  return () =>
    load().then(({ default: view }) =>
      defineComponent({
        name: 'KeyedView',
        inheritAttrs: false,
        setup(_, { attrs }) {
          return () => h(view, { ...attrs, key: String(attrs[param]) })
        },
      }),
    )
}
