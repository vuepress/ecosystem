---
url: /ecosystem/tools/helper/node/page.md
---
# Page Related

Common information generator for pages.

These functions are only available via `@vuepress/helper`.

## getPageExcerpt

Get the excerpt of the page.

```ts
export interface PageExcerptOptions {
  /**
   * Excerpt separator
   *
   * @default "<!-- more -->"
   */
  separator?: string

  /**
   * Length of excerpt
   *
   * Excerpt length will be the minimal possible length reaching this value
   *
   * @default 300
   */
  length?: number

  /**
   * Tags which is considered as custom elements
   *
   * This is used to determine whether a tag is a custom element since all unknown tags are removed in excerpt.
   *
   * @default () => false
   */
  isCustomElement?: (tagName: string) => boolean

  /**
   * Whether keep page title (first h1) in excerpt
   *
   * @default false
   */
  keepPageTitle?: boolean

  /**
   * Whether preserve tags like line numbers and highlight lines for code blocks
   *
   * @default false
   */
  keepFenceDom?: boolean
}

export const getPageExcerpt: (
  app: App,
  page: Page,
  options?: PageExcerptOptions,
) => string
```

## getPageText

Get plain text of the page.

```ts
export interface PageTextOptions {
  /**
   * Whether convert text to single line content
   *
   * @default false
   */
  singleLine?: boolean

  /**
   * Length of text
   *
   * Text length will be the minimal possible length reaching this value
   *
   * @default 300
   */
  length?: number

  /**
   * Tags to be removed
   *
   * Table and code blocks are removed by default.
   *
   * @default ['table', 'pre']
   */
  removedTags?: string[]
}

export const getPageText: (
  page: Page,
  options?: PageTextOptions,
) => string
```

## getPageRawExcerpt

Get the raw excerpt from page content.

```ts
export const getPageRawExcerpt: (
  content: string,
  separator?: string,
) => string | undefined
```

`separator` defaults to `'<!-- more -->'`. It returns `undefined` when the separator is absent.

## getText

Get plain text from HTML content.

```ts
export const getText: (
  html: string,
  options?: PageTextOptions,
) => string
```

The `options` support the same `PageTextOptions` as `getPageText`.

::: details Example

```ts
import { getText } from '@vuepress/helper'

const text = getText('<p>Hello VuePress</p>')
// 'Hello VuePress'
```

:::
