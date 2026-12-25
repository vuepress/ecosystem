---
icon: paintbrush-vertical
---

# 样式 {#styles}

提供了如下样式文件。

## 规范化 {#normalize}

`@vuepress/helper/normalize.css` 是一个 CSS 文件，用于规范化浏览器的默认样式。推荐在社区主题中引入它。

## 颜色 {#colors}

`@vuepress/helper/colors.css` 提供默认的 `--vp-c-*` 色板，包括 `--vp-c-white`、`--vp-c-black`，以及 `grey`、`indigo`、`purple`、`blue`、`green`、`yellow` 和 `red` 颜色。每种颜色都有 `-text`、`-hover`、`-bg` 和 `-soft` 变体。色板会随 `[data-theme='dark']` 自动切换。

## 消息 {#message}

`@vuepress/helper/message.css` 提供 [`Message`](./client.md#message) 客户端工具的样式。它定义了消息容器、消息项以及进入/离开动画。

你可以通过以下 CSS 变量自定义它：

- `--message-offset`：距离视口顶部的偏移量，默认为 `calc(var(--vp-header-offset, 3.6rem) + 1rem)`。
- `--message-timing-duration`：进入/离开动画的持续时间，默认为 `0.3s`。
- `--message-timing-function`：进入/离开动画的缓动函数，默认为 `ease-in-out`。
- `--message-gap`：消息之间的间距，默认为 `0.5rem`。

## 仅屏幕阅读器可见 {#screen-reader-only}

`@vuepress/helper/sr-only.css` 提供 `.sr-only` 类，用于在视觉上隐藏元素，同时保持其对屏幕阅读器可见。

```html
<span class="sr-only">供屏幕阅读器读取的补充信息</span>
```

## 过渡 {#transitions}

`@vuepress/helper/transition/*.css` 是一组提供元素过渡效果的 CSS 文件集合，推荐在社区主题中按需导入使用。

- `fade-in.css`
- `fade-in-up.css`
- `fade-in-down.css`
- `fade-in-left.css`
- `fade-in-right.css`
- `fade-in-scale-up.css`
- `fade-in-height-expand.css`
- `fade-in-width-expand.css`
- `slide-in-up.css`
- `slide-in-down.css`
- `slide-in-left.css`
- `slide-in-right.css`

**使用：**

```vue
<script setup>
import { ref } from 'vue'

import '@vuepress/helper/transition/fade-in.css'

const show = ref(true)
</script>

<template>
  <Transition name="fade-in">
    <div v-show="show">...</div>
  </Transition>
</template>
```

**CSS 变量：**

```css
:root {
  /* general transitions variables */

  --transition-ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
  --transition-ease-out: cubic-bezier(0, 0, 0.2, 1);
  --transition-ease-in: cubic-bezier(0.4, 0, 1, 1);
  --transition-duration: 0.2s;
  --transition-slow-duration: 0.3s;
  --transition-enter-duration: var(--transition-duration);
  --transition-leave-duration: var(--transition-duration);
  --transition-delay: 0.1s;

  /* specific transitions variables */

  --transition-fade-in-up-offset: 10px;
  --transition-fade-in-down-offset: -10px;
  --transition-fade-in-left-offset: 10px;
  --transition-fade-in-right-offset: -10px;

  --transition-fade-in-scale-up-scale: 0.9;
  --transition-fade-in-scale-up-duration: var(--transition-duration);
  --transition-fade-in-scale-up-origin: inherit;

  --transition-slide-in-up-offset: 100%;
  --transition-slide-in-down-offset: -100%;
  --transition-slide-in-left-offset: 100%;
  --transition-slide-in-right-offset: -100%;
}
```

## SCSS 工具 {#scss-utilities}

`@vuepress/helper` 还通过其 `sass` 入口提供 SCSS 函数和混入：

```scss
@use 'pkg:@vuepress/helper' as helper;

:root {
  @include helper.color-palette('accent', #5086a1);
}

.icon {
  @include helper.mask-svg('<svg viewBox="0 0 24 24"><path d="..." /></svg>');
}
```

可用的工具：

- `helper.get-soft-color($color)`、`helper.get-hover-color($color)` 和 `helper.get-background-color($color)`：根据颜色派生 `-soft`、`-hover` 和 `-bg` 颜色。
- `helper.color-palette($name, $color)` 混入：输出 `--vp-c-<name>`、`--vp-c-<name>-hover`、`--vp-c-<name>-bg` 和 `--vp-c-<name>-soft`。
- `helper.encode-svg($svg)` 函数：将 SVG 编码为 `url('data:image/svg+xml;utf8,...')` 值。
- `helper.background-svg($svg)` 混入：将编码后的 SVG 设置为背景图像。
- `helper.mask-svg($svg, $color: currentColor)` 混入：将编码后的 SVG 用作遮罩图像。
