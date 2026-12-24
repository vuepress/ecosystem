---
icon: search
---

# slimsearch

<NpmBadge package="@vuepress/plugin-slimsearch" />

A powerful client-side search plugin featuring custom indexing and full-text search support.

## Usage

```bash
npm i -D @vuepress/plugin-slimsearch@next
```

```ts title=".vuepress/config.ts"
import { slimsearchPlugin } from '@vuepress/plugin-slimsearch'

export default {
  plugins: [
    slimsearchPlugin({
      // options
    }),
  ],
}
```

## Guide

### Search Index

Powered by [`slimsearch`](https://mister-hope.github.io/slimsearch/), this plugin provides ultra-fast search capabilities, even for large documentation sites.

By default, the plugin indexes only headings, article excerpts, and any custom fields you configure. If you wish to index the full content of your pages, set `indexContent: true` in the plugin options.

To exclude a specific page from the index, set `search: false` in its frontmatter. For programmatic filtering (e.g., excluding pages based on paths), use the [`filter` option](#filter).

### Custom Fields

Whether you are a theme developer or a user, it is common to attach extra metadata to pages via frontmatter or the `extendsPage` lifecycle hook. You can add this data to the search index using the `customFields` option.

The `customFields` option accepts an array of configuration objects. Each object consists of two parts:

- `getter`: A function that receives the `page` object and returns the value to be indexed. It can return a string, an array of strings, or `null`/`undefined` if the field is missing.
- `formatter`: A string or object defining how the item appears in search results. The placeholder `$content` is replaced by the value returned by the `getter`. If your site supports multiple languages, you can provide an object mapping locale paths to format strings.

::: tip Example: Adding Author to Index

Suppose you define an author in your frontmatter:

```md
---
author: Your name
---

Your Markdown content...
```

You can add this author information to the search index like this:

```ts title=".vuepress/config.ts"
import { slimsearchPlugin } from '@vuepress/plugin-slimsearch'

export default {
  plugins: [
    slimsearchPlugin({
      customFields: [
        {
          getter: (page) => page.frontmatter.author as string | undefined,
          formatter: 'Author: $content',
        },
      ],
    }),
  ],
}
```

:::

::: tip Example: Adding Update Time

Suppose you are using the `@vuepress/plugin-git` plugin and host Chinese docs under `/zh/` and English docs under `/`.

You can index the last updated time with locale-specific formatting:

```ts title=".vuepress/config.ts"
import { slimsearchPlugin } from '@vuepress/plugin-slimsearch'
import { defineUserConfig } from 'vuepress'

export default defineUserConfig({
  // Assuming the following locale config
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

## Options

:::: fields
@`indexContent` type=boolean

Whether to index the full content of pages.

::: tip

By default, only page headings, excerpts, and custom fields are indexed. Set this to `true` only if you need to search the entire body text of your pages.

:::

See also: [Search Index](#search-index).

@`preserveTags` type=`string[]` default=`[]`

Tags whose inner content should be preserved when the surrounding tag would otherwise be skipped by the indexer.

The indexer only traverses a built-in whitelist of standard HTML tags when extracting text content, and the code inside `pre` and `code` blocks is indexed. Unknown or custom tags (including many Vue components) are skipped by default, which also drops their children from the index, and the contents of tags such as `script` or `style` are excluded on purpose.

By listing a tag name in `preserveTags`, you tell the indexer to keep and traverse that tag’s child text even if the tag itself is not part of the default traversal set. Tag names are matched in lowercase.

For custom Vue components that render slot content by default (like `<human-only>contents</human-only>`), you can add their tag names to this option to preserve their content in the search index.

@`suggestion` type=boolean default=`true`

Whether to display search suggestions while typing.

@`customFields` type=`CustomFieldOptions[]`

Configuration for indexing custom fields.

See also: [Custom Fields](#custom-fields).

@@`customFields[*].getter` type=`(page: Page) => string[] | string | null | undefined` required

A function that receives the `page` object and returns the value to be indexed. It can return a string, an array of strings, or `null`/`undefined` if the field is missing.

@@`customFields[*].formatter` type=`Record<string, string> | string` default=`'$content'`

How the item appears in search results. The placeholder `$content` is replaced by the value returned by the `getter`. If your site supports multiple languages, provide an object mapping locale paths to format strings.

@`hotKeys` type=`(KeyOptions | string)[]` default=`[{ key: 'k', ctrl: true }, { key: '/', ctrl: true }]`

Specify the [event.key](http://keycode.info/) for hotkeys. Pressing these keys will focus the search input. Set to an empty array `[]` to disable hotkeys.

@@`hotKeys[*].key` type=string required

Value of `event.key` to trigger the hot key.

@@`hotKeys[*].ctrl` type=boolean

Whether to press `event.ctrlKey` at the same time.

@@`hotKeys[*].shift` type=boolean

Whether to press `event.shiftKey` at the same time.

@@`hotKeys[*].alt` type=boolean

Whether to press `event.altKey` at the same time.

@@`hotKeys[*].meta` type=boolean

Whether to press `event.metaKey` at the same time.

@`queryHistoryCount` type=number default=`5`

The maximum number of search query history items to store. Set to `0` to disable.

@`resultHistoryCount` type=number default=`5`

The maximum number of matched result history items to store. Set to `0` to disable.

@`searchDelay` type=number default=`150`

The delay (in milliseconds) before starting a search after input.

::: note

Client-side searching on sites with massive content can be resource-intensive. You may need to increase this value to ensure the user has finished typing before the search triggers.

:::

@`suggestDelay` type=number default=`0`

The delay (in milliseconds) before providing auto suggestions after input.

@`filter` type=`(page: Page) => boolean` default=`() => true`

A function to filter which pages are included in the index.

@`sortStrategy` type=`'max' | 'total'` default=`'max'`

The strategy used to sort search results. When multiple results match, `max` places pages with the highest single-match score first, and `total` places pages with the highest cumulative score first.

@`worker` type=string default=`'slimsearch.worker.js'`

The filename for the output Worker script.

@`workerIdleTimeout` type=number default=`60000`

The idle timeout in milliseconds of the shared search worker. `0` destroys the worker as soon as the search modal is closed, a positive value destroys it once the search modal has been closed for that long, and `Infinity` keeps it alive for the lifetime of the page.

@`hotReload` type=boolean default="Same as the --debug flag status"

Whether to enable hot reloading of the search index in the development server.

::: note

It is disabled by default because rebuilding the index on every file change can severely impact performance on large sites.

:::

@`indexOptions` type=SlimSearchIndexOptions

Options passed to `slimsearch` during index creation.

See also: [Customize Index Generation](#customize-index-generation).

@@`indexOptions.tokenize` type=`(text: string, fieldName?: string) => string[]`

Function to tokenize the index field item. It only applies to the index built at build time, because a function cannot be embedded into the search worker.

@@`indexOptions.processTerm` type=`(term: string) => string[] | string | false | null | undefined`

Function to process or normalize terms in the index field. It only applies to the index built at build time, because a function cannot be embedded into the search worker.

@`indexLocaleOptions` type=`Record<string, SlimSearchIndexOptions>`

Options for index creation per locale. The object keys should correspond to the locale path.

@`locales` type=`LocaleConfig<SearchLocaleData>`

Multilingual configuration for the search UI. Any text used by the search UI can be overridden per locale path.

See also: [Locales](../supported-locales.md).

@@`locales.<localePath>.placeholder` type=string

Search box placeholder.

@@`locales.<localePath>.search` type=string

Search text label.

@@`locales.<localePath>.clear` type=string

Clear search text label.

@@`locales.<localePath>.remove` type=string

Remove current item label.

@@`locales.<localePath>.searching` type=string

Searching status text.

@@`locales.<localePath>.cancel` type=string

Cancel text label.

@@`locales.<localePath>.defaultTitle` type=string

Default title.

@@`locales.<localePath>.select` type=string

Select hint.

@@`locales.<localePath>.navigate` type=string

Navigate hint.

@@`locales.<localePath>.autocomplete` type=string

Autocomplete hint.

@@`locales.<localePath>.exit` type=string

Close hint.

@@`locales.<localePath>.loading` type=string

Loading hint.

@@`locales.<localePath>.queryHistory` type=string

Search query history title.

@@`locales.<localePath>.resultHistory` type=string

Search result history title.

@@`locales.<localePath>.emptyHistory` type=string

Empty history hint.

@@`locales.<localePath>.emptyResult` type=string

Empty result hint.

::::

## Frontmatter

::: fields
@`search` type=boolean default=`true`

Whether to include this page in the search index.

:::

## Advanced

### Customize Index Generation

You can customize the index generation process using `indexOptions` and `indexLocaleOptions`. This allows you to fine-tune indexing results globally or for specific locales. The search worker tokenizes the queries with the same tokenizer as the index, based on the language of each locale, so the index and the queries stay consistent.

We use the `Intl.Segmenter` API for tokenization (word-splitting) by default. Tokens are lowercased and the diacritics of their letters are folded, so that `VuePress` matches `vuepress` and `Café` matches `cafe`. While this works well for most languages, you might want to provide a custom `tokenize` function for specific languages to improve search accuracy.

When you provide a custom `tokenize` (or `processTerm`), set the [`querySplitter`](#definesearchconfig) option to split words the same way, otherwise the queries will not match the index.

A custom `tokenize` or `processTerm` function cannot be embedded into the search worker. It only applies to the index built at build time, while the worker tokenizes the queries with the default tokenizer of the locale language and logs a warning. Search results may therefore not match the index unless the custom functions normalize terms the same way as the default tokenizer.

::: warning Browser support

Splitting the languages that are not separated by whitespace (Chinese, Japanese, Korean, Thai, ...) into words relies on the [`Intl.Segmenter`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter) API, which is available in Chrome 87+, Edge 87+, Safari 14.1+ and Firefox 125+.

On older browsers the client splits the query into single characters, which no longer match the words of the index, so **searching those languages returns no result or unrelated results**. Languages separated by whitespace are not affected.

:::

### Using with API

To access the search functionality programmatically, import the `createSearchWorker` function from `@vuepress/plugin-slimsearch/client`:

```ts
import { createSearchWorker } from '@vuepress/plugin-slimsearch/client'
import { defineClientConfig } from 'vuepress/client'

const { all, suggest, search, terminate } = createSearchWorker()

// Suggest terms based on input
suggest('key').then((suggestions) => {
  // Handle search suggestions
})

// Search for content
search('keyword').then((results) => {
  // Handle search results
})

// Get both suggestions and results
all('key').then(({ suggestions, results }) => {
  // Handle suggestions and results
})

// Terminate the worker when no longer needed
terminate()
```

### Limitations in DevServer

The search service runs in a Web Worker. In development mode, we cannot bundle the worker file like in production.

To load search indexes in the dev server, we use a modern Web Worker with `type: "module"`. If you want to test search functionality locally, please ensure your browser supports ES Module Workers (see [CanIUse](https://caniuse.com/mdn-api_worker_worker_ecmascript_modules)).

For performance reasons, adding, editing, or deleting Markdown content will **not** trigger a search index update in development mode by default. If you are refining search results, you can enable hot reloading by setting `hotReload: true`.

### Comparing with Server-Search

Client-side search offers benefits like zero backend dependencies and ease of integration, but it also comes with trade-offs.

::: warning Disadvantages

1. **Build Time:** Indexes are generated during the build, which increases deployment time and the size of the output bundle.
1. **Bandwidth:** Users must download the search index before they can search. The more content you have, the larger the index file, which consumes more bandwidth.
1. **Latency:** Users must wait for the index to be downloaded and parsed locally. This initial load can be slower than a direct API request to a server-side search engine.
1. **Device Performance:** Since the search logic runs on the user's device, speed is dependent on their hardware capabilities.

:::

If you are building a very large site, it is recommended to use a dedicated search service provider like [Algolia](https://www.algolia.com/), or host an open-source search crawler on your own server. This approach is more scalable as users only send search queries over the network rather than downloading the entire dataset.

Notably, [DocSearch](https://docsearch.algolia.com/) is a free service by Algolia for open-source projects. If you maintain open-source documentation or a technical blog, you can [apply for it](https://docsearch.algolia.com/apply/) and use the [`@vuepress/plugin-docsearch`](./docsearch.md) plugin.

## Client Config

### defineSearchConfig

Customize [search options](https://mister-hope.github.io/slimsearch/interfaces/SearchOptions.html). Accepts a plain object, a ref, or a getter function.

Since searching is performed inside a Web Worker, you cannot pass function-typed options directly to `slimsearch`.

However, to provide more accurate queries, suggestions, and results, we expose `querySplitter`, `suggestionsFilter`, and `resultsFilter` options in the client config. You can set these for specific languages or globally:

```ts
interface SearchLocaleOptions extends Omit<
  SearchOptions,
  'boostDocument' | 'fields' | 'filter' | 'processTerm' | 'tokenize'
> {
  /** A function to split words */
  querySplitter?: (query: string, lang: string) => Promise<string[]>

  /** A function to filter suggestions */
  suggestionsFilter?: (
    suggestions: string[],
    query: string,
    locale: string,
    pageData: PageData,
  ) => string[]

  /** A function to filter search results */
  resultsFilter?: (
    results: SearchResult[],
    query: string,
    locale: string,
    pageData: PageData,
  ) => SearchResult[]
}

interface SearchOptions extends SearchLocaleOptions {
  /** Setting different options per locale */
  locales?: Record<string, SearchLocaleOptions>
}

export const defineSearchConfig: (
  options: MaybeRefOrGetter<SearchOptions>,
) => void
```

```ts title=".vuepress/client.ts"
import { defineSearchConfig } from '@vuepress/plugin-slimsearch/client'

defineSearchConfig({
  // global search options here

  locales: {
    '/zh/': {
      // set different options for Chinese
    },
  },
})
```

## Components

- SearchBox
