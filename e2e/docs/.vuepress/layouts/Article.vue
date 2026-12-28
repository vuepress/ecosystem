<!-- oxlint-disable vue/multi-word-component-names -->
<script setup lang="ts">
import { useBlogType } from '@vuepress/plugin-blog/client'
import ParentLayout from '@vuepress/theme-classic/layouts/Layout.vue'

import ArticleList from '../components/ArticleList.vue'
import type { ArticleInfo } from '../components/ArticleList.vue'

const articles = useBlogType<ArticleInfo>('article')
</script>

<template>
  <ParentLayout>
    <template #page>
      <main class="page">
        <ArticleList :items="articles.items" />
      </main>
    </template>
  </ParentLayout>
</template>
