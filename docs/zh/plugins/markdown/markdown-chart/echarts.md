---
icon: chart-scatter
---

# ECharts

为你 VuePress 站点中的 Markdown 文件添加 [ECharts][] 支持。

[echarts]: https://echarts.apache.org/zh/index.html

<!-- more -->

## 安装 {#installation}

在你的项目中安装 [ECharts][]：

::: code-tabs#shell

@tab pnpm

```bash
pnpm add -D echarts
```

@tab yarn

```bash
yarn add -D echarts
```

@tab npm

```bash
npm i -D echarts
```

:::

然后通过以下方式启用：

```ts {7} title=".vuepress/config.ts"
import { markdownChartPlugin } from '@vuepress/plugin-markdown-chart'

export default {
  plugins: [
    markdownChartPlugin({
      // 启用 ECharts
      echarts: true,
    }),
  ],
}
```

<!-- #region after -->

## 格式 {#syntax}

### 使用 JSON {#with-json}

如果你可以很轻松的生成数据，你可以直接通过一个 JSON 代码块来提供 ECharts 配置:

````md
::: echarts 标题

```json
{
  // 此处为 ECharts 图表配置
}
```

:::
````

### 使用脚本 {#with-scripts}

你应该尽可能使用 `json` 代码块来提供你的 ECharts 配置，但如果需要动态生成数据，你也可以使用脚本块。

`js` 或 `javascript` 代码块均受支持。在脚本中，我们会将 echarts 库作为 `echarts`，实例作为 `myChart` 暴露给你，你需要将 echarts 配置对象赋值给 `option` 变量。同时，你也可以通过设置 `width` 和 `height` 变量来设置图表大小。

::: warning

出于安全考虑，你需要手动允许特定文件中的脚本块。请在插件选项中设置 `DANGEROUS_ALLOW_SCRIPT_EXECUTION: true` 和 `DANGEROUS_SCRIPT_EXECUTION_ALLOWLIST: ['your/file/path.md']`。

:::

````md
::: echarts Title

```js
const option = {
  // 此处为 ECharts 图表配置
}
```

:::
````

::: tip

你可以使用顶级 await 和 `fetch` 来从网络请求中获取数据。

:::

## 高级 {#advanced}

你可以在[客户端配置文件][client-config]中导入并使用 `defineEChartsConfig` 来自定义 ECharts:

```ts title=".vuepress/client.ts"
import { defineEChartsConfig } from '@vuepress/plugin-markdown-chart/client'

defineEChartsConfig({
  options: {
    // 全局 ECharts 配置
  },
  setup: async () => {
    // ECharts 设置
    // 例如: await import("echarts-wordcloud")
  },
})
```

## 文档 {#docs}

相关详情，详见 [ECharts 文档](https://echarts.apache.org/handbook/zh/get-started/).

## 案例 {#demo}

:::: preview 线图

<!-- @include: @echarts/line.snippet.md -->

::::

:::: preview 柱状图

<!-- @include: @echarts/bar.snippet.md -->

::::

:::: preview 饼图

<!-- @include: @echarts/pie.snippet.md -->

::::

:::: preview 散点图

<!-- @include: @echarts/scatter.snippet.md -->

::::

:::: preview 极坐标图

<!-- @include: @echarts/polar.snippet.md -->

::::

:::: preview 烛台图

<!-- @include: @echarts/candlestick.snippet.md -->

::::

:::: preview 雷达图

<!-- @include: @echarts/radar.snippet.md -->

::::

:::: preview 热力图

<!-- @include: @echarts/heat-map.snippet.md -->

::::

:::: preview 树图

<!-- @include: @echarts/tree.snippet.md -->

::::

:::: preview 多图

<!-- @include: @echarts/multiple.snippet.md -->

::::

:::: preview 词云 (通过设置函数)

<!-- @include: @echarts/wordcloud.snippet.md -->

::::

[client-config]: https://vuepress.dev/zh/guide/configuration.html#%E5%AE%A2%E6%88%B7%E7%AB%AF%E9%85%8D%E7%BD%AE%E6%96%87%E4%BB%B6
