<script setup lang="ts">
import { useData } from '@theme/useData'

defineProps<{
  /**
   * Whether the sidebar is open
   *
   * 侧边栏是否已打开
   */
  open?: boolean
}>()

defineEmits<{ toggle: [] }>()

const { themeLocale } = useData()
</script>

<template>
  <button
    class="vp-toggle-sidebar-button"
    type="button"
    :title="themeLocale.toggleSidebar"
    :aria-expanded="open"
    :aria-label="themeLocale.toggleSidebar"
    @click="$emit('toggle')"
  >
    <span class="icon" aria-hidden="true">
      <span></span>
      <span></span>
      <span></span>
    </span>
  </button>
</template>

<style lang="scss">
/* stylelint-disable max-nesting-depth */
@use '../styles/variables' as *;

.vp-toggle-sidebar-button {
  position: absolute;
  inset-inline-start: 1rem;
  top: 0.6rem;

  display: none;

  padding: 0.6rem;
  border: none;

  background-color: transparent;
  color: inherit;

  font: inherit;

  cursor: pointer;

  @media screen and (max-width: $MQMobile) {
    display: block;
  }

  .icon {
    display: flex;
    flex-flow: column;
    align-items: center;
    justify-content: center;

    width: 1.25rem;
    height: 1.25rem;

    cursor: inherit;

    span {
      display: inline-block;

      width: 100%;
      height: 2px;
      border-radius: 2px;

      background-color: var(--vp-c-text);

      transition: transform var(--vp-t-transform);

      &:nth-child(2) {
        margin: 6px 0;
      }

      .vp-theme-container.sidebar-open & {
        &:nth-child(1) {
          transform: rotate(45deg) translate3d(5.5px, 5.5px, 0);
        }

        &:nth-child(2) {
          transform: scale3d(0, 1, 1);
        }

        &:nth-child(3) {
          transform: rotate(-45deg) translate3d(6px, -6px, 0);
        }

        &:nth-child(1),
        &:nth-child(3) {
          transform-origin: center;
        }
      }
    }
  }
}
</style>
