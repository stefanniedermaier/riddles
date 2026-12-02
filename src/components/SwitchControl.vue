<script setup lang="ts">
import { useId } from 'vue'

/**
 * Material 3 switch (square, design guide): a native checkbox with `role="switch"` over a
 * drawn track. It is named either by a `<label for="id">` around it (`ToggleRow`) or by
 * `label` (its `aria-label`). Other attributes such as `disabled` go to the input.
 */
defineOptions({ inheritAttrs: false })
const props = defineProps<{
  /** The input's id, for a `<label for>`; a generated one otherwise. */
  id?: string
  /** The accessible name when no `<label>` names the switch. */
  label?: string
}>()
const model = defineModel<boolean>({ required: true })
const fallbackId = useId()
</script>

<template>
  <span class="switch">
    <input
      v-bind="$attrs"
      :id="props.id ?? fallbackId"
      v-model="model"
      type="checkbox"
      role="switch"
      class="switch__input"
      :aria-label="props.label"
    />
    <span class="switch__track" aria-hidden="true" />
  </span>
</template>

<style scoped>
.switch {
  position: relative;
  display: inline-flex;
  flex: none;
}

.switch__input {
  position: absolute;
  /* Above the drawn track (which comes later and is positioned): the click must reach the
   * checkbox even where the switch is not wrapped in a <label> (Settings → Games). */
  z-index: 1;
  inset: 0;
  margin: 0;
  opacity: 0;
  cursor: pointer;
}

.switch__input:disabled {
  cursor: not-allowed;
}

.switch__track {
  position: relative;
  box-sizing: border-box;
  width: 52px;
  height: 32px;
  /* Outlined track and a small thumb when off, filled track and a large thumb when on. */
  border: 2px solid color-mix(in srgb, var(--color-text) 45%, transparent);
  border-radius: 0;
  background: var(--color-surface-3);
  transition:
    background-color var(--dur-fast) var(--ease-standard),
    border-color var(--dur-fast) var(--ease-standard);
}

.switch__track::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 6px;
  width: 16px;
  height: 16px;
  border-radius: 0;
  background: color-mix(in srgb, var(--color-text) 55%, transparent);
  transform: translateY(-50%);
  transition:
    left var(--dur-med) var(--ease-emphasized),
    width var(--dur-med) var(--ease-emphasized),
    height var(--dur-med) var(--ease-emphasized),
    background-color var(--dur-fast);
}

.switch__input:checked + .switch__track {
  border-color: var(--color-accent);
  background: var(--color-accent);
}

.switch__input:checked + .switch__track::after {
  left: 22px;
  width: 24px;
  height: 24px;
  background: var(--color-on-accent);
}

.switch__input:disabled + .switch__track {
  opacity: 0.38;
}

.switch__input:focus-visible + .switch__track {
  outline: 3px solid var(--color-accent);
  outline-offset: 2px;
}
</style>
