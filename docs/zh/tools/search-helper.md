---
icon: hammer
---

# search-helper

<NpmBadge package="@vuepress/search-helper" />

本地搜索插件的公共工具包。

除了搜索引擎本身，本地搜索插件需要的一切都由该包提供：收集页面的索引项、维护索引 id 与页面路径之间的映射、生成内嵌索引的 Worker、根据搜索引擎的命中项构建结果，并提供客户端的搜索框与搜索弹窗。

`@vuepress/plugin-slimsearch`、`@vuepress/plugin-flexsearch` 与 `@vuepress/plugin-orama` 都使用了该包。

## 使用 {#usage}

```bash
npm i @vuepress/search-helper@next
```

本仓库的本地搜索插件都依赖该包，因此它会随这些插件一起安装。只有在你编写自己的搜索插件时才需要显式安装。

Node.js 端收集页面的索引并交给搜索引擎，然后把编码后的索引内嵌到插件的 Worker 中。下文的 `MyIndex` 与 `createIndex` 代表你所使用的搜索引擎自己的类型与 API：

```ts title="src/node/mySearchPlugin.ts"
import {
  PathStore,
  collectPageIndex,
  generateSearchWorker,
  prepareStore,
} from '@vuepress/search-helper'
import type { SearchIndexStore } from '@vuepress/search-helper'
import type { Plugin } from 'vuepress/core'
import { path } from 'vuepress/utils'

export const mySearchPlugin = (): Plugin => (app) => {
  const store = new PathStore()
  const searchIndexStore: SearchIndexStore<MyIndex> = {}
  const indexesByPage = new Map<string, string[]>()

  return {
    name: 'my-search-plugin',

    onInitialized: () => {
      const { indexesByLocale } = collectPageIndex(
        app,
        {},
        store,
        indexesByPage,
      )

      for (const [localePath, items] of Object.entries(indexesByLocale))
        searchIndexStore[localePath] = createIndex(items)
    },

    onPrepared: () => prepareStore(app, 'my-search', store),

    onGenerated: () =>
      generateSearchWorker(app, {
        workerFile: path.resolve(import.meta.dirname, '../worker/build.js'),
        outputFile: 'my-search.worker.js',
        indexPlaceholder: '__MY_SEARCH_INDEX__',
        sortPlaceholder: '__MY_SEARCH_SORT_STRATEGY__',
        encode: (index) => JSON.stringify(index),
        searchIndexStore,
      }),
  }
}
```

客户端只需要搜索框的配置，其值来自插件注入的变量：

```ts title="src/client/config.ts"
import { createSearchClientConfig } from '@vuepress/search-helper/client'

export default createSearchClientConfig({
  options: __MY_SEARCH_OPTIONS__,
  locales: __MY_SEARCH_LOCALES__,
  store,
})
```

## 指南 {#guide}

### 索引页面 {#indexing-the-pages}

`collectPageIndex()` 会把站点的页面转换成分语言环境的索引项。页面被 `filter` 选项过滤掉，或在 frontmatter 中设置 `search: false` 时会被跳过。每个可索引的页面会贡献：

- 一个页面索引项，包含页面的 id 与标题。
- 页面每个标题对应一个段落索引项，其 id 带有该段落的锚点。
- 页面的每个可索引自定义字段对应一个自定义字段索引项。

索引 id 由路径存储中的数字页面 id、`INDEX_ID_SEPARATOR`（NUL 字符，不会出现在锚点中）与种类标记构成，例如 `0`、`0\u0000#anchor` 与 `0\u0000@1`。`parseIndexId()` 可以把它们解析回去，因此搜索引擎只需要存储 id 字符串。

`PathStore` 负责数字 id 与页面路径之间的相互映射，并复用已删除路径的 id，使页面在存在期间保持稳定的 id：

```ts
const store = new PathStore()

store.addPath('/guide/') // 0
store.addPaths(['/guide/a.html', '/guide/b.html']) // [1, 2]
store.deletePath('/guide/a.html')
store.toJSON() // '{"0":"/guide/","2":"/guide/b.html"}'
```

`generatePageIndex()` 生成单个页面的索引项，开发服务器用它更新某个页面的索引，而无需重建全部内容。

### 为客户端准备索引 {#preparing-the-index-for-the-client}

每个语言环境的索引都会被写入插件的临时目录，客户端与开发环境的 Worker 可以从中导入：

- `prepareStore()` 把路径存储写入 `<tempDir>/store.js`。
- `writeLocaleIndex()` 把某个语言环境编码后的索引写入独立分块。
- `writeLocaleRegistry()` 写入 `<tempDir>/index.js`，它会惰性导入各语言环境的分块。
- `prepareSearchIndex()` 写入索引存储中所有语言环境的分块与注册表。
- `prepareWorkerOptions()` 把排序策略与各语言环境的语言写入 `<tempDir>/worker-options.js`。

在开发环境中，客户端加载这些文件；在构建时，索引由 `generateSearchWorker()` 内嵌到 Worker 中，因此 Worker 必须在所有页面都已知后，于 `onGenerated` 钩子中生成。

### 生成搜索 Worker {#generating-the-search-worker}

`generateSearchWorker()` 会读取 Worker 模板，替换索引与排序策略的占位符以及额外的占位符，并把结果写入输出目录。模板就是普通的 Worker 模块，它会导入搜索引擎、解码内嵌的索引，并用共享协议回答每条消息：

```ts title="src/worker/build.ts"
import { entries, fromEntries } from '@vuepress/helper/shared'
import {
  createWorkerResponse,
  getOwnEntry,
} from '@vuepress/search-helper/shared'

declare const __MY_SEARCH_INDEX__: string
declare const __MY_SEARCH_SORT_STRATEGY__: 'max' | 'total'

const searchIndex = fromEntries(
  entries(JSON.parse(__MY_SEARCH_INDEX__) as Record<string, string>).map(
    ([localePath, encoded]) => [localePath, loadIndex(decodeIndex(encoded))],
  ),
)

self.addEventListener('message', ({ data }) => {
  self.postMessage(
    createWorkerResponse(
      data,
      getOwnEntry(searchIndex, data.locale),
      { getSearchResults, getSuggestions },
      __MY_SEARCH_SORT_STRATEGY__,
    ),
  )
})
```

`createWorkerResponse()` 会识别请求类型（`all`、`search` 或 `suggest`），调用对应的处理函数并返回响应的负载，因此客户端代码无需了解搜索引擎。

### 构建结果 {#building-the-results}

搜索引擎返回的是它自己的命中项：索引 id、分数与存储的文档。`buildSearchResults()` 会把它们按页面分组，用页面索引项作为结果标题，并按 `sortStrategy` 对页面排序：

```ts
import { buildSearchResults } from '@vuepress/search-helper/shared'

const results = buildSearchResults({
  hits,
  displayTerms: terms,
  // 从语言环境索引的页面索引项获取页面标题
  getPageTitle: (pageId) => getPageItem(localeIndex, pageId)?.heading,
})
```

`getPageTitle` 接收数字页面 id，并从搜索引擎语言环境索引中的页面索引项读取标题，而不是从客户端的路径存储读取。这里的 `getPageItem` 代表搜索引擎自己的页面查询，例如 SlimSearch 中的 `getStoredFields()`。

每个匹配项都保留 `getMatchedContent()` 计算出的位置范围，因此客户端可以直接高亮搜索词，无需再次解析内容。

### 分词 {#tokenizing}

搜索引擎会对索引的文档分词，搜索词必须以相同方式分词，否则词条无法匹配。`createWordTokenizer()` 返回某种语言的分词器，它会转小写、折叠变音符号，并保留重复词条，以便短语匹配仍然有效。`isSegmenterAvailable()` 用于判断 `Intl.Segmenter` 能否切分不以空格分词的语言，`foldDiacritics()` 与 `segmentWords()` 则单独暴露这两步。

### 客户端 {#the-client-side}

`createSearchClientConfig()` 返回插件的客户端配置：它会保存配置、把搜索选项注入应用、注册 `SearchBox` 组件并挂载 `SearchModal` 根组件。这些组件以及 Worker 相关的组合式函数通过 `getSearchClientConfig()` 读回配置。

页面中也可以通过 `useSearchOptions()` 读取搜索框选项，它会合并搜索引擎的默认值、根选项与当前语言环境的选项。

## Node.js 端 API {#node-api}

### collectPageIndex

::: fields
@`app` type=`App` required

站点的 VuePress 应用实例。

@`options` type=`CollectPageIndexOptions`

搜索插件共用的选项，即 `indexContent`、`customFields`、`preserveTags` 与 `filter`。

@`store` type=`PathStore` required

插件的路径存储。

@`indexesByPage` type=`Map<string, string[]>`

用于填充每个页面索引 id 的映射，页面更新时用它移除过期的索引项。

:::

它返回 `CollectedPageIndex`，即 `{ indexesByLocale, indexesByPage }`，其中索引项按语言环境路径分组。

### generatePageIndex

::: fields
@`page` type=`Page` required

需要索引的页面。

@`store` type=`PathStore` required

插件的路径存储。

@`options` type=`GeneratePageIndexOptions`

`indexContent`、`customFields` 与 `preserveTags` 选项。

:::

它返回单个页面的 `IndexItem[]`：一个页面索引项、每个标题一个段落索引项，以及每个可索引字段一个自定义字段索引项。

### PathStore

负责在索引的数字 id 与页面路径之间映射的类。

- `addPath(path)`：返回路径的 id，路径不存在时创建它。
- `addPaths(paths)`：返回这些路径的 id。
- `deletePath(path)`：释放路径的 id，之后会被新路径复用。
- `clear()`：移除所有路径。
- `toJSON()`：返回把已存储的 id 映射到页面路径的 JSON 字符串。

### prepareStore

::: fields
@`app` type=`App` required

站点的 VuePress 应用实例。

@`tempDir` type=string required

插件临时目录的名称。

@`store` type=`PathStore` required

插件的路径存储。

:::

它把路径存储写入 `<tempDir>/store.js`。

### writeLocaleIndex

::: fields
@`app` type=`App` required

站点的 VuePress 应用实例。

@`options` type=`PrepareIndexOptions<TIndex>` required

插件的 `tempDir` 与序列化索引的 `encode` 函数。

@`locale` type=string required

语言环境的路径。

@`index` type=`TIndex` required

该语言环境的索引。

:::

它把某个语言环境编码后的索引写入临时目录中独立的块。

### writeLocaleRegistry

::: fields
@`app` type=`App` required

站点的 VuePress 应用实例。

@`tempDir` type=string required

插件临时目录的名称。

@`locales` type=`string[]` required

各语言环境的路径。

:::

它写入 `<tempDir>/index.js`，其中每一项都惰性导入对应语言环境的块。

### prepareSearchIndex

::: fields
@`app` type=`App` required

站点的 VuePress 应用实例。

@`options` type=`PrepareIndexOptions<TIndex>` required

插件的 `tempDir` 与序列化索引的 `encode` 函数。

@`searchIndexStore` type=`SearchIndexStore<TIndex>` required

所有语言环境的索引。

:::

它先写入各语言环境的块，再写入注册表。

### prepareWorkerOptions

::: fields
@`app` type=`App` required

站点的 VuePress 应用实例。

@`tempDir` type=string required

插件临时目录的名称。

@`sortStrategy` type=string required

结果的排序策略，即 `'max'` 或 `'total'`。

@`languages` type=`Record<string, string>` default=`{}`

各语言环境路径对应的语言，以语言环境路径为键。Worker 用它们以与索引相同的方式对查询分词。

:::

它把排序策略与各语言环境的语言写入 `<tempDir>/worker-options.js`。

### generateSearchWorker

::: fields
@`app` type=`App` required

站点的 VuePress 应用实例。

@`workerFile` type=string required

Worker 模板的路径。

@`outputFile` type=string required

生成的 Worker 名称，相对于输出目录。

@`indexPlaceholder` type=string required

模板中编码索引的占位符。

@`sortPlaceholder` type=string required

模板中排序策略的占位符。

@`encode` type=`(index: TIndex) => string` required

序列化索引的函数，需与 `writeLocaleIndex()` 的 `encode` 相同。

@`sortStrategy` type=`SearchSortStrategy` default=`'max'`

结果的排序策略。

@`extraPlaceholders` type=`Record<string, unknown>` default=`{}`

Worker 模板中需要替换的额外占位符。每个值都会序列化为 JSON；序列化结果为 `undefined` 的占位符会保持原样。

@`searchIndexStore` type=`SearchIndexStore<TIndex>` required

所有语言环境的索引。

:::

它把各语言环境编码后的索引内嵌到 Worker 模板，替换排序策略与额外占位符，并把结果写入输出目录。必须在 `onGenerated` 钩子中调用。

### resolveWorkerIdleTimeout

::: fields
@`timeout` type=number default=`60000`

空闲超时（毫秒）。`Infinity` 表示页面存活期间保持 Worker 存活，负数与其他非有限值会被归一化为 `0`。

:::

它返回解析后的空闲超时（毫秒）。由于客户端 define 会做 JSON 序列化，它会把 `Infinity` 编码为 `Number.MAX_SAFE_INTEGER`，并把负数限制为 `0`。

### createSearchLogger

它返回插件的 VuePress 日志记录器，使所有搜索插件以相同的前缀输出日志。

### getLocaleLanguage

它返回语言环境路径对应的语言，语言环境未声明语言时回退到站点的 `lang`。

### getLocaleChunkName

它返回某个语言环境的临时块名称，`writeLocaleRegistry()` 导入的就是该块。

### searchLocaleInfo

搜索框在所有内置语言下的默认文案，类型为 `DefaultLocaleInfo<SearchLocaleData>`。插件把它作为 `locales` 选项的默认值，因此站点只需要翻译想修改的文案。见[多语言配置](../plugins/supported-locales.md)。

## 共享 API {#shared-api}

共享模块 `@vuepress/search-helper/shared` 存放运行在 Worker 与浏览器中的代码，因此 Node.js 端入口也会重新导出它们的值。

### buildSearchResults

::: fields
@`hits` type=`SearchHit[]` required

搜索引擎的命中项，即索引 id、分数、存储的文档与匹配到的词条。

@`displayTerms` type=`string[]` required

搜索词的词条，用于高亮匹配内容。它们必须与索引使用相同的分词方式。

@`getPageTitle` type=`(pageId: number) => string | undefined` required

通过索引 id 返回页面标题。

@`properties` type=`'*' | readonly SearchableProperty[]` default=`'*'`

可以生成匹配项的字段。`heading` 生成页面标题与段落标题，`text` 生成文本项，`customFields` 生成自定义字段项；`id` 没有可展示的内容。省略或为 `'*'` 时使用所有字段。没有任何匹配项的页面会被省略。

@`sortStrategy` type=`SearchSortStrategy` default=`'max'`

页面按最佳匹配（`'max'`）排序，还是按所有匹配项之和（`'total'`）排序。

:::

它返回搜索词的 `SearchResult[]`，即页面标题与页面的匹配项。

### parseIndexId

它把索引 id 拆分为 `pageId`、`kind`（`'page'`、`'section'` 或 `'customField'`）与 `info`，即段落的锚点或自定义字段的索引。

### isSectionIndexItem 与 isCustomFieldIndexItem

`IndexItem[]` 中段落索引项与自定义字段索引项的类型守卫。

### getMatchedContent

它返回内容中匹配位置附近的片段，即 `{ text, highlights }`，其中 `highlights` 是需要高亮的位置范围列表；内容不匹配时返回 `null`。

### 分词 {#tokenizers}

- `createWordTokenizer(language)`：返回某种语言的分词器，会转小写并折叠变音符号。
- `foldDiacritics(text)`：尽可能把每个字形的变音符号折叠为基础字符。由单个编码单元字母组成的普通拉丁预组合文本（如 `Café`）会保持 UTF-16 长度，但长度并不总能保持不变：由多个编码单元组成的字形可能折叠缩短（例如 `foldDiacritics('Cafe\u0301')` 返回 `'Cafe'`，`foldDiacritics('é\u0302')` 返回 `'e'`）。因此折叠文本中的偏移量不一定与原文本一致；需要把位置映射回原文本时，请使用 `foldText(text)`。
- `foldText(text)`：先折叠文本的变音符号再转换为小写（例如 `İ` 先折叠为 `I` 再转换为 `i`），返回 `{ text, starts, ends }`，其中 `text` 是折叠并小写后的文本。`starts[index]` 与 `ends[index]` 把 `text` 中索引为 `index` 的 UTF-16 编码单元映射回原字形范围 `[starts[index], ends[index])`。`text` 中的匹配 `[start, end)` 对应原文本的 `original.slice(starts[start], ends[end - 1])`。
- `segmentWords(text, segmenter)`：用 `Intl.Segmenter` 切分文本。
- `createSegmenter(language)`：返回某种语言的分词器实例。
- `isSegmenterAvailable()`：判断运行时是否提供 `Intl.Segmenter`。
- `foldToken(token)`：规范化单个词条，只折叠会变为 ASCII 字母的字形，并保留大小写。

### Worker 协议 {#worker-protocol}

Worker 与客户端共用一套消息协议，因此搜索引擎只需实现搜索本身：

- `WorkerMessageData<TOptions>`：请求，即 `type`（`'all'`、`'search'` 或 `'suggest'`）、`query`、`locale`、可选的引擎 `options` 与请求的 `id`。
- `WorkerResponse`：响应，即请求的类型、id 与负载。
- `createWorkerResponse(data, localeIndex, handlers, sortStrategy)`：识别请求并返回响应，`getSearchResults` 与 `getSuggestions` 为两个处理函数。
- `getOwnEntry(record, key)`：读取记录的某一项，忽略继承来的属性。

## 客户端 API {#client-api}

### createSearchClientConfig

::: fields
@`options` type=`SearchClientOptions` required

搜索框的选项，即 `suggestion`、`searchDelay`、`suggestDelay`、`queryHistoryCount`、`resultHistoryCount`、`hotKeys`、`worker` 与 `workerIdleTimeout`。

@`locales` type=`ExactLocaleConfig<SearchLocaleData>` required

各语言环境的搜索框文案。

@`customFieldConfig` type=`Record<string, SearchCustomFieldFormatter>`

自定义字段的格式化配置，以字段的索引为键。

@`store` type=`Record<number, string>` required

路径存储，把页面 id 映射到页面路径。

@`createDevWorker` type=`() => Worker`

开发服务器中 Worker 的工厂函数。它必须使用 `new Worker(new URL(...))` 语法，以便打包器解析 Worker 内部的导入。

@`getLocaleSearchOptions` type=`(lang: string) => WorkerSearchOptions`

搜索引擎特有的语言环境搜索选项默认值，会在用户选项之前合并。

:::

它返回插件的客户端配置，会注入选项、注册 `SearchBox` 组件并挂载 `SearchModal` 根组件。

### setSearchClientConfig 与 getSearchClientConfig

它们用于设置与读取搜索客户端的配置。配置尚未设置，即未注册插件的客户端配置时，`getSearchClientConfig()` 会抛出错误。

### createSearchWorker

它创建搜索 Worker，并把消息协议包装为 `SearchWorker`：

- `all(query, localePath?, options?)`：返回搜索词的 `QueryResult`，即建议与结果。
- `suggest(query, localePath?, options?)`：返回搜索词的建议。
- `search(query, localePath?, options?)`：返回搜索词的结果。
- `terminate()`：停止 Worker。

开发环境中它用 `createDevWorker` 创建 Worker，否则从站点 base 加载 `options.worker`。

可选的 `onFailure` 回调会在 Worker 加载失败或崩溃时调用。此后该 Worker 不再响应，因此不可复用。

`isWorkerTerminatedError(error)` 判断请求被拒绝是否由 Worker 被终止引起。共享 Worker 被销毁时，调用方可用它忽略仍在等待的请求。

### getSearchWorker 与 terminateSearchWorker

搜索框与搜索结果共享同一个 Worker。`getSearchWorker()` 返回该 Worker，并在首次调用时创建它，从而在用户打开搜索前不会下载并解析索引。加载失败或崩溃的 Worker 会被下一次调用替换。

返回的 Worker 是 `SharedSearchWorker`，不暴露 `terminate()`；如需停止请使用 `terminateSearchWorker()`。

`terminateSearchWorker()` 停止共享的 Worker 并重置，下一次调用 `getSearchWorker()` 时会创建新的 Worker。

Worker 默认长期存活，但搜索弹窗关闭 `workerIdleTimeout` 毫秒后会被销毁：`scheduleWorkerIdleTermination(timeout)` 启动计时器（并替换待执行的计时器），`cancelWorkerIdleTermination()` 取消计时器，`terminateSearchWorker()` 立即停止 Worker。超时为 `0` 表示弹窗关闭后立即销毁，正数表示弹窗关闭指定毫秒数后销毁，`Infinity` 表示页面存活期间永不销毁。

`resolveWorkerIdleTimeout(timeout?)` 在 node 侧解析该选项，因为 `Infinity` 无法通过 JSON 序列化的客户端 define 传入。

### defineSearchConfig、injectSearchConfig 与 useSearchOptions

`defineSearchConfig()` 标记插件的选项，`injectSearchConfig()` 把选项提供给应用，`useSearchOptions()` 返回当前语言环境的选项，由搜索引擎默认值、根选项与语言环境选项合并而成。选项在 `WorkerSearchOptions` 基础上扩展了 `querySplitter`、`suggestionsFilter` 与 `resultsFilter`。
