---
icon: panel-top
---

# 页面相关 {#page-related}

页面常见信息生成器。

这些函数仅在 `@vuepress/helper` 中可用。

## getPageExcerpt

获取页面摘要。

```ts
export interface PageExcerptOptions {
  /**
   * 摘要分隔符
   *
   * @default "<!-- more -->"
   */
  separator?: string

  /**
   * 摘要的长度
   *
   * 摘要的长度会尽可能的接近这个值
   *
   * @default 300
   */
  length?: number

  /**
   * 被认为是自定义元素的标签
   *
   * 用于判断一个标签是否是自定义元素，因为在摘要中，所有的未知标签都会被移除。
   *
   * @default () => false
   */
  isCustomElement?: (tagName: string) => boolean

  /**
   * 是否保留页面标题 (第一个 h1)
   *
   * @default false
   */
  keepPageTitle?: boolean

  /**
   * 是否保留代码块的标签，诸如行号和高亮行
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

获取页面纯文本。

```ts
export interface PageTextOptions {
  /**
   * 是否将文字转换成单行内容
   *
   * @default false
   */
  singleLine?: boolean

  /**
   * 文字的长度
   *
   * 文字的长度会尽可能的接近这个值
   *
   * @default 300
   */
  length?: number

  /**
   * 需要移除的标签
   *
   * 默认情况下表格和代码块会被移除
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

从页面原始内容中获取未经处理的摘要。

```ts
export const getPageRawExcerpt: (
  content: string,
  separator?: string,
) => string | undefined
```

`separator` 默认为 `'<!-- more -->'`。缺少分隔符时返回 `undefined`。

## getText

从 HTML 内容中获取纯文本。

```ts
export const getText: (
  html: string,
  options?: PageTextOptions,
) => string
```

`options` 支持与 `getPageText` 相同的 `PageTextOptions`。

::: details 示例

```ts
import { getText } from '@vuepress/helper'

const text = getText('<p>Hello VuePress</p>')
// 'Hello VuePress'
```

:::

## isTocElement

根据元素属性检查其是否为目录容器。

```ts
export const isTocElement: (
  attribs: Record<string, string | undefined>,
) => boolean
```

`id` 会整体比较，而 `class` 中的每个类名会分别比较。可识别的标识符为 `table-of-contents` 和 `toc`。

::: details 示例

```ts
import { isTocElement } from '@vuepress/helper'

isTocElement({ id: 'toc' }) // true
isTocElement({ class: 'custom-class toc' }) // true
isTocElement({ id: 'my-toc' }) // false
```

:::
