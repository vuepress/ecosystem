<script setup lang="ts">
import { computed } from 'vue'

const { package: pkg, distTag = 'next' } = defineProps<{
  /** Package name */
  package: string
  /** Dist tag */
  distTag?: string
}>()

const badgeLink = computed(() =>
  distTag
    ? `https://www.npmjs.com/package/${pkg}/v/${distTag}`
    : `https://www.npmjs.com/package/${pkg}`,
)

const badgeLabel = computed(() => {
  if (distTag) return `${pkg}@${distTag}`

  return pkg
})

const badgeImg = computed(
  () =>
    `https://badgen.net/npm/v/${pkg}/${
      distTag
    }?label=${encodeURIComponent(badgeLabel.value)}`,
)
</script>

<template>
  <a
    class="npm-badge"
    :href="badgeLink"
    :title="package"
    target="_blank"
    rel="noopener noreferrer"
  >
    <img :src="badgeImg" :alt="package" />
  </a>
</template>

<style lang="scss" scoped>
.npm-badge {
  margin-inline-end: 0.5rem;

  &::after {
    display: none !important;
  }
}
</style>
