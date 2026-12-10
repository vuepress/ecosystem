---
icon: hammer
---

# highlighter-helper

<NpmBadge package="@vuepress/highlighter-helper" />

语法高亮插件的公共工具包。

高亮后的代码块包含两部分：高亮器生成的代码，以及代码块周围的装饰。该包提供这些装饰，即行号、折叠行、标题栏与空白符标记，以及它们的样式。因此每个高亮器渲染出的代码块都一致，新的高亮插件也不必重新实现它们。

`@vuepress/plugin-shiki`、`@vuepress/plugin-prismjs` 与 `@vuepress/plugin-markdown-file-tree` 都使用了该包。

## 使用 {#usage}

```bash
npm i @vuepress/highlighter-helper@next
```

本仓库的高亮插件都依赖该包，因此它会随这些插件一起安装。只有在你编写自己的高亮插件时才需要显式安装。

这些装饰会重写 markdown-it 的代码围栏规则，并装饰该规则生成的 HTML，因此必须在高亮器的围栏规则之后注册：

```ts title="src/node/myHighlighterPlugin.ts"
import {
  codeBlockTitle,
  collapsedLines,
  lineNumbers,
} from '@vuepress/highlighter-helper'
import type { Plugin } from 'vuepress/core'

export const myHighlighterPlugin = (): Plugin => ({
  name: 'my-highlighter-plugin',

  extendsMarkdown: (md) => {
    // 高亮器的围栏规则
    md.renderer.rules.fence = myFenceRenderer

    md.use(lineNumbers, { lineNumbers: true })
    md.use(collapsedLines, { collapsedLines: 15 })
    md.use(codeBlockTitle, { codeBlockTitle: true })
  },
})
```

客户端需要启用功能的样式，请在客户端配置中导入：

```ts title="src/client/config.ts"
import '@vuepress/highlighter-helper/styles/base.css'
import '@vuepress/highlighter-helper/styles/line-numbers.css'
import '@vuepress/highlighter-helper/styles/collapsed-lines.css'
import '@vuepress/highlighter-helper/styles/code-block-title.css'
```

::: tip

`base.css` 包含所有功能共用的布局变量与容器样式，其他文件只包含各自功能的样式。

:::

## 指南 {#guide}

### 行号 {#line-numbers}

该装饰会在代码旁添加一个 `.vp-line-numbers` 元素，并把代码块切换为 `line-numbers-mode` 布局，样式位于 `styles/line-numbers.css`。

`lineNumbers: true` 为所有代码块启用行号，`lineNumbers: <number>` 只为行数不少于该数字的代码块启用行号。单个代码块可以在信息串中覆盖全局配置：

- `:line-numbers` 启用行号。
- `:line-numbers=<number>` 启用行号并从该数字开始计数，例如 `:line-numbers=10` 会把第一行编号为 10。
- `:no-line-numbers` 关闭行号。

如果高亮器无法为某些代码块渲染行号，例如该代码块已被其他转换器接管，可以通过 `resolveLineNumbers` 选项自行解析标记：

```ts
md.use(lineNumbers, {
  lineNumbers: true,
  resolveLineNumbers: (info) => (info.includes('twoslash') ? false : undefined),
})
```

返回 `undefined` 时会回退到内置的解析逻辑。

### 折叠代码行 {#collapsed-lines}

该装饰会为代码块添加 `.vp-collapsed-lines` 元素，并把其切换为 `has-collapsed-lines collapsed` 布局，可见行数存放在 `--vp-collapsed-lines` CSS 变量中。样式位于 `styles/collapsed-lines.css`，展开行为由客户端的 `setupCollapsedLines()` 提供。

该元素是一个无障碍按钮：带有 `role="button"`、`tabindex="0"` 与 `aria-expanded`，按 Enter 或空格键即可展开、折叠代码块，因此代码块可以用键盘访问。

该功能默认关闭：`collapsedLines: true` 会从第 15 行开始折叠所有代码块，`collapsedLines: <number>` 则从指定行开始折叠。单个代码块可以在信息串中覆盖全局配置：

- `:collapsed-lines` 折叠该代码块。
- `:collapsed-lines=<number>` 从指定行开始折叠该代码块。
- `:no-collapsed-lines` 保持该代码块展开。

### 代码块标题 {#code-block-title}

信息串中的 `title` 属性会渲染为代码上方的标题栏：

````md
```ts title="src/index.ts"
export const foo = 'bar'
```
````

默认的渲染会转义标题，并把代码块包裹为 `.vp-code-block-with-title` 与 `.vp-code-block-title-bar` 元素，样式位于 `styles/code-block-title.css`。传入函数会替换默认的渲染。该函数收到的是未经转义的原始标题，因此插入标记前请先转义：

```ts title="src/node/myHighlighterPlugin.ts"
export const myHighlighterPlugin = (): Plugin => ({
  extendsMarkdown: (md) => {
    md.use(codeBlockTitle, {
      codeBlockTitle: (title, code) =>
        `<div class="my-code-block"><div class="my-code-block-title">${md.utils.escapeHtml(title)}</div>${code}</div>`,
    })
  },
})
```

### 空白字符 {#whitespace}

该包负责解析代码块的空白符标记，而空白符本身由高亮器渲染，例如通过转换器。位置可以是 `all`、`boundary`、`leading` 或 `trailing`，`resolveWhitespacePosition()` 返回：

- 代码块带有 `:no-whitespace` 标记时返回 `false`。
- 存在 `:whitespace=<position>` 标记时返回该位置。
- 代码块只有裸 `:whitespace` 标记时返回全局配置，全局配置不是位置时回退为 `all`。
- 代码块没有标记时返回全局配置，当全局配置为 `true` 时返回 `false`，即启用功能但默认不渲染空白符。

## Node.js 端 API {#node-api}

### lineNumbers

::: fields
@`lineNumbers` type=`boolean | number | 'disable'` default=`true`

是否为代码块显示行号。数字只为行数不少于该数字的代码块启用，`'disable'` 会完全关闭该功能（包括标记）。

@`removeLastLine` type=boolean default=`false`

统计行数前是否移除代码的最后一行。

@`resolveLineNumbers` type=`(info: string) => boolean | undefined`

针对单个代码块的自定义解析函数，收到代码块的信息串并返回是否显示行号。返回 `undefined` 时回退到内置解析。
:::

它会重写 `md.renderer.rules.fence`，`lineNumbers` 为 `'disable'` 时直接返回。

### resolveLineNumbers

它从代码块信息串中解析行号标记：`:line-numbers` 返回 `true`，`:line-numbers=<number>` 返回起始行号，`:no-line-numbers` 返回 `false`，没有标记时返回 `null`。

### collapsedLines

::: fields
@`collapsedLines` type=`boolean | number | 'disable'` default=`'disable'`

是否折叠超过一定行数的代码块。`true` 从第 15 行开始折叠，数字从该行开始折叠，`'disable'` 会完全关闭该功能（包括标记）。

@`removeLastLine` type=boolean default=`false`

统计行数前是否移除代码的最后一行。
:::

它会重写 `md.renderer.rules.fence`，`collapsedLines` 为 `'disable'` 时直接返回。

### resolveCollapsedLines

它从代码块信息串中解析折叠行标记：`:collapsed-lines` 返回 `true`，`:collapsed-lines=<number>` 返回起始行，`:no-collapsed-lines` 返回 `false`，没有标记时返回 `null`。

### codeBlockTitle

::: fields
@`codeBlockTitle` type=`CodeBlockTitleRender | boolean` default=`true`

是否渲染代码块的标题。传入函数会替换默认渲染，函数签名为 `(title: string, code: string) => string`，收到原始标题与代码块渲染后的 HTML。
:::

它会重写 `md.renderer.rules.fence`，只装饰信息串中带 `title` 属性的代码块。

### resolveAttr

它返回代码块信息串中某个属性的值，例如 `resolveAttr('ts title="src/index.ts"', 'title')` 返回 `'src/index.ts'`，属性不存在时返回 `null`。属性值可以用单引号或双引号包裹。

### resolveWhitespacePosition

::: fields
@`info` type=string required

代码块的信息串。

@`globalOption` type=`WhitespacePosition | true` required

插件的空白符配置。`true` 会被解析为 `'all'`。
:::

它返回需要渲染的 `WhitespacePosition`，即 `'all'`、`'boundary'`、`'leading'` 或 `'trailing'`，代码块不渲染空白符时返回 `false`。

### WHITESPACE_REGEXP 与 NO_WHITESPACE_REGEXP

分别是匹配信息串中 `:whitespace` 与 `:no-whitespace` 标记的正则表达式，并带有具名分组，以便高亮器共用同一套标记语法。

## 客户端 API {#client-api}

### setupCollapsedLines

::: fields
@`selector` type=string default=`'div[class*="language-"].has-collapsed-lines > .vp-collapsed-lines'`

展开已折叠代码块的元素选择器。
:::

它注册点击与键盘监听，切换代码块的 `collapsed` 类、更新其 `aria-expanded` 状态，并在折叠时把代码块滚动到视口中央，因此需要在插件的客户端配置中调用一次。

## 样式 {#styles}

每个功能都会提供一份编译后的 CSS 文件，通过 `@vuepress/highlighter-helper/styles/<name>.css` 引入：

- `base.css`：所有功能共用的布局变量与容器样式。
- `code-block-title.css`：标题栏。
- `collapsed-lines.css`：折叠行及其渐变。
- `line-numbers.css`：行号。
- `notation-diff.css`、`notation-error-level.css`、`notation-focus.css`、`notation-highlight.css`、`notation-word-highlight.css`：高亮器为行或词添加的标记，即 diff、错误级别、聚焦、高亮与词高亮。
- `whitespace.css`：渲染出的空白符。

`@vuepress/highlighter-helper/scss/code-title-icon` 提供 `style()` mixin，可以为标题匹配的代码块添加图标，本站用它展示文件类型的图标：

```scss title=".vuepress/styles/index.scss"
@use '@vuepress/highlighter-helper/scss/code-title-icon';

@include code-title-icon.style(
  (
    title: '.vuepress/config.ts',
    match: 'equals',
    icon: '/images/vuepress.png',
  ),
  (
    title: '.scss',
    match: 'endsWith',
    icon: '/images/sass.svg',
  )
);
```

`match` 支持 `equals`、`startsWith`、`endsWith` 与 `contains`，其他值会输出警告并被忽略。
