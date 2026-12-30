<script setup lang="ts">
import { VPIcon } from '@vuepress/plugin-icon/client'
import { onMounted, ref } from 'vue'

const isRTL = ref(false)

const syncRTL = (): void => {
  isRTL.value = document.documentElement.getAttribute('dir') === 'rtl'
}

const toggleRTL = (): void => {
  const { documentElement } = document
  const nextRTL = documentElement.getAttribute('dir') !== 'rtl'

  if (nextRTL) {
    documentElement.setAttribute('dir', 'rtl')
    documentElement.style.setProperty('direction', 'rtl')
  } else {
    documentElement.removeAttribute('dir')
    documentElement.style.removeProperty('direction')
  }

  isRTL.value = nextRTL
}

onMounted(syncRTL)
</script>

<template>
  <button type="button" class="toggle-rtl-button" @click="toggleRTL">
    <VPIcon :icon="`toggle-${isRTL ? 'right' : 'left'}`" size="2rem" />
  </button>
</template>

<style>
.toggle-rtl-button {
  border-width: 0;
  background: transparent;
  color: var(--vp-c-text);
  cursor: pointer;
}
</style>
