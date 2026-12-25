---
icon: hammer
---

# search-helper

<NpmBadge package="@vuepress/search-helper" />

Shared utilities for the local search plugins.

The package owns everything a local search plugin needs except the search engine itself: it collects the index items of the pages, keeps the mapping from the index ids back to the page paths, generates the worker that embeds the index, builds the results out of the engine hits, and ships the search box and the search modal of the client.

It is used by `@vuepress/plugin-slimsearch`, `@vuepress/plugin-flexsearch` and `@vuepress/plugin-orama`.

## Usage

```bash
npm i @vuepress/search-helper@next
```

The local search plugins of this repository depend on the package, so it is installed together with them. Add it explicitly only when you write your own search plugin.

The node side collects the index of the pages and hands it to the engine, then embeds the encoded index into the worker of the plugin. `MyIndex` and `createIndex` below stand for the types and the API of the engine you use:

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

The client side only needs the config of the search box, which is generated from the values that the plugin injects:

```ts title="src/client/config.ts"
import { createSearchClientConfig } from '@vuepress/search-helper/client'

export default createSearchClientConfig({
  options: __MY_SEARCH_OPTIONS__,
  locales: __MY_SEARCH_LOCALES__,
  store,
})
```

## Guide

### Indexing the pages

`collectPageIndex()` turns the pages of the site into index items grouped by locale path. A page is skipped when it is filtered out by the `filter` option or when it sets `search: false` in its frontmatter. Every indexable page contributes:

- A page item, with the id of the page and its title.
- A section item for each heading of the page, whose id carries the anchor of the section.
- A custom field item for each indexable custom field of the page.

The ids are built from the numeric page id of the path store, `INDEX_ID_SEPARATOR` (the NUL character, which can never appear in an anchor) and a kind marker, e.g. `0`, `0\u0000#anchor` and `0\u0000@1`. `parseIndexId()` splits them back, so an engine only has to store the id string.

`PathStore` maps the numeric ids to the page paths and back, and reuses the ids of the deleted paths, so that a page keeps a stable id while it exists:

```ts
const store = new PathStore()

store.addPath('/guide/') // 0
store.addPaths(['/guide/a.html', '/guide/b.html']) // [1, 2]
store.deletePath('/guide/a.html')
store.toJSON() // '{"0":"/guide/","2":"/guide/b.html"}'
```

`generatePageIndex()` generates the items of a single page, which is what a dev server needs to update the index of a page without rebuilding everything.

### Preparing the index for the client

The index of every locale is written into the temp directory of the plugin, where the client and the dev worker can import it:

- `prepareStore()` writes the path store into `<tempDir>/store.js`.
- `writeLocaleIndex()` writes the encoded index of a locale into its own chunk.
- `writeLocaleRegistry()` writes `<tempDir>/index.js`, which lazily imports the chunks of every locale.
- `prepareSearchIndex()` writes the chunks and the registry of every locale of an index store.
- `prepareWorkerOptions()` writes the sort strategy and the language of every locale into `<tempDir>/worker-options.js`.

In dev, the client loads these files; in build, the index is embedded into the worker by `generateSearchWorker()`, which is why the worker must be generated on the `onGenerated` hook, once every page is known.

### Generating the search worker

`generateSearchWorker()` reads a worker template, replaces the placeholders of the index and of the sort strategy as well as any extra placeholders, and writes the result into the output directory. The template is a normal worker module, so it imports the engine, decodes the embedded index and answers every message with the shared protocol:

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

`createWorkerResponse()` resolves the type of the request (`all`, `search` or `suggest`), calls the matching handler and returns the payload of the response, so the client code does not have to know the engine.

### Building the results

An engine returns its own hits: an index id, a score and the stored document. `buildSearchResults()` groups them by page, uses the page item as the title of the result and sorts the pages by the `sortStrategy`:

```ts
import { buildSearchResults } from '@vuepress/search-helper/shared'

const results = buildSearchResults({
  hits,
  displayTerms: terms,
  // Get the page title from the page item in the locale index
  getPageTitle: (pageId) => getPageItem(localeIndex, pageId)?.heading,
})
```

`getPageTitle` receives the numeric page id and reads the title from the page item in the locale index of the engine, not from the path store of the client. Here `getPageItem` stands for the page lookup of your engine, such as `getStoredFields()` in SlimSearch.

Every matched item keeps the ranges that `getMatchedContent()` computed, so the client can highlight the query without parsing the content again.

### Tokenizing

A search engine tokenizes the indexed documents, and the query must be tokenized the same way, otherwise the terms do not match. `createWordTokenizer()` returns a tokenizer for a language, which lowercases the terms and folds their diacritics, and keeps the repetitions so that the phrase matching still works. `isSegmenterAvailable()` tells whether `Intl.Segmenter` can split languages without whitespace, and `foldDiacritics()` and `segmentWords()` expose the two steps on their own.

### The client side

`createSearchClientConfig()` returns the client config of the plugin: it stores the config, injects the search options into the app, registers the `SearchBox` component and mounts the `SearchModal` root component. The config is read back by `getSearchClientConfig()` in these components and in the worker composables.

The options of the search box can also be read from a page with `useSearchOptions()`, which merges the engine defaults, the root options and the options of the current locale.

## Node API

### collectPageIndex

::: fields
@`app` type=`App` required

The VuePress app of the site.

@`options` type=`CollectPageIndexOptions`

The options shared by the search plugins, i.e. `indexContent`, `customFields`, `preserveTags` and `filter`.

@`store` type=`PathStore` required

The path store of the plugin.

@`indexesByPage` type=`Map<string, string[]>`

The map to fill with the index ids of every page, which is used to remove the stale items of a page on update.

:::

It returns `CollectedPageIndex`, i.e. `{ indexesByLocale, indexesByPage }`, where the items are grouped by locale path.

### generatePageIndex

::: fields
@`page` type=`Page` required

The page to index.

@`store` type=`PathStore` required

The path store of the plugin.

@`options` type=`GeneratePageIndexOptions`

The `indexContent`, `customFields` and `preserveTags` options.

:::

It returns the `IndexItem[]` of a single page: the page item, a section item per heading and a custom field item per indexable field.

### PathStore

The class that maps the numeric ids of the index to the page paths.

- `addPath(path)`: returns the id of the path, and creates it when it is new.
- `addPaths(paths)`: returns the ids of the paths.
- `deletePath(path)`: frees the id of the path, which is reused by a later path.
- `clear()`: removes every path.
- `toJSON()`: returns a JSON string that maps the stored ids to their page paths.

### prepareStore

::: fields
@`app` type=`App` required

The VuePress app of the site.

@`tempDir` type=string required

The name of the temp directory of the plugin.

@`store` type=`PathStore` required

The path store of the plugin.

:::

It writes the store into `<tempDir>/store.js`.

### writeLocaleIndex

::: fields
@`app` type=`App` required

The VuePress app of the site.

@`options` type=`PrepareIndexOptions<TIndex>` required

The `tempDir` of the plugin and the `encode` function that serializes an index.

@`locale` type=string required

The path of the locale.

@`index` type=`TIndex` required

The index of the locale.

:::

It writes the encoded index of a locale into its own chunk of the temp directory.

### writeLocaleRegistry

::: fields
@`app` type=`App` required

The VuePress app of the site.

@`tempDir` type=string required

The name of the temp directory of the plugin.

@`locales` type=`string[]` required

The paths of the locales.

:::

It writes `<tempDir>/index.js`, whose entries lazily import the chunk of every locale.

### prepareSearchIndex

::: fields
@`app` type=`App` required

The VuePress app of the site.

@`options` type=`PrepareIndexOptions<TIndex>` required

The `tempDir` of the plugin and the `encode` function that serializes an index.

@`searchIndexStore` type=`SearchIndexStore<TIndex>` required

The index of every locale.

:::

It writes the chunks of every locale, then the registry.

### prepareWorkerOptions

::: fields
@`app` type=`App` required

The VuePress app of the site.

@`tempDir` type=string required

The name of the temp directory of the plugin.

@`sortStrategy` type=string required

The sort strategy of the results, i.e. `'max'` or `'total'`.

@`languages` type=`Record<string, string>` default=`{}`

The language of each locale, keyed by locale path. The worker uses them to tokenize queries the same way as the index.

:::

It writes the sort strategy and the language of every locale into `<tempDir>/worker-options.js`.

### generateSearchWorker

::: fields
@`app` type=`App` required

The VuePress app of the site.

@`workerFile` type=string required

The path of the worker template.

@`outputFile` type=string required

The name of the generated worker, relative to the output directory.

@`indexPlaceholder` type=string required

The placeholder of the encoded index in the template.

@`sortPlaceholder` type=string required

The placeholder of the sort strategy in the template.

@`encode` type=`(index: TIndex) => string` required

The function that serializes an index, which is the same one as the `encode` of `writeLocaleIndex()`.

@`sortStrategy` type=`SearchSortStrategy` default=`'max'`

The sort strategy of the results.

@`extraPlaceholders` type=`Record<string, unknown>` default=`{}`

Extra placeholders to replace in the worker template. Every value is serialized as JSON; a placeholder whose value serializes to `undefined` is left untouched.

@`searchIndexStore` type=`SearchIndexStore<TIndex>` required

The index of every locale.

:::

It embeds the encoded index of every locale into the worker template, replaces the sort strategy and any extra placeholders, and writes the result to the output directory. It must be called on the `onGenerated` hook.

### resolveWorkerIdleTimeout

::: fields
@`timeout` type=number default=`60000`

The idle timeout in milliseconds. `Infinity` keeps the worker alive for the lifetime of the page, while negative and other non-finite values are normalized to `0`.

:::

It returns the resolved idle timeout in milliseconds. Because client defines are serialized as JSON, it encodes `Infinity` as `Number.MAX_SAFE_INTEGER` and clamps negative values to `0`.

### createSearchLogger

It returns the VuePress logger of a plugin, so that every search plugin logs its messages with the same prefix.

### getLocaleLanguage

It returns the language of a locale path, falling back to the `lang` of the site when the locale does not declare one.

### getLocaleChunkName

It returns the name of the temp chunk of a locale, which is what `writeLocaleRegistry()` imports.

### searchLocaleInfo

The default text of the search box for every built-in language, typed as `DefaultLocaleInfo<SearchLocaleData>`. The plugins pass it as the default of their `locales` option, so a site only has to translate the text it wants to change. See [Locales](../plugins/supported-locales.md).

## Shared API

The shared entry, i.e. `@vuepress/search-helper/shared`, holds the code that runs in the worker and in the browser, so its values are also re-exported by the node entry.

### buildSearchResults

::: fields
@`hits` type=`SearchHit[]` required

The hits of the engine, i.e. an index id, a score, the stored document and the matched terms.

@`displayTerms` type=`string[]` required

The terms of the query, used to highlight the matches. They must be tokenized the same way as the index.

@`getPageTitle` type=`(pageId: number) => string | undefined` required

It returns the title of a page by its index id.

@`properties` type=`'*' | readonly SearchableProperty[]` default=`'*'`

The fields that may produce matched items. `heading` builds page titles and section headings, `text` builds text items, and `customFields` builds custom-field items; `id` has no displayable content. When omitted or `'*'`, all fields are used. Pages with no matched item are omitted.

@`sortStrategy` type=`SearchSortStrategy` default=`'max'`

Whether a page is sorted by its best match (`'max'`) or by the sum of its matches (`'total'`).

:::

It returns the `SearchResult[]` of the query, i.e. a title and the matched items of the page.

### parseIndexId

It splits an index id into its `pageId`, its `kind` (`'page'`, `'section'` or `'customField'`) and its `info`, i.e. the anchor of a section or the index of a custom field.

### isSectionIndexItem and isCustomFieldIndexItem

The type guards of the section items and of the custom field items of an `IndexItem[]`.

### getMatchedContent

It returns the snippet of a content around its matches, i.e. `{ text, highlights }`, where `highlights` is the flat list of the ranges to highlight, or `null` when the content does not match.

### Tokenizers

- `createWordTokenizer(language)`: returns the tokenizer of a language, which lowercases the terms and folds their diacritics.
- `foldDiacritics(text)`: folds the diacritics of each grapheme to a base character when possible. Ordinary Latin precomposed text made of single-code-unit letters such as `Café` keeps its UTF-16 length, but the length is not preserved in general: multi-code-unit graphemes can collapse (e.g. `foldDiacritics('Cafe\u0301')` returns `'Cafe'`, and `foldDiacritics('é\u0302')` returns `'e'`). Offsets in the folded text therefore do not necessarily match offsets in the original text; use `foldText(text)` when locations have to be mapped back.
- `foldText(text)`: folds diacritics before lowercasing a text (e.g. `İ` is folded to `I` before lowercasing to `i`) and returns `{ text, starts, ends }`, where `text` is the folded, lowercased text. `starts[index]` and `ends[index]` map the UTF-16 code unit at `index` of `text` back to the original grapheme range `[starts[index], ends[index])`. A match `[start, end)` in `text` corresponds to `original.slice(starts[start], ends[end - 1])`.
- `segmentWords(text, segmenter)`: splits a text with an `Intl.Segmenter`.
- `createSegmenter(language)`: returns the segmenter of a language.
- `isSegmenterAvailable()`: tells whether the runtime provides `Intl.Segmenter`.
- `foldToken(token)`: normalizes a single token, folds only graphemes that become ASCII letters and preserves case.

### Worker protocol

The worker and the client share a message protocol, so an engine only has to implement the search itself:

- `WorkerMessageData<TOptions>`: the request, i.e. a `type` (`'all'`, `'search'` or `'suggest'`), a `query`, a `locale`, optional engine `options` and the `id` of the request.
- `WorkerResponse`: the response, i.e. the type, the id and the payload of the request.
- `createWorkerResponse(data, localeIndex, handlers, sortStrategy)`: resolves the request and returns the response, with `getSearchResults` and `getSuggestions` as handlers.
- `getOwnEntry(record, key)`: reads an entry of a record, ignoring the inherited properties.

## Client API

### createSearchClientConfig

::: fields
@`options` type=`SearchClientOptions` required

The options of the search box, i.e. `suggestion`, `searchDelay`, `suggestDelay`, `queryHistoryCount`, `resultHistoryCount`, `hotKeys`, `worker` and `workerIdleTimeout`.

@`locales` type=`ExactLocaleConfig<SearchLocaleData>` required

The text of the search box of every locale.

@`customFieldConfig` type=`Record<string, SearchCustomFieldFormatter>`

The formatters of the custom fields, indexed by the index of the field.

@`store` type=`Record<number, string>` required

The path store, which maps the id of a page to its path.

@`createDevWorker` type=`() => Worker`

The factory of the worker in the dev server. It must use the `new Worker(new URL(...))` syntax, so that the bundler can resolve the imports of the worker.

@`getLocaleSearchOptions` type=`(lang: string) => WorkerSearchOptions`

The engine specific defaults of the search options of a locale, merged before the user options.

:::

It returns the client config of the plugin, which injects the options, registers the `SearchBox` component and mounts the `SearchModal` root component.

### setSearchClientConfig and getSearchClientConfig

They set and read the config of the search client. `getSearchClientConfig()` throws when the config has not been set, i.e. when the client config of the plugin is not registered.

### createSearchWorker

It creates the worker of the search and wraps the message protocol into a `SearchWorker`:

- `all(query, localePath?, options?)`: returns the `QueryResult` of the query, i.e. its suggestions and its results.
- `suggest(query, localePath?, options?)`: returns the suggestions of the query.
- `search(query, localePath?, options?)`: returns the results of the query.
- `terminate()`: stops the worker.

In dev it creates the worker with `createDevWorker`, otherwise it loads `options.worker` from the site base.

The optional `onFailure` callback is called when the worker fails to load or crashes. Such a worker never answers again, so it must not be reused.

`isWorkerTerminatedError(error)` tells whether a rejected request is caused by a terminated worker. It allows the consumers of the shared worker to ignore the requests that were pending when the worker has been destroyed.

### getSearchWorker and terminateSearchWorker

The search box and the search results share one worker. `getSearchWorker()` returns it, and creates it on the first call, so that the index is not downloaded and parsed before the user opens the search. A worker that failed to load or crashed is replaced by the next call.

The returned worker is a `SharedSearchWorker` and does not expose `terminate()`, use `terminateSearchWorker()` to stop it.

`terminateSearchWorker()` stops the shared worker and resets it, so that the next `getSearchWorker()` call creates a new one.

The worker is long-lived by default, but the search plugins destroy it once the search modal has been closed for `workerIdleTimeout` milliseconds: `scheduleWorkerIdleTermination(timeout)` starts the timer (replacing a pending one), `cancelWorkerIdleTermination()` cancels it, and `terminateSearchWorker()` stops the worker immediately. A timeout of `0` destroys the worker as soon as the modal is closed, a positive value waits until the modal has been closed for that long, and `Infinity` keeps the worker alive for the lifetime of the page.

`resolveWorkerIdleTimeout(timeout?)` resolves the option on the node side, because `Infinity` cannot pass through the JSON serialized client defines.

### defineSearchConfig, injectSearchConfig and useSearchOptions

`defineSearchConfig()` marks the options of the plugin, `injectSearchConfig()` provides them to the app, and `useSearchOptions()` returns the options of the current locale, merged from the engine defaults, the root options and the options of the locale. The options extend `WorkerSearchOptions` with `querySplitter`, `suggestionsFilter` and `resultsFilter`.
