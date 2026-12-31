<script setup lang="ts">
import { Content } from 'vuepress/client'
</script>

<template>
  <div class="vp-page">
    <slot name="page-top" />
    <Content />
    <slot name="page-bottom" />
  </div>
</template>
