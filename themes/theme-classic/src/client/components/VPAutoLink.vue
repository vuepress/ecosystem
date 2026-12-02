<script setup lang="ts">
import type { RequiredSlot, Slot } from '@vuepress/helper/client'
import { computed } from 'vue'
import type { AutoLinkConfig } from 'vuepress/client'
import { AutoLink, resolveRoutePath, useRoute } from 'vuepress/client'
import { isLinkWithProtocol, splitPath } from 'vuepress/shared'

import VPThemeIcon from '@theme/VPThemeIcon.vue'

import type { AutoLinkOptions } from '../../shared/index.js'

/**
 * A resolved link config of the theme, which is either built by the theme (the
 * text is optional) or by a helper such as `useEditLink`
 */
type ResolvedAutoLink = AutoLinkOptions | (AutoLinkConfig & { icon?: string })

const { config } = defineProps<{
  /** The resolved link config, with the text and the icon resolved from the page */
  config: ResolvedAutoLink
}>()

/** The config passed to `AutoLink`, whose text falls back to the link */
const autoLinkConfig = computed<AutoLinkConfig>(() => ({
  ...config,
  text: config.text ?? config.link,
}))

const route = useRoute()

/**
 * Whether the link points to a page of the current site
 *
 * It uses the same rule as `AutoLink`, which renders an internal link as a
 * `RouteLink` and an external one as an `<a>` element.
 */
const isInternalLink = computed(
  () => !isLinkWithProtocol(config.link) && config.target !== '_blank',
)

/**
 * Whether the link points to the current page
 *
 * The hash and the query are ignored, so that a link to an anchor of the
 * current page is also marked as the current page.
 */
const isCurrentPage = computed(
  () =>
    isInternalLink.value &&
    resolveRoutePath(splitPath(config.link).pathname, route.path) ===
      route.path,
)

defineSlots<{
  default?: RequiredSlot<AutoLinkConfig>
  before?: Slot<AutoLinkConfig>
  after?: Slot<AutoLinkConfig>
}>()
</script>

<template>
  <AutoLink
    :config="autoLinkConfig"
    :aria-current="isCurrentPage ? 'page' : undefined"
  >
    <template v-if="$slots.default" #default>
      <slot v-bind="autoLinkConfig" />
    </template>
    <template #before>
      <VPThemeIcon
        v-if="config.icon"
        :icon="config.icon"
        class="vp-auto-link-icon"
      />
      <slot name="before" v-bind="autoLinkConfig" />
    </template>
    <template #after>
      <slot name="after" v-bind="autoLinkConfig" />
    </template>
  </AutoLink>
</template>

<style scoped>
.vp-auto-link-icon {
  vertical-align: middle;
  margin-inline-end: 0.25rem;
}
</style>
