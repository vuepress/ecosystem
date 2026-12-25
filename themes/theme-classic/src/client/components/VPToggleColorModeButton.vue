<script setup lang="ts">
import { useDarkMode } from '@theme/useDarkMode'
import { useData } from '@theme/useData'
import VPDarkIcon from '@theme/VPDarkIcon.vue'
import VPLightIcon from '@theme/VPLightIcon.vue'

const { themeLocale } = useData()
const isDarkMode = useDarkMode()

const toggleColorMode = (): void => {
  isDarkMode.value = !isDarkMode.value
}
</script>

<template>
  <button
    type="button"
    class="vp-toggle-color-mode-button"
    :aria-label="themeLocale.toggleColorMode"
    :title="themeLocale.toggleColorMode"
    @click="toggleColorMode"
  >
    <VPLightIcon v-show="!isDarkMode" aria-hidden="true" />
    <VPDarkIcon v-show="isDarkMode" aria-hidden="true" />
  </button>
</template>

<style lang="scss">
.vp-toggle-color-mode-button {
  display: flex;

  margin: auto;
  margin-inline-start: 1rem;
  border: 0;

  background: none;
  color: var(--vp-c-text);

  opacity: 0.8;
  cursor: pointer;

  @media print {
    display: none;
  }

  &:hover {
    opacity: 1;
  }

  .light-icon,
  .dark-icon {
    width: 1.25rem;
    height: 1.25rem;
  }
}
</style>
