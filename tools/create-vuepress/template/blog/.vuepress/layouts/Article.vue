<script setup>
import { useBlogType } from '@vuepress/plugin-blog/client'
import theme from '@vuepress/theme-default/client'

import ArticleList from '../components/ArticleList.vue'

const ParentLayout = theme.Layout

const articles = useBlogType('article')
</script>

<template>
  <ParentLayout>
    <template #page-top>
      <main class="page">
        <ArticleList :items="articles.items" />
      </main>
    </template>
  </ParentLayout>
</template>
