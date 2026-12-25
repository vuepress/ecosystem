---
icon: pilcrow-left
---

# RTL

<NpmBadge package="@vuepress/plugin-rtl" />

此插件在配置的语言上设置文本方向为 RTL。

## 使用方法 {#usage}

```bash
npm i -D @vuepress/plugin-rtl@next
```

```ts title=".vuepress/config.ts"
import { rtlPlugin } from '@vuepress/plugin-rtl'

export default {
  plugins: [
    rtlPlugin({
      // 配置项
      locales: ['/ar/'],
    }),
  ],
}
```

## 示例 {#demo}

<ToggleRTLButton />

## 指南 {#guide}

对于 RTL 语言，`html` 元素的属性、类名与 `direction` 内联样式会由构建产物页面 head 中的脚本在首次绘制前应用，因此页面会直接以从右到左的方向渲染，不会先以从左到右的布局闪现。在 head 中尚不存在的选择器及其类名会在水合后应用。开发模式下，方向会在水合后应用，因此可能出现闪烁。

脚本会在应用 RTL 状态前记录原始值。离开 RTL 语言时，这些原始值会被恢复。由于其他语言的文本方向为从左到右，当 `html` 元素原本没有 `dir` 属性时，它会被设置为 `ltr`。因此当选择器在 `html` 元素上配置了 `dir` 时，非 RTL 页面会具有明确的方向。

## 选项 {#options}

::: fields
@`locales` type=`string[]` default=`['/']`

启用 RTL 布局的语言路径。

@`selector` type=SelectorOptions default=`{ 'html': { dir: 'rtl' } }`

启用 RTL 布局的选择器配置。默认设置意味着在 RTL 语言中，`html` 元素的 `dir` 属性将被设置为 `rtl`。

其类型为：

```ts
interface SelectorOptions {
  [cssSelector: string]: {
    [attr: string]: string
  }
}
```

:::

<script setup>
import ToggleRTLButton from '@source/.vuepress/components/ToggleRTLButton.vue'
</script>
