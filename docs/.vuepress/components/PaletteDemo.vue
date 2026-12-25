<script setup lang="ts">
import { useLocale } from '@vuepress/helper/client'

const locale = useLocale({
  '/': {
    text: 'Text Colors',
    accent: 'Accent Colors',
    border: 'Border Colors',
    shadow: 'Shadow Colors',
    control: 'Control Colors',
  },
  '/zh/': {
    text: '文字颜色',
    accent: '强调色',
    border: '边框颜色',
    shadow: '阴影色',
    control: '控件颜色',
  },
})
</script>

<template>
  <div class="vp-palette-demo-header">{{ locale.text }}</div>
  <div class="vp-palette-demo-group">
    <div class="vp-palette-demo-text">text</div>
    <div class="vp-palette-demo-text-mute">text mute</div>
    <div class="vp-palette-demo-text-subtle">text subtle</div>
  </div>
  <div class="vp-palette-demo-header">{{ locale.border }}</div>
  <div class="vp-palette-demo-group">
    <div class="vp-palette-demo-border-display vp-palette-demo-border">
      border
    </div>
    <div class="vp-palette-demo-border-display vp-palette-demo-border-hard">
      border hard
    </div>
    <div class="vp-palette-demo-border-display vp-palette-demo-divider">
      divider
    </div>
  </div>
  <div class="vp-palette-demo-header">{{ locale.accent }}</div>
  <div class="vp-palette-demo-group">
    <button
      type="button"
      class="vp-palette-demo-button-reset vp-palette-demo-accent"
    >
      accent
    </button>
    <button
      type="button"
      class="vp-palette-demo-button-reset vp-palette-demo-accent-bg"
    >
      accent bg
    </button>
    <button
      type="button"
      class="vp-palette-demo-button-reset vp-palette-demo-accent-hover"
    >
      accent hover
    </button>
    <button
      type="button"
      class="vp-palette-demo-button-reset vp-palette-demo-accent-soft"
    >
      accent soft
    </button>
  </div>
  <div class="vp-palette-demo-header">{{ locale.shadow }}</div>
  <div class="vp-palette-demo-group">
    <button
      type="button"
      class="vp-palette-demo-button-reset vp-palette-demo-bg vp-palette-demo-shadow"
    >
      shadow with bg
    </button>
    <button
      type="button"
      class="vp-palette-demo-button-reset vp-palette-demo-bg-alt vp-palette-demo-shadow"
    >
      shadow with bg alt
    </button>
    <button
      type="button"
      class="vp-palette-demo-button-reset vp-palette-demo-accent-bg vp-palette-demo-shadow"
    >
      shadow with accent
    </button>
    <button
      type="button"
      class="vp-palette-demo-button-reset vp-palette-demo-accent-hover vp-palette-demo-shadow"
    >
      shadow with accent hover
    </button>
  </div>
  <div class="vp-palette-demo-header">{{ locale.control }}</div>
  <div class="vp-palette-demo-group">
    <div class="vp-palette-demo-item">
      <label class="vp-palette-demo-label">
        control
        <input
          class="vp-palette-demo-input-reset vp-palette-demo-border vp-palette-demo-control"
        />
      </label>
    </div>
    <div class="vp-palette-demo-item">
      <label class="vp-palette-demo-label">
        control hover
        <input
          class="vp-palette-demo-input-reset vp-palette-demo-control-hover"
        />
      </label>
    </div>
    <div class="vp-palette-demo-item">
      <label class="vp-palette-demo-label">
        control disabled
        <input
          class="vp-palette-demo-input-reset vp-palette-demo-control-disabled"
          disabled
        />
      </label>
    </div>
    <div class="vp-palette-demo-item">
      <button
        type="button"
        class="vp-palette-demo-button-reset vp-palette-demo-control"
      >
        control
      </button>
      <button
        type="button"
        class="vp-palette-demo-button-reset vp-palette-demo-control-hover"
      >
        control hover
      </button>
      <button
        type="button"
        class="vp-palette-demo-button-reset vp-palette-demo-control-disabled"
      >
        control disabled
      </button>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.vp-palette-demo-header {
  margin: 0.75rem 0 0.25rem;
  font-size: 1.25rem;
}

.vp-palette-demo-button-reset {
  margin: 4px;
  padding: 4px 8px;
  border: none;
  border-radius: 8px;

  background: transparent;
  outline: none;
}

.vp-palette-demo-border-display {
  position: relative;
  text-align: center;

  &::before {
    content: ' ';

    position: absolute;
    inset-inline: 0%;
    top: 100%;

    border-width: 1px;
    border-style: solid;
    border-color: inherit;
  }
}

.vp-palette-demo-input-reset {
  margin: 4px;
  padding: 2px 8px;
  border-radius: 8px;

  background: transparent;
  outline: none;

  line-height: 1.5;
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

.vp-palette-demo-border-hard {
  border-color: var(--vp-c-border-hard);
}

.vp-palette-demo-divider {
  border-color: var(--vp-c-divider);
}

.vp-palette-demo-shadow {
  box-shadow: 1px 2px 4px 2px var(--vp-c-shadow);
}

.vp-palette-demo-text {
  color: var(--vp-c-text);
}

.vp-palette-demo-text-mute {
  color: var(--vp-c-text-mute);
}

.vp-palette-demo-text-subtle {
  color: var(--vp-c-text-subtle);
}

.vp-palette-demo-accent {
  color: var(--vp-c-accent);
}

.vp-palette-demo-accent-bg {
  background: var(--vp-c-accent-bg);
  color: var(--vp-c-accent-text);
}

.vp-palette-demo-accent-hover {
  background: var(--vp-c-accent-hover);
  color: var(--vp-c-accent-text);
}

.vp-palette-demo-accent-soft {
  background: var(--vp-c-accent-soft);
  color: var(--vp-c-accent);
}

.vp-palette-demo-control {
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-control);
}

.vp-palette-demo-control-hover {
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-control-hover);
}

.vp-palette-demo-control-disabled {
  border: 1px solid var(--vp-c-border);
  background: var(--vp-c-control-disabled);
}
</style>
