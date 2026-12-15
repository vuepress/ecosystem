---
icon: sigma
---

# markdown-math

<NpmBadge package="@vuepress/plugin-markdown-math" />

在你的 Markdown 添加数学支持。

此插件允许你使用 `mathjax` 或 `katex` 在 Markdown 中渲染 $\TeX$ 内容。

## 使用方法 {#usage}

```bash
npm i -D @vuepress/plugin-markdown-math@next

# 安装下列包之一:
npm i -D @mathjax/src
npm i -D katex
```

```ts title=".vuepress/config.ts"
import { markdownMathPlugin } from '@vuepress/plugin-markdown-math'

export default {
  plugins: [
    markdownMathPlugin({
      // 选项
    }),
  ],
}
```

## 格式 {#syntax}

- 内联模式：`$xxx$`

  ::: preview

  Euler's identity $e^{i\pi}+1=0$ is a beautiful formula in $\mathbb{R}^2$.

  :::

- 显示模式：

  ```md
  $$xxx$$

  $$
  xxx
  $$
  ```

  ::: preview

  $$
  \frac {\partial^r} {\partial \omega^r} \left(\frac {y^{\omega}} {\omega}\right)
  = \left(\frac {y^{\omega}} {\omega}\right) \left\{(\log y)^r + \sum_{i=1}^r \frac {(-1)^ Ir \cdots (r-i+1) (\log y)^{ri}} {\omega^i} \right\}
  $$

  :::

:::: tip 转义

可以通过在 `$` 字符之前使用 `\` 或在 `$` 字符前后添加空格来完成转义：

::: preview

$a=1$ 是一个 TeX 方程，而 $ a=1 $ 和 \$a=1$ 不是。

:::

::::

## 支持列表 {#support-list}

TeX 教程:

- [TeX 教程](https://www.overleaf.com/learn/latex/Learn_LaTeX_in_30_minutes)
- [TeX 速查表](https://mdit-plugins.github.io/zh/tex.html#tex-tutorial)

插件教程和常见问题: [TeX](https://mdit-plugins.github.io/zh/tex.html#tex-%E6%95%99%E7%A8%8B)

Katex:

- [KaTeX 支持功能](https://katex.org/docs/supported.html)
- [KaTeX 支持列表](https://katex.org/docs/support_table.html)

Mathjax:

- [支持的 TeX/LaTeX 命令](https://docs.mathjax.org/en/latest/input/tex/macros/index.html#tex-commands)

## 选项 {#options}

::: fields
@`type` type=`'katex' | 'mathjax'`

用于渲染 $\TeX$ 内容的包。

- `'katex'`：使用 [KaTeX](https://katex.org/)
- `'mathjax'`：使用 [MathJax](https://www.mathjax.org/)

当未指定此选项时，插件将尝试检测安装了哪个包。如果两者都安装了，它将使用“mathjax”。

@`delimiters` type=`'brackets' | 'dollars' | 'all'` default=`'dollars'`

启用的数学分隔符语法。

- `"brackets"`: 使用 `\(...\)` 表示内联数学，使用 `\[...\]` 表示显示模式数学（LaTeX 风格）
- `"dollars"`: 使用 `$...$` 表示内联数学，使用 `$$...$$` 表示显示模式数学（常见 Markdown 风格）
- `"all"`: 启用括号和美元符号两种语法

:::

### 使用 KaTeX {#using-katex}

使用 KaTeX 时，任何其他选项都将作为 `KatexOptions` 传递给 KaTeX。有关所有可用选项，请参阅 [KaTeX 文档](https://katex.org/docs/options.html)。

此外，还支持 2 个特殊选项：

::: fields
@`copy` type=boolean

是否启用复制扩展。

@`mhchem` type=boolean

是否启用 mhchem 扩展。

:::

### 使用 MathJax {#using-mathjax}

使用 MathJax 时，你可以设置：

::: fields
@`tex` type=object

传递给 TeX 输入解析器的选项。

@`output` type=`'svg' | 'chtml'` default=`'svg'`

输出格式，SVG 或通用 HTML。

@`chtml` type=object

传递给通用 HTML 输出解析器的选项。

@`svg` type=object

传递给 SVG 输出解析器的选项。

@`preloadDynamicFonts` type=boolean default=`true`

是否在创建 MathJax 实例时预加载所选输出格式的全部动态字体文件。`render()` 是同步的，因此除非你提供了能同步解析这些文件的自定义 `asyncLoad` 加载器（`@mdit/plugin-mathjax-slim` 的高级选项），或只渲染已加载字体组中的字形，否则请保持开启。

:::

## 客户端 API {#client-api}

### useKatexCopy

```ts
const useKatexCopy: () => void
```

为当前组件启用 KaTeX 复制扩展。它必须在组件的 `setup` 中调用，并会在组件挂载时加载扩展，让渲染后的公式可以复制为 TeX 源码。

启用 `copy` 选项时，插件会自动调用该组合式函数。
