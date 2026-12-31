<!-- oxlint-disable vue/multi-word-component-names -->
<script setup lang="ts">
import { useBlogType } from '@vuepress/plugin-blog/client'
import ParentLayout from '@vuepress/theme-classic/layouts/Layout.vue'

import ArticleList from '../components/ArticleList.vue'
import type { ArticleInfo } from '../components/ArticleList.vue'

const timelines = useBlogType<ArticleInfo>('timeline')
</script>

<template>
  <ParentLayout>
    <template #page>
      <main class="page">
        <h1 class="timeline-title">Timeline</h1>

        <ArticleList :items="timelines.items" is-timeline />
      </main>
    </template>
  </ParentLayout>
</template>

<style lang="scss">
.timeline-title {
  padding-top: calc(var(--navbar-height) + 1rem) !important;
  text-align: center;
}
</style>
