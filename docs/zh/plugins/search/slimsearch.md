---
icon: search
---

# slimsearch

<NpmBadge package="@vuepress/plugin-slimsearch" />

一个强大的客户端搜索插件，支持自定义索引和全文搜索。

## 使用方法 {#usage}

```bash
npm i -D @vuepress/plugin-slimsearch@next
```

```ts title=".vuepress/config.ts"
import { slimsearchPlugin } from '@vuepress/plugin-slimsearch'

export default {
  plugins: [
    slimsearchPlugin({
      // 选项
    }),
  ],
}
```

## 指南 {#guide}

### 搜索索引 {#search-index}

基于 [`slimsearch`](https://mister-hope.github.io/slimsearch/)，该插件能够提供超快的搜索体验，即使在大型站点上也是如此。

默认情况下，插件只会索引标题、文章摘要以及你配置的自定义字段。如果你希望索引页面的全部内容，需要在插件选项中设置 `indexContent: true`。

如果要防止某个页面被索引，可以在其 Frontmatter 中设置 `search: false`。如果需要通过编程方式过滤页面（例如根据路径排除），可以使用 [`filter` 选项](#filter)。

### 自定义字段 {#custom-fields}

无论你是主题开发者还是普通用户，通过 Frontmatter 或 `extendsPage` 生命周期为页面添加额外数据是很常见的，在大多数情况下，你可能也希望索引这些数据。

`customFields` 选项接受一个数组，每个元素代表一个自定义搜索索引配置项。每个配置项包含两个部分：

- `getter`: 该自定义字段的获取器。这个函数接收 `page` 对象作为参数，并返回需要被索引的值（可以是字符串、字符串数组，或者在缺失时返回 `null`/`undefined`）。
- `formatter`: 控制该条目在搜索结果中如何显示的格式字符串或对象。其中 `$content` 会被替换为 `getter` 返回的实际值。如果你的站点支持多语言，也可以将其设置为对象，以便为每种语言单独设置显示格式。

这些数据将被添加到索引中，并包含在搜索结果里。

::: tip 示例：将作者添加到索引

假设你在 Frontmatter 中通过 `author` 字段添加了作者信息：

```md
---
author: 你的名字
---

你的 Markdown 内容...
```

你可以通过如下设置将作者信息添加到索引中：

```ts title=".vuepress/config.ts"
import { slimsearchPlugin } from '@vuepress/plugin-slimsearch'

export default {
  plugins: [
    slimsearchPlugin({
      customFields: [
        {
          getter: (page) => page.frontmatter.author as string | undefined,
          formatter: '作者: $content',
        },
      ],
    }),
  ],
}
```

:::

::: tip 示例：添加更新时间

假设你正在使用 `@vuepress/plugin-git` 插件，并且将中文和英文文档分别放置在 `/zh/` 和 `/` 目录下。

你可以通过以下设置来索引更新时间：

```ts title=".vuepress/config.ts"
import { slimsearchPlugin } from '@vuepress/plugin-slimsearch'
import { defineUserConfig } from 'vuepress'

export default defineUserConfig({
  // 假设你使用如下多语言配置
  locales: {
    '/': {
      lang: 'en-US',
    },
    '/zh/': {
      lang: 'zh-CN',
    },
  },

  plugins: [
    slimsearchPlugin({
      customFields: [
        {
          getter: (page) =>
            (
              page.data.git as { updatedTime?: number } | undefined
            )?.updatedTime?.toLocaleString(),
          formatter: {
            '/': 'Update time: $content',
            '/zh/': '更新时间：$content',
          },
        },
      ],
    }),
  ],
})
```

:::

## 选项 {#options}

:::: fields
@`indexContent` type=boolean

是否索引页面的全部内容。

::: tip

默认情况下，只会索引页面的标题、摘要以及你的自定义字段。如果需要索引页面的正文内容，请将此选项设置为 `true`。

:::

参见：[搜索索引](#search-index)。

@`preserveTags` type=`string[]` default=`[]`

需要在索引时保留内部内容的标签。

默认情况下，索引器只会遍历一组内置的 HTML 标签来提取文本内容，并且会索引诸如 `pre`、`code` 中的代码内容。像 `script`、`style` 这类标签，以及不在这组内置标签中的自定义标签 / 组件，其内部内容会被整体跳过，不会进入索引。

将标签名添加到 `preserveTags`，可以让索引器保留并遍历该标签的子文本，即使该标签本身不在默认的遍历集合中。标签名按小写匹配。

对于一些会将其插槽内容渲染为普通文本的自定义 Vue 组件（如 `<human-only>contents</human-only>`），你可以将其标签名添加到这里，以便在搜索索引中保留其内部内容。

@`suggestion` type=boolean default=`true`

是否在搜索时显示建议。

@`customFields` type=`CustomFieldOptions[]`

自定义索引字段配置。

参见：[自定义字段](#custom-fields)。

@@`customFields[*].getter` type=`(page: Page) => string[] | string | null | undefined` required

该自定义字段的获取器。这个函数接收 `page` 对象作为参数，并返回需要被索引的值（可以是字符串、字符串数组，或者在缺失时返回 `null`/`undefined`）。

@@`customFields[*].formatter` type=`Record<string, string> | string` default=`'$content'`

控制该条目在搜索结果中如何显示的格式字符串或对象。其中 `$content` 会被替换为 `getter` 返回的实际值。如果你的站点支持多语言，也可以将其设置为对象，以便为每种语言单独设置显示格式。

@`hotKeys` type=`(KeyOptions | string)[]` default=`[{ key: 'k', ctrl: true }, { key: '/', ctrl: true }]`

指定热键的 [event.key](http://keycode.info/)。当按下热键时，搜索框输入框将获得焦点。设置为空数组以禁用热键。

@@`hotKeys[*].key` type=string required

热键的 `event.key` 值。

@@`hotKeys[*].ctrl` type=boolean

是否同时按下 `event.ctrlKey`。

@@`hotKeys[*].shift` type=boolean

是否同时按下 `event.shiftKey`。

@@`hotKeys[*].alt` type=boolean

是否同时按下 `event.altKey`。

@@`hotKeys[*].meta` type=boolean

是否同时按下 `event.metaKey`。

@`queryHistoryCount` type=number default=`5`

最大存储的搜索查询历史记录数量，设置为 `0` 以禁用。

@`resultHistoryCount` type=number default=`5`

最大存储的匹配结果历史记录数量，设置为 `0` 以禁用。

@`searchDelay` type=number default=`150`

输入后开始搜索的延迟时间（毫秒）。

::: note

在内容庞大的站点上进行客户端搜索可能会较慢，在这种情况下，你可能需要增加此值，以确保用户在搜索开始前已完成输入。

:::

@`suggestDelay` type=number default=`0`

输入后开始自动建议的延迟时间（毫秒）。

@`filter` type=`(page: Page) => boolean` default=`() => true`

用于过滤页面的函数。

@`sortStrategy` type=`'max' | 'total'` default=`'max'`

结果排序策略。当有多个匹配结果时，`max` 表示具有更高最大分数的页面将排在前面，`total` 表示具有更高总分数的页面将排在前面。

@`worker` type=string default=`'slimsearch.worker.js'`

输出 Worker 的文件名。

@`workerIdleTimeout` type=number default=`60000`

共享搜索工作线程的空闲超时（毫秒）。`0` 表示搜索弹窗关闭后立即销毁工作线程，正数表示搜索弹窗关闭指定毫秒数后销毁，`Infinity` 表示页面存活期间永不销毁。

@`hotReload` type=boolean default="同 --debug 标志的状态"

是否在开发服务器中启用热重载。

::: note

默认情况下它是禁用的，因为对于内容庞大的站点，此功能会对性能产生巨大影响。

:::

@`indexOptions` type=SlimSearchIndexOptions

用于创建索引的选项。

参见：[自定义索引生成](#customize-index-generation)。

@@`indexOptions.tokenize` type=`(text: string, fieldName?: string) => string[]`

用于对索引字段项进行分词的函数。它只影响构建时生成的索引，因为函数无法被嵌入到搜索 Worker 中。

@@`indexOptions.processTerm` type=`(term: string) => string[] | string | false | null | undefined`

用于处理或标准化索引字段中词条的函数。它只影响构建时生成的索引，因为函数无法被嵌入到搜索 Worker 中。

@`indexLocaleOptions` type=`Record<string, SlimSearchIndexOptions>`

每个语言环境用于创建索引的选项，对象键应为语言环境路径。

@`locales` type=`LocaleConfig<SearchLocaleData>`

搜索界面的多语言配置。搜索界面使用的任何文字都可以按语言环境路径覆盖。

参考：[多语言配置](../supported-locales.md)。

@@`locales.<localePath>.placeholder` type=string

搜索框占位符。

@@`locales.<localePath>.search` type=string

搜索文字。

@@`locales.<localePath>.clear` type=string

清空搜索文字。

@@`locales.<localePath>.remove` type=string

移除当前条目。

@@`locales.<localePath>.searching` type=string

搜索中文字。

@@`locales.<localePath>.cancel` type=string

取消文字。

@@`locales.<localePath>.defaultTitle` type=string

默认标题。

@@`locales.<localePath>.select` type=string

选择提示。

@@`locales.<localePath>.navigate` type=string

切换提示。

@@`locales.<localePath>.autocomplete` type=string

自动补全提示。

@@`locales.<localePath>.exit` type=string

关闭提示。

@@`locales.<localePath>.loading` type=string

加载提示。

@@`locales.<localePath>.queryHistory` type=string

搜索查询历史标题。

@@`locales.<localePath>.resultHistory` type=string

搜索结果历史标题。

@@`locales.<localePath>.emptyHistory` type=string

搜索历史为空提示。

@@`locales.<localePath>.emptyResult` type=string

结果为空提示。

::::

## Frontmatter

::: fields
@`search` type=boolean default=`true`

是否索引该页面。

:::

## 进阶 {#advanced}

### 自定义索引生成 {#customize-index-generation}

你可以通过 `indexOptions` 和 `indexLocaleOptions` 自定义索引生成过程，以便获得更好的索引结果，并可针对每个语言环境单独设置。搜索 Worker 会按每个语言环境的语言，使用与索引相同的分词器处理查询，从而保证索引与查询一致。

目前我们使用 `Intl.Segmenter` API 在构建搜索索引时进行分词。词条会被转换为小写并折叠其字母的变音符号，因此 `VuePress` 能匹配 `vuepress`，`Café` 能匹配 `cafe`。这在大多数语言中效果良好，但为了获得更高的准确性，你可能希望通过 `tokenize` 选项自定义分词过程。

当你提供自定义 `tokenize`（或 `processTerm`）时，需设置 [`querySplitter`](#definesearchconfig) 选项，使其以相同的方式拆分单词，否则查询将无法匹配索引。

自定义的 `tokenize` 或 `processTerm` 函数无法被嵌入到搜索 Worker 中。它们只影响构建时生成的索引，而 Worker 会使用该语言环境的默认分词器处理查询，并输出一条警告。除非自定义函数与默认分词器以相同方式标准化词条，否则搜索结果可能与索引不一致。

::: warning 浏览器支持

将不以空格分词的语言（中文、日文、韩文、泰文等）拆分为单词依赖 [`Intl.Segmenter`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter) API，它在 Chrome 87+、Edge 87+、Safari 14.1+ 与 Firefox 125+ 中可用。

在更旧的浏览器中，客户端会把查询拆分为单个字符，与索引中的词不再匹配，因此**搜索这些语言会返回不到结果或无关结果**。以空格分词的语言不受影响。

:::

### 使用 API {#using-with-api}

如果你想访问搜索 API，你需要从 `@vuepress/plugin-slimsearch/client` 导入 `createSearchWorker` 函数：

```ts
import { createSearchWorker } from '@vuepress/plugin-slimsearch/client'
import { defineClientConfig } from 'vuepress/client'

const { all, suggest, search, terminate } = createSearchWorker()

// 建议某些内容
suggest('key').then((suggestions) => {
  // 显示搜索建议
})

// 搜索某些内容
search('keyword').then((results) => {
  // 显示搜索结果
})

// 同时返回建议和结果
all('key').then(({ suggestions, results }) => {
  // 显示搜索建议和结果
})

// 不需要时终止 worker
terminate()
```

### 开发服务器中的限制 {#limitations-in-devserver}

搜索服务由 Worker 提供支持，在开发模式下，我们无法像生产环境那样打包 Worker 文件。

为了在开发模式下加载搜索索引，我们使用了 `type: "module"` 的现代 Web Worker。因此，如果你想在 DevServer 中尝试搜索，请确保你使用的浏览器支持该特性（查看 [CanIUse](https://caniuse.com/mdn-api_worker_worker_ecmascript_modules) 了解支持详情）。

为了获得更好的性能，在开发模式下添加/编辑/删除 Markdown 内容默认不会触发搜索索引的更新。如果你正在校对或优化搜索结果，可以通过设置 `hotReload: true` 选项来启用热重载。

### 与服务端搜索对比 {#comparing-with-server-search}

客户端搜索具有无需后端服务且易于添加等优势，但你也应该了解其缺点。

::: warning 缺点

1. **构建时间**：你需要在构建阶段索引你的网站，这会增加网站部署时间和打包体积。
1. **带宽压力**：用户在搜索前需要从你的服务器获取完整的搜索索引，这将给你的服务器带来额外的流量和带宽压力。站点内容越多，搜索索引就越大。
1. **延迟**：要执行搜索，用户必须等待搜索索引下载并在本地解析。这可能比通过简单的网络请求从服务端搜索获取结果要慢得多。
1. **设备性能**：由于搜索是在用户设备上完成的，速度完全取决于设备的性能。

:::

在大多数情况下，如果你正在构建一个大型站点，如果条件允许，应该选择服务提供商为你的站点提供搜索服务（如 [Algolia](https://www.algolia.com/)），或者选择开源的搜索爬虫工具并将其托管在自己的服务器上，以提供搜索服务并定期爬取你的站点。这对于大型站点是必要的，因为用户通过网络请求将搜索词发送到搜索 API 并直接获取搜索结果。

特别地，[DocSearch](https://docsearch.algolia.com/) 是 Algolia 为开源项目提供的免费搜索服务。如果你正在创建开源项目文档或开源技术博客，你可以[申请使用](https://docsearch.algolia.com/apply/)，并使用 [`@vuepress/plugin-docsearch`](./docsearch.md) 插件来提供搜索功能。

## 客户端配置 {#client-config}

### defineSearchConfig

自定义 [搜索选项](https://mister-hope.github.io/slimsearch/interfaces/SearchOptions.html)，接受普通对象、Ref 或 Getter 函数作为参数。

由于搜索是在 Web Worker 中完成的，因此不支持直接为 `slimsearch` 设置函数类型的选项。

为了提供更准确的搜索查询、建议和结果，我们提供了 `querySplitter`、`suggestionsFilter` 和 `resultsFilter` 选项。你可以为特定语言或所有语言设置它们：

```ts
interface SearchLocaleOptions extends Omit<
  SearchOptions,
  'boostDocument' | 'fields' | 'filter' | 'processTerm' | 'tokenize'
> {
  /** 分词函数 */
  querySplitter?: (query: string, lang: string) => Promise<string[]>

  /** 建议过滤器函数 */
  suggestionsFilter?: (
    suggestions: string[],
    query: string,
    locale: string,
    pageData: PageData,
  ) => string[]

  /** 搜索结果过滤器函数 */
  resultsFilter?: (
    results: SearchResult[],
    query: string,
    locale: string,
    pageData: PageData,
  ) => SearchResult[]
}

interface SearchOptions extends SearchLocaleOptions {
  /** 为每个语言环境设置不同的选项 */
  locales?: Record<string, SearchLocaleOptions>
}

export const defineSearchConfig: (
  options: MaybeRefOrGetter<SearchOptions>,
) => void
```

```ts title=".vuepress/client.ts"
import { defineSearchConfig } from '@vuepress/plugin-slimsearch/client'

defineSearchConfig({
  // 在此处设置全局搜索选项

  locales: {
    '/zh/': {
      // 为中文设置不同的选项
    },
  },
})
```

## 组件 {#components}

- SearchBox
