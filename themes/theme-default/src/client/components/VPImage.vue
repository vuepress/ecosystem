<script setup lang="ts">
import { computed } from 'vue'
import { withBase } from 'vuepress/client'

import type { ThemeableImage } from '../../shared/index.js'

const props = defineProps<{
  image: ThemeableImage
  alt?: string
}>()

defineOptions({ inheritAttrs: false })

/**
 * Keys of an image that are consumed by the component instead of being rendered
 * as attributes of the `<img>` element
 *
 * `wrap` is a feature icon option handled by `VPFeature`, and the other keys
 * describe the image itself.
 *
 * 图片中由组件消费、而不是渲染为 `<img>` 元素属性的键。`wrap` 是 `VPFeature` 处理的功能图标选项，其余键描述图片本身。
 */
const IMAGE_OPTION_KEYS = new Set(['alt', 'dark', 'light', 'src', 'wrap'])

/**
 * Extra attributes of the image, which are rendered on the `<img>` element or
 * passed to the recursively rendered themed images
 *
 * 图片的额外属性，会渲染到 `<img>` 元素上，或传给递归渲染的主题图片。
 */
const imageAttrs = computed<Record<string, unknown>>(() =>
  typeof props.image === 'string'
    ? {}
    : Object.fromEntries(
        Object.entries(props.image).filter(
          ([key]) => !IMAGE_OPTION_KEYS.has(key),
        ),
      ),
)
</script>

<template>
  <template v-if="image">
    <img
      v-if="typeof image === 'string' || 'src' in image"
      class="vp-image"
      v-bind="typeof image === 'string' ? $attrs : { ...imageAttrs, ...$attrs }"
      :src="withBase(typeof image === 'string' ? image : image.src)"
      :alt="alt ?? (typeof image === 'string' ? '' : image.alt || '')"
    />
    <template v-else>
      <VPImage
        class="dark"
        :image="image.dark"
        :alt="alt ?? image.alt"
        v-bind="{ ...imageAttrs, ...$attrs }"
      />
      <VPImage
        class="light"
        :image="image.light"
        :alt="alt ?? image.alt"
        v-bind="{ ...imageAttrs, ...$attrs }"
      />
    </template>
  </template>
</template>

<style scoped>
html:not([data-theme='dark']) .vp-image.dark {
  display: none;
}

html[data-theme='dark'] .vp-image.light {
  display: none;
}
</style>
