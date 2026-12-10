---
icon: hammer
---

# theme-helper

<NpmBadge package="@vuepress/theme-helper" />

VuePress 主题开发者的工具包。

该包提供主题功能的公共部分，这些功能只依赖站点的页面：读取页面、把它们规范化为固定的数据结构并为客户端生成数据。主题仍保留自己的选项、自己的条目结构与自己的渲染方式。

目前它提供 _根据文件结构生成侧边栏_ 与 _编辑链接_ 功能，以及两者所需的页面数据扩展。

## Usage

```bash
npm i @vuepress/theme-helper@next
```

`@vuepress/theme-default` 与 `@vuepress/theme-classic` 都使用了该包。主题开发者可以依赖它来支持侧边栏结构与编辑链接功能。

## Guide

### 根据文件结构生成侧边栏 {#generating-the-sidebar-from-the-file-structure}

该功能分为两部分：Node 端根据页面生成数据，客户端把数据解析为主题自己的条目。主题通过 `createSidebarStructureHelper()` 创建的工具描述自己的条目：

```ts title="src/node/myTheme.ts"
import {
  createSidebarStructureHelper,
  extendsPageData,
} from '@vuepress/theme-helper'

import type { MyThemeItem } from '../shared/index.js'

const sidebarHelper = createSidebarStructureHelper<MyThemeItem>({
  // 主题数据，用于找到使用 `'structure'` 的范围
  themeData: resolveThemeData(options),

  // 主题选项中分组条目的形状，默认为默认主题的键名
  childrenKey: 'items',
  prefixKey: 'base',

  sorter: options.sidebarSorter,

  // 自定义页面的条目
  pageInfoGetter: (info, page, defaults) => ({
    ...defaults,
    // `badge` 是主题自己的 frontmatter 字段，工具并不知道它
    ...(page?.frontmatter.badge ? { badge: page.frontmatter.badge } : {}),
  }),

  // 自定义目录的条目
  dirInfoGetter: (info, _page, defaults) => ({
    ...defaults,
    // 把 `collapsible` / `expanded` 映射为主题自己的字段
    ...(info.collapsible ? { collapsed: !info.expanded } : {}),
  }),
})

export const myTheme = (options: MyThemeOptions = {}): Theme => ({
  name: 'my-theme',
  onPrepared: (app) => sidebarHelper.prepare(app),
  onWatched: (app, watchers) => {
    sidebarHelper.watch(app, watchers)
  },
})
```

工具会根据主题数据自动查找范围，即侧边栏选项（多语言、多侧边栏键或分组对象）中的 `'structure'` 值与 `items: 'structure'` 的分组条目。`childrenKey` 与 `prefixKey` 默认使用默认主题的 `'items'` 与 `'base'`，经典主题传入 `'children'` 与 `'prefix'`。如果侧边栏选项的结构不同，可以通过 `getScopes()` 自定义。

getter 会收到条目规范化的 `SidebarInfo`、它对应的页面（目录为索引页）以及工具默认生成的条目。默认条目由规范化字段构建，见[规范化的侧边栏信息](#normalized-sidebar-information)。getter 可以添加主题自己的字段，也可以返回 `null` 以跳过该条目。目录的子项由工具按 `childrenKey` 附加。

`prepare()` 会写入 `@temp/theme-helper/sidebar.js`，它按路由范围导出生成的数据。即使没有任何范围也必须调用，以保证生成模块存在。`watch()` 会在开发模式下监听生成的页面并重新生成数据，且只在至少有一个范围时注册监听器。

在客户端，`getSidebarStructure()` 读取某个范围的数据，并返回经过 getter 自定义的条目。范围会被规范化，因此开头与结尾的斜线都可以省略。它由 `@vuepress/theme-helper/client/sidebar` 导出，因此导入客户端时不需要生成模块：

```ts title="src/client/composables/useSidebar.ts"
import { getSidebarStructure } from '@vuepress/theme-helper/client/sidebar'

import type { MyThemeItem } from '../shared/index.js'

const guideItems = getSidebarStructure<MyThemeItem>('/guide/')
```

### 规范化的侧边栏信息 {#normalized-sidebar-information}

`getSidebarInfo()` 读取页面并把每个页面与目录规范化为同一种数据结构，因此主题不需要自己遍历页面：

- 页面会成为 `SidebarFileInfo`，包含 `text`、`link`、`icon`、`date`（规范化为 `Date`）、`order` 与 `pageData`；
- 目录会成为 `SidebarDirInfo`，包含相同的字段，外加 `collapsible`、`expanded`、`children`，以及其索引页的 `pageData`（没有索引页时为 `null`）。

工具生成的默认条目由这些字段构建：它始终包含 `text`，页面或目录有链接与图标时会包含 `link` 与 `icon`，目录条目还包含 `collapsible` 与 `expanded`。当主题的字段与规范化字段不同时，主题在 getter 中映射。默认主题直接使用 `collapsible` 与 `expanded`，因此不需要为它们写 getter。

### 默认的 frontmatter 映射 {#default-frontmatter-mapping}

内置的信息构建器会读取一些 frontmatter 字段，并把它们规范化到同名的内部 key。它们只是工具的默认约定，而不是主题的要求：主题可以在自己的 getter 中读取任意其他 frontmatter，规范化后的数据也不依赖这些字段。

| 字段         | 位置     | 规范化结果                   |
| ------------ | -------- | ---------------------------- |
| `shortTitle` | 任意页面 | `text`，没有时回退到页面标题 |
| `icon`       | 任意页面 | `icon`                       |
| `order`      | 任意页面 | `order`，未设置时为 `null`   |
| `date`       | 任意页面 | `date`，解析为 `Date`        |
| `index`      | 任意页面 | 为 `false` 时跳过该页面      |
| `dir`        | 索引页   | 分组的字段，见下文           |

目录的 `dir` 选项从其索引页的 frontmatter 中读取，索引页为 `README.md` 或 `index.md`，VuePress 会将它们都发布在目录路径上：

```md title="guide/README.md"
---
dir:
  text: Guide
  icon: guide
  collapsible: true
  expanded: false
  link: true
  index: true
  order: 1
---
```

- `text`：规范化为分组的 `text`，没有时回退到索引页的标题。
- `icon`：规范化为分组的 `icon`。
- `collapsible`：规范化为分组的 `collapsible`，默认为 `true`。
- `expanded`：规范化为分组的 `expanded`，默认为 `false`。仅在分组可折叠时生效。
- `link`：索引页是否作为分组的链接而不是子条目，默认为 `false`。
- `index`：设为 `false` 可将整个目录从侧边栏中隐藏。
- `order`：规范化为分组的 `order`，未设置时为 `null`。

### 排序条目 {#sorting-the-items}

`getSidebarSorter()` 会把主题的 `sidebarSorter` 选项转换为比较函数。该选项接受关键字、函数或它们的数组：

```ts
export default defineUserConfig({
  theme: defaultTheme({
    sidebarSorter: ['readme', 'order', 'title', 'filename'],
  }),
})
```

关键字有：

- `'readme'`：把目录的索引页排在最前。
- `'order'`：按规范化后的 `order` 排序：正数升序，其次是没有 order 的条目，最后是负数升序，因此 `-2` 排在 `-1` 之前。
- `'date'` 与 `'date-desc'`：按规范化后的 `date` 升序、降序排序。
- `'filename'`：按文件名自然排序，同名时文件排在目录之前。
- `'title'`：按条目文本自然排序。

函数接受两个 `SidebarInfo` 条目并返回数字，与 `Array.prototype.sort()` 的回调相同。默认值为 `['readme', 'order', 'title', 'filename']`。

### 生成编辑链接 {#generating-the-edit-link}

编辑链接由主题的仓库选项与页面的相对文件路径生成。主题在 `extendsPage` 钩子中调用 `extendsPageData()` 保存相对文件路径与页面标题，然后在客户端使用 `useEditLink()`：

```ts title="src/node/myTheme.ts"
import { extendsPageData } from '@vuepress/theme-helper'

export const myTheme = (): Theme => ({
  extendsPage: (page) => {
    extendsPageData(page)
  },
})
```

```ts title="src/client/components/PageMeta.vue"
import { useEditLink } from '@vuepress/theme-helper/client'

const editLink = useEditLink()
```

helper 读取的主题配置由 `EditLinkThemeData` 定义，页面 frontmatter 可以覆盖 `editLink` 与 `editLinkPattern`。自定义的 `editLinkPattern` 优先级更高且无需设置仓库，但使用 `:repo` / `:branch` 占位符的模式仍需设置 `docsRepo`。未设置时会根据 `repo` / `docsRepo` 推导链接。支持的仓库的默认模式由 `EDIT_LINK_PATTERNS` 提供。

### 扩展页面数据 {#extending-the-page-data}

`extendsPageData()` 会将页面的相对文件路径保存到 `page.data.filePathRelative`，将页面标题保存到 `page.routeMeta.title`。主题使用它们生成编辑链接以及导航栏和侧边栏的链接。

## Node API

### extendsPageData

::: fields
@`page` type=`Page` required

需要扩展的页面，通常是 `extendsPage` 钩子的参数。
:::

它会将相对文件路径保存到 `page.data.filePathRelative`，将页面标题保存到 `page.routeMeta.title`。

### createSidebarStructureHelper

创建根据文件结构生成主题侧边栏数据的工具。这是推荐的 API，下面的底层函数都基于同一套流程。

::: fields
@`themeData` type=object required

主题数据，即主题的根配置与 `locales` 配置。

@`getScopes` type=`(themeData: object) => string[]`

自定义返回需要生成的路由范围的函数，它会取代根据侧边栏选项检测到的范围。

@`childrenKey` type=string default=`'items'`

分组条目中保存子项的字段名。

@`prefixKey` type=string default=`'base'`

分组条目中保存前缀的字段名。

@`sorter` type=`SidebarSorter`

主题的排序器选项。

@`pageInfoGetter` type=`(info: SidebarFileInfo, page: Page | undefined, defaults: Item) => Partial<Item> | null`

自定义页面的条目。它接收默认条目，可以返回 `null` 以跳过该页面。

@`dirInfoGetter` type=`(info: SidebarDirInfo, indexPage: Page | null, defaults: Item) => Partial<Item> | null`

自定义目录的条目。它接收默认条目，可以返回 `null` 以跳过该目录。
:::

工具会返回：

- `scopes`：规范化后的范围。
- `getData(app)`：生成的 `SidebarStructureData<Item>`。
- `prepare(app)`：把生成的数据写入 `@temp/theme-helper/sidebar.js`。
- `watch(app, watchers)`：在开发模式下监听生成的页面并重新生成数据，且只在至少有一个范围时注册监听器。

### getSidebarStructureScopes

::: fields
@`themeData` type=object required

主题数据，即主题的根配置与 `locales` 配置。根配置会与匹配的语言配置合并，与客户端的行为一致。

@`childrenKey` type=string default=`'items'`

分组条目中保存子项的字段名，如 `'items'` 或 `'children'`。

@`prefixKey` type=string default=`'base'`

分组条目中保存前缀的字段名，如 `'base'` 或 `'prefix'`。
:::

它返回规范化后的范围，如 `['/', '/guide/']`。侧边栏选项接受特殊值 `'structure'`，分组条目接受 `children: 'structure'`（或 `items: 'structure'`），并以其前缀作为范围。多侧边栏的键是相对站点根目录的路由范围，因此相对语言的键永远不会匹配。

### getStructureInfo

::: fields
@`pages` type=`Page[]` required

站点的页面。

@`scope` type=string required

作为文件路径的路由范围，不带前导斜线并带结尾斜线，如 `'guide/'`，根目录为 `''`。
:::

它返回该范围的目录结构：`StructureDirInfo` 与 `StructureFileInfo` 条目，它们按路径嵌套并排序。

### getSidebarInfo

::: fields
@`pages` type=`Page[]` required

站点的页面。

@`sorters` type=`SidebarSorterFunction[]` required

比较函数，通常由 `getSidebarSorter()` 得到。

@`scope` type=string required

作为文件路径的路由范围，不带前导斜线并带结尾斜线。
:::

它把该范围的结构转换为规范化的 `SidebarInfo` 条目：隐藏的页面会被跳过，每个条目的文本、链接、图标、日期、顺序与分组状态由默认的 frontmatter 映射解析。

### isIndexFile

它判断文件名是否是目录的索引页，即 `README.md` 或 `index.md`。VuePress 会将这两者都发布到其所在目录的路径上。

### getSidebarStructureData

::: fields
@`scopes` type=`string[]` required

路由范围，由 `getSidebarStructureScopes()` 返回。

@`sorter` type=`SidebarSorter`

主题的排序器选项。

@`childrenKey` type=string default=`'items'`

分组条目中保存子项的字段名。

@`pageInfoGetter` type=`SidebarPageInfoGetter`

页面条目的 getter。

@`dirInfoGetter` type=`SidebarDirInfoGetter`

目录条目的 getter。
:::

它返回生成的 `SidebarStructureData<Item>`，以规范化后的范围为键。默认条目始终包含 `text`，页面或目录有链接与图标时会包含 `link` 与 `icon`，目录条目还包含 `collapsible` 与 `expanded`，因此主题的 getter 在此基础上添加或覆盖自己的条目字段。

### prepareSidebarData

它接受与 `getSidebarStructureData()` 相同的选项，并把生成的数据写入 `@temp/theme-helper/sidebar.js`。

### watchSidebarData

它接受与 `getSidebarStructureData()` 相同的选项，并在开发模式下监听 app 生成的页面。监听器会被添加到 `onWatched` 钩子的 `watchers` 参数中。

## Client API

`getSidebarStructure` 与 `sidebarData` 由 `@vuepress/theme-helper/client/sidebar` 导出，其余辅助函数由 `@vuepress/theme-helper/client` 导出。

### getSidebarStructure

```ts
const items = getSidebarStructure<MyThemeItem>('/guide/')
```

它返回某个范围生成的条目，类型由泛型参数指定；当该范围未被生成时返回空数组。

### sidebarData

从生成模块读取的原始 `SidebarStructureData`，以规范化后的范围为键。

### resolveAutoLink

```ts
const { link, notFound, text, icon } = resolveAutoLink('/guide/README.md')
// { link: '/guide/', notFound: false, text: 'Guide', icon: 'lucide:book' }
```

它使用路由表解析链接，因此 `README.md`、`*.md` 与不带扩展名的路径会指向真实路由。文本回退为目标页面的标题，只有页面元信息包含图标时才会返回 `icon`，路由缺失时链接原样保留。

### resolveLinkMeta

```ts
const { text, icon } = resolveLinkMeta('/guide/README.md')
```

它只返回目标页面的文本与图标，路由缺失时返回空对象。

### resolveScopedLink

```ts
const link = resolveScopedLink('config.md', '/guide/')
// '/guide/config.md'
```

它把相对链接放入作用域。绝对链接、外部链接、协议链接、哈希与查询链接保持原样，空链接解析为作用域本身。相同逻辑也以 `resolvePrefix(prefix, path)` 提供，参数顺序对应经典主题的 `prefix` 选项。

### resolveDirectoryScope

```ts
const scope = resolveDirectoryScope('guide')
// '/guide/'
```

它将目录的作用域规范化为以斜线开头和结尾。不以斜线开头的值始终相对于站点根目录解析，与页面路由路径的处理方式一致。

### resolveGroupScope

```ts
const scope = resolveGroupScope('api/', '/guide/')
// '/guide/api/'
```

它从分组的 `base` 解析分组的作用域，不以斜杠开头的 base 相对于父分组的作用域。

### useEditLink

```ts
const editLink: ComputedRef<{ text: string; link: string } | null> =
  useEditLink()
```

它从主题数据与页面 frontmatter 解析当前页面的编辑链接。编辑链接被禁用或无法解析时返回 `null`。自定义的 `editLinkPattern` 无需设置 `docsRepo`，但使用 `:repo` / `:branch` 占位符的模式仍需设置它。

### resolveEditLink

::: fields
@`docsRepo` type=string required

文档仓库的链接或 `owner/repo`。

@`docsBranch` type=string default=`'main'`

文档仓库的分支。

@`docsDir` type=string default=`''`

文档在仓库中的目录。

@`filePathRelative` type=`string | null` required

页面的相对文件路径。

@`editLinkPattern` type=string

自定义的编辑链接模式，它会覆盖仓库的默认模式。
:::

它返回编辑链接，无法解析时返回 `null`。`EDIT_LINK_PATTERNS` 常量提供支持的仓库的默认模式。

### resolveEditLinkUrl

```ts
const link = resolveEditLinkUrl({
  pattern: 'https://github.com/vuepress/ecosystem/edit/main/:path',
  filePathRelative: 'guide/getting-started.md',
  docsRepo: 'vuepress/ecosystem',
})
// 'https://github.com/vuepress/ecosystem/edit/main/guide/getting-started.md'
```

它根据模式与页面数据解析编辑链接，是两个主题的 `useEditLink` composable 共享的部分。

字符串模式会把 `:path` 替换为加了 `docsDir` 前缀的页面相对文件路径，并在设置 `docsRepo` 时替换 `:repo` 与 `:branch`（`docsBranch` 默认为 `main`）。未提供模式时使用仓库的默认模式。函数模式会接收页面数据，模式返回空值时结果为 `null`。

页面没有相对文件路径，或既没有模式也没有可识别的仓库时，它返回 `null`。

### resolveRepoType

```ts
const repoType: RepoType = resolveRepoType('vuepress/ecosystem') // 'GitHub'
```

它解析仓库的类型：`'GitHub'`、`'GitLab'`、`'Gitee'`、`'Bitbucket'` 或 `null`。

## 共享 API

### normalize

```ts
normalize('/guide/README.md') // '/guide/'
```

移除 hash、查询参数、`index` / `README` 文件名以及 `.md` / `.html` 扩展名，使页面的每一种路径写法都以相同形式比较。

### isLinkActive

```ts
const active = isLinkActive('guide/install.html', '', '/guide/', {
  exact: false,
})
```

判断链接在当前路由下是否激活。未启用 `exact` 时子路径同样算激活，`activeMatch` 则用正则匹配路由。

### isActive

```ts
isActive('guide/install.html', '#usage', '/guide/install.html#usage')
```

判断当前路由是否匹配给定路径，默认会一并比较 hash（设置 `skipHashCheck` 可跳过）。

### hasActiveLink

```ts
const active = hasActiveLink('guide/install.html', '', sidebarItems)
```

遍历侧边栏条目，返回其中是否有激活的链接。子项字段同时支持 `items` 与 `children`，条目的链接默认按完全匹配处理。第四个参数传 `true` 可跳过 hash 比较，例如只关心路径的页面。

### tryDecodePath

```ts
tryDecodePath('/zh/%E6%8C%87%E5%8D%97/') // '/zh/指南/'
tryDecodePath('/100%') // '/100%'
```

解码百分号编码的路由路径。`%2F`、`%23`、`%3F` 等保留字符会保持编码状态，这是整条路径的正确形式；遇到非法的转义时返回原始路径，因此坏链接不会抛错。`normalize()` 依赖它。

以上辅助函数从 `@vuepress/theme-helper/shared` 导出，主题在客户端与服务端都可以使用。

## 类型

公共约定的类型从包入口与 `shared` 入口导出：

- `EditLinkThemeData`、`EditLinkFrontmatter`、`EditLinkPageData`：编辑链接的主题配置、frontmatter 与页面数据。主题可以在自己的类型中扩展它们。
- `SidebarItemInfo`、`SidebarFileInfo`、`SidebarDirInfo`、`SidebarInfo`：页面或目录的规范化信息。
- `SidebarFrontmatter`、`SidebarDirOptions`：内置 `getSidebarInfo()` 读取的默认 frontmatter 字段与目录分组选项。
- `SidebarStructureData`、`SidebarStructureItem`、`SidebarStructureHelper`、`SidebarStructureHelperOptions`、`SidebarPageInfoGetter`、`SidebarDirInfoGetter`、`SidebarSorter`、`SidebarSorterFunction`、`SidebarSorterKeyword`：生成的侧边栏数据的类型。
