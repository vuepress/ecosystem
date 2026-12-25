<script setup lang="ts">
import PaletteDemo from './PaletteDemo.vue'
</script>

<template>
  <div
    class="vp-palette-demo-bg vp-palette-demo-border vp-palette-demo-bg-wrapper"
  >
    <div class="vp-palette-demo-bg-hint">bg</div>
    <PaletteDemo />
  </div>
  <div
    class="vp-palette-demo-bg-alt vp-palette-demo-border vp-palette-demo-bg-wrapper"
  >
    <div class="vp-palette-demo-bg-hint">bg alt</div>
    <PaletteDemo />
  </div>
</template>

<style scoped>
.vp-palette-demo-bg-wrapper {
  margin: 0.5rem 0;
  padding: 0.5rem;
  border-radius: 8px;
}

.vp-palette-demo-bg-hint {
  float: inline-end;
  font-size: 0.75rem;
}

.vp-palette-demo-bg {
  background: var(--vp-c-bg);
}

.vp-palette-demo-bg-alt {
  background: var(--vp-c-bg-alt);
}

.vp-palette-demo-border {
  border-color: var(--vp-c-border);
}
</style>
