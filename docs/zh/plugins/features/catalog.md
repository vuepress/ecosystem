---
icon: list-tree
---

# catalog

<NpmBadge package="@vuepress/plugin-catalog" />

此插件可以自动生成目录页面，并提供目录组件。

## 使用方法 {#usage}

```bash
npm i -D @vuepress/plugin-catalog@next
```

```ts title=".vuepress/config.ts"
import { catalogPlugin } from '@vuepress/plugin-catalog'

export default {
  plugins: [
    catalogPlugin({
      // 你的选项
    }),
  ],
}
```

## 指南 {#guide}

### 生成的页面 {#generated-pages}

对于每个页面，插件会为其每个上级目录生成目录页，从最深的目录一直到该页面所属的语言目录。已有页面或被排除的目录会被跳过。非根语言目录下的页面若 permalink 指向该语言目录之外，则不会生成目录页。

### 目录信息 {#catalog-info}

首先，你需要在路由元信息中设置目录信息：

```ts title=".vuepress/config.ts"
import { catalogPlugin } from '@vuepress/plugin-catalog'

export default {
  extendsPage: (page) => {
    // 在 routeMeta 中设置目录信息
    page.routeMeta = {
      // 目录标题
      title: page.title,
      // ... 其他信息
    }
  },
}
```

然后导入 `defineCatalogInfoGetter` 并在[客户端配置文件][client-config]中使用它来从路由元信息中提取目录信息。

```ts title=".vuepress/client.ts"
import { defineCatalogInfoGetter } from '@vuepress/plugin-catalog/client'

defineCatalogInfoGetter((meta) => (meta.title ? { title: meta.title } : null))
```

目录信息应包含：

- `title`：目录标题
- `order`：目录顺序（可选）
- `content`：目录内容组件（可选）

### 通过 order 排序 {#sorting-with-order}

插件会按以下顺序通过 `order` 对页面进行排序：

```:no-line-numbers
// 正数按从小到大排列
order 1 的项目
order 2 的项目
...
order 10 的项目
...
// 无 order 的项目
无 order 的项目
无 order 的项目
...
// 负数按从小到大排列
order -10 的项目
// ...
order -2 的项目
order -1 的项目
```

## 选项 {#options}

:::: fields
@`level` type=`1 | 2 | 3` default=`3` built-in="仅限内置组件"

目录项级别的最大深度。

@`index` type=boolean built-in="仅限内置组件"

是否显示目录索引。

@`frontmatter` type=`(path: string, app: App) => PageFrontmatter`

生成页面的 Frontmatter 获取器，其中 `app` 为 VuePress 应用实例。

```ts title=".vuepress/config.ts"
import { catalogPlugin } from '@vuepress/plugin-catalog'

export default {
  plugins: [
    catalogPlugin({
      frontmatter: (path, app) => ({
        // 你想要的 frontmatter
        // 你可以自定义标题、作者、时间等
      }),
    }),
  ],
}
```

@`exclude` type=`(RegExp | string)[]` default=`[]`

需要排除的目录页路径。字符串按目录页路径精确匹配，而正则表达式可以匹配路径的任意部分。

- `"/foo/"` 仅排除 `/foo/` 文件夹的目录页生成。
- `/^\/foo\//` 排除 `/foo/` 文件夹及其子文件夹的目录页生成。

::: tip 404 页面会被自动排除。

:::

@`component` type=string

用作目录的组件名称。

默认情况下，插件会注册并使用 `<Catalog />` 组件。

@`locales` type=`CatalogPluginLocaleConfig`

目录组件的多语言配置。

参考：[多语言配置](../supported-locales.md)。

@@`locales.<localePath>.title` type=string

目录标题文字。

@@`locales.<localePath>.empty` type=string

空目录提示文字。
::::

## 客户端选项 {#client-options}

### defineCatalogInfoGetter

```ts
interface CatalogInfo {
  /** 目录标题 */
  title: string
  /** 目录顺序 */
  order?: number
  /** 目录内容 */
  content?: Component
}

type CatalogInfoGetter = (meta: Record<string, unknown>) => CatalogInfo | null

const defineCatalogInfoGetter: (options: CatalogInfoGetter) => void
```

自定义如何从路由元信息中提取目录信息。

## 组件 {#components}

### Catalog

- 详情：

  该插件默认会全局注册一个 `<Catalog />` 组件（除非你设置了 `component` 选项）。

  你可以在主题布局中或直接在 Markdown 文件中使用 `<Catalog />`。

  组件支持以下属性：
  - `level`：更改显示层次深度（最大支持 3 层），默认为 `3`
  - `base`：显示指定文件夹的目录，默认显示当前文件夹目录
  - `index`：为目录项添加索引号，默认无标号
  - `hideHeading`：隐藏组件标题，默认显示 `目录` 标题

## 样式 {#styles}

你可以通过 CSS 变量来自定义目录样式：

@[code](@vuepress/plugin-catalog/src/client/styles/vars.css)

[client-config]: https://vuepress.dev/zh/guide/configuration.html#%E5%AE%A2%E6%88%B7%E7%AB%AF%E9%85%8D%E7%BD%AE%E6%96%87%E4%BB%B6
