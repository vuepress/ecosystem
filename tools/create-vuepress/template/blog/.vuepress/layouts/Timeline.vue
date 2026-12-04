<script setup>
import { useBlogType } from '@vuepress/plugin-blog/client'
import theme from '@vuepress/theme-default/client'

import ArticleList from '../components/ArticleList.vue'

const ParentLayout = theme.Layout

const timelines = useBlogType('timeline')
</script>

<template>
  <ParentLayout>
    <template #page-top>
      <main class="page">
        <h1 class="timeline-title">Timeline</h1>

        <ArticleList :items="timelines.items" is-timeline />
      </main>
    </template>
  </ParentLayout>
</template>

<style lang="scss">
.timeline-title {
  text-align: center;
}
</style>
