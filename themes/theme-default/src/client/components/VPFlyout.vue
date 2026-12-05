<script lang="ts" setup generic="T extends NavItem">
import { onKeyStroke, useEventListener } from '@vueuse/core'
import { computed, ref, useId, useTemplateRef, watch } from 'vue'
import { useRoute } from 'vuepress/client'

import type { NavItem } from '../../shared/index.js'
import { useFlyout, useThemeI18n } from '../composables/index.js'
import VPMenu from './VPMenu.vue'
import VPThemeIcon from './VPThemeIcon.vue'

const props = defineProps<{
  icon?: string
  button?: string
  label?: string
  items?: T[]
}>()
const i18n = useThemeI18n()
// a trigger without visible text cannot take its name from its content, so
// fall back to the "More" text of the theme when no label is given
const accessibleLabel = computed(
  () => props.label ?? (props.button ? undefined : i18n.value.extraMenuLabel),
)
const open = ref(false)
const el = useTemplateRef('el')
const buttonEl = useTemplateRef('buttonEl')
const menuEl = useTemplateRef('menuEl')
const menuId = useId()

const close = () => {
  open.value = false
  openedByHover = false
}
useFlyout({ el, onBlur: close })
const route = useRoute()
watch(() => route.path, close)
// for mouse users the disclosure opens and closes on hover, with the same
// boundary in both directions: the button plus the open panel. The root box
// isn't used — it also contains the ::before divider some contexts draw
// before the flyout, which should act as a neutral gap either way. Closing
// needs no delay: leaving for the panel (or back) is detected via
// relatedTarget, and any real exit closes instantly so a panel never
// lingers over a neighboring flyout while sweeping across the bar.
// a hover-open absorbs the click that usually follows it, otherwise mouse
// users would toggle the menu right back off
let openedByHover = false

const onPointerEnter = (e: PointerEvent) => {
  if (e.pointerType !== 'mouse') return
  if (!open.value) {
    open.value = true
    openedByHover = true
  }
}

const onPointerLeave = (e: PointerEvent) => {
  if (e.pointerType !== 'mouse') return
  const to = e.relatedTarget as Node | null
  // still within the button ∪ panel region — not an exit
  if (to && (buttonEl.value?.contains(to) || menuEl.value?.contains(to))) return
  close()
}

const toggle = () => {
  if (open.value && openedByHover) {
    openedByHover = false
    return
  }
  openedByHover = false
  open.value = !open.value
}

// content shown on hover must be dismissible without moving the pointer
// (WCAG 1.4.13) — Escape closes and, if focus was inside, returns it to the
// trigger
onKeyStroke('Escape', () => {
  if (!open.value) return
  const restoreFocus = el.value?.contains(document.activeElement)
  close()
  if (restoreFocus) {
    el.value?.querySelector('button')?.focus()
  }
})
// a tap on a non-focusable area outside doesn't move focus, so the
// focus-tracking blur alone can't dismiss the menu on touch
useEventListener('pointerdown', (e) => {
  if (open.value && el.value && !el.value.contains(e.target as Node)) close()
})
</script>

<template>
  <div class="vp-flyout" ref="el">
    <button
      ref="buttonEl"
      type="button"
      class="button"
      :aria-expanded="open"
      :aria-controls="menuId"
      :aria-label="accessibleLabel"
      @pointerenter="onPointerEnter"
      @pointerleave="onPointerLeave"
      @click="toggle"
    >
      <span v-if="button || icon" class="text">
        <VPThemeIcon v-if="icon" :icon="icon" class="option-icon" />
        <span v-if="button" dir="auto" v-html="button"></span>
        <span class="vpi-chevron-down text-icon" aria-hidden="true" />
      </span>

      <span v-else class="vpi-ellipsis icon" aria-hidden="true" />
    </button>

    <div ref="menuEl" class="menu" :id="menuId" @pointerleave="onPointerLeave">
      <VPMenu :items>
        <slot />
      </VPMenu>
    </div>
  </div>
</template>

<style scoped>
.vp-flyout {
  position: relative;
}

.vp-flyout:hover {
  color: var(--vp-c-brand);
  transition: color 0.25s;
}

.vp-flyout:hover .text {
  color: var(--vp-c-text-mute);
}

.vp-flyout:hover .icon {
  fill: var(--vp-c-text-mute);
}

.vp-flyout.active .text {
  color: var(--vp-c-brand);
}

.vp-flyout.active:hover .text {
  color: var(--vp-c-brand-hover);
}

/* closing is snappier than opening so a panel doesn't linger over the
   neighboring flyout's panel while sweeping across the bar */
.button[aria-expanded='false'] + .menu {
  opacity: 0;
  visibility: hidden;
  transition:
    opacity 0.1s,
    visibility 0.1s;
}

.button[aria-expanded='true'] + .menu {
  opacity: 1;
  visibility: visible;
}

.button {
  display: flex;
  align-items: center;

  height: var(--vp-nav-height);
  padding: 0 0.75rem;

  color: var(--vp-c-text);

  transition: color 0.5s;
}

.text {
  display: flex;
  align-items: center;

  color: var(--vp-c-text);

  font-weight: 500;
  font-size: 0.875rem;
  line-height: 1.5;

  transition: color 0.25s;
}

.option-icon {
  margin-inline-end: 0.375rem;
  font-size: 1rem;
}

.text-icon {
  margin-inline-start: 0.25rem;
  font-size: 0.875rem;
}

.icon {
  font-size: 1.25rem;
  transition: fill 0.25s;
}

.menu {
  position: absolute;
  inset-inline-end: 0;
  top: calc(var(--vp-nav-height) / 2 + 1.25rem);

  opacity: 0;
  visibility: hidden;

  transition:
    opacity 0.25s,
    visibility 0.25s;
}
</style>
