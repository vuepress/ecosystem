---
icon: database-zap
---

# cache

<NpmBadge package="@vuepress/plugin-cache" />

该插件 用于解决 VuePress 启动耗时过长 的问题。

通过在首次启动 VuePress 开发服务时，对 `markdown render` 建立缓存，在二次启动时，直接读取缓存跳过
不必要的 `markdown render` ，从而加快启动速度。

缓存的键包含页面内容、配置传入页面的 frontmatter（Markdown 文件里的 frontmatter 属于页面内容）、站点 `base`、Markdown 配置、插件的名称与顺序，以及开发/构建模式，其中任意一项在两次运行之间变化都会使缓存失效。所有页面共用的部分只在首次渲染页面时计算一次指纹，此后修改它们不会使本次运行已写入的缓存失效。

键会保留函数的源码与 `BigInt` 的数值，因此函数体变化或整数变化都会使缓存失效。其余值按 JSON 的判等方式比较，JSON 无法区分的两个值（例如一个 `RegExp` 与一个空对象）会共用同一个键。若某一页的 frontmatter 无法生成键，该页面每次都会重新渲染，不会被缓存。Markdown 配置无法序列化时会被排除在指纹之外；若应用配置完全无法生成指纹，缓存会被整体禁用。写缓存是尽力而为：如果页面的 env 仍然无法被 JSON 序列化（例如 frontmatter 里出现了 `BigInt`），页面会正常渲染，但不会被写入缓存。

::: warning 渲染期读取的内容

缓存键无法覆盖插件在渲染期读取的全部内容：其他插件在渲染时引入或包含的文件、以及插件直接写入 Markdown 解析器实例的配置都不在其中。修改这类文件或配置后，请删除 `.vuepress/.cache` 目录，从干净的缓存重新开始。

:::

## 使用方法 {#usage}

```bash
npm i -D @vuepress/plugin-cache@next
```

::: tip 作为最后一个插件使用

建议将 `cachePlugin` 放在 `plugins` 配置项中的最后一项，这能够确保缓存最大化的使用。

:::

```ts title=".vuepress/config.ts"
import { cachePlugin } from '@vuepress/plugin-cache'

export default {
  plugins: [
    // ... 其它插件

    // 作为最后一个插件使用
    cachePlugin({
      // 配置项
    }),
  ],
}
```

## 选项 {#options}

::: fields
@`type` type=`'filesystem' | 'memory'` default=`'memory'`

缓存类型。

- `'memory'`: 内存缓存，可以获得最佳的优化效果，但随着项目规模增长，内存占用更多，适合页面较少的项目。
- `'filesystem'`: 文件系统缓存，对于包含许多页面的复杂项目，建议使用。

@`enableInCI` type=boolean

在 CI 环境中是否启用缓存。

在大多数情况下，缓存插件可能会减慢 CI 的速度。

@`enableInCi` type=boolean deprecated

已废弃，将在 2.0 stable 移除（2.0 rc 阶段仍兼容），请使用 `enableInCI`。传入时会在控制台告警。

:::
