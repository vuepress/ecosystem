---
icon: folder-tree
---

# markdown-file-tree

<NpmBadge package="@vuepress/plugin-markdown-file-tree" />

This plugin renders a directory structure in Markdown, either from a Markdown unordered list (file tree), or from the code blocks of several files (code tree).

## Usage

```bash
npm i -D @vuepress/plugin-markdown-file-tree@next
```

```ts title=".vuepress/config.ts"
import { markdownFileTreePlugin } from '@vuepress/plugin-markdown-file-tree'

export default {
  plugins: [
    markdownFileTreePlugin({
      fileTree: true,
      codeTree: true,
    }),
  ],
}
```

## File Tree

In Markdown, use the `::: file-tree` container to display a directory structure with file icons and collapsible subdirectories.

### Syntax

In the `::: file-tree` container, use the built-in **Markdown unordered list syntax** to specify the file and directory structure.
Use nested list items to create subdirectories; if you want a directory to not display its contents, add a trailing slash `/` to the list item.

The following syntax can be used to customize the appearance of the file tree:

- By bolding the filename or directory name, you can highlight it, e.g. `**README.md**`
- By appending additional text starting with `#` to the filename or directory name, you can add a comment to the file or directory, e.g. `README.md # a README file`
- By prefixing the filename or directory name with `++` or `--`, you can mark the file or directory as **added** or **deleted**, e.g. `++ new-file.md` or `-- old-file.md`
- Use `...` or `…` as the name to add placeholder files and directories.
- Add any text after `:::file-tree` container to add a title to the file tree.

The file tree is keyboard accessible: focus a file or folder and press `Enter` or `Space` to expand or collapse a folder, or to open a file in a code tree.

### Example

:::: preview

::: file-tree

- docs
  - .vuepress
    - ++ config.ts
  - -- page1.md
  - README.md
- theme # a **theme** directory
  - client
    - components
      - **Navbar.vue**
    - composables
      - useNavbar.ts
    - styles
      - navbar.css
    - config.ts
  - node/
- package.json
- pnpm-lock.yaml
- .gitignore
- README.md
- …

:::

::::

## Code Tree

In Markdown, use the `::: code-tree` container to display the code blocks of several files together with a file tree, so that the structure of a small template is clear at a glance.

The panel follows the colors of the code blocks, so that it stays consistent with them even when the code blocks do not follow the light and dark themes. It reuses the code block CSS variables the highlighter declares (`--code-c-bg`, `--code-c-text`, `--code-c-line-number` and `--code-c-highlight-bg`) with the site colors as their fallbacks, so overriding them restyles the panel as well.

### Syntax

Wrap several code blocks in a `::: code-tree` container, and add a `title="filepath"` attribute to a code block to declare the file it belongs to.

````md
::: code-tree title="Project Name" height="400px" entry="src/index.ts"

```ts title="src/index.ts"
console.log('main')
```

```json title="package.json"
{}
```

:::
````

- Add a title after the `::: code-tree` container to declare the title of the code tree.
- Add a `height` attribute after the `::: code-tree` container to declare the height of the code tree. A bare number is treated as pixels.
- Add an `entry` attribute after the `::: code-tree` container to declare the file opened by default.
- Add `:active` after a code block to declare the file opened by default, which has a higher priority than `entry`.
- When neither `entry` nor `:active` is declared, the first code block is opened by default.

Code blocks without a `title` attribute are not included in the file tree, and they are not displayed.

Files and folders are displayed with their icons. The icons come from <https://icon-sets.iconify.design/> and need the optional `@iconify-json/vscode-icons` and `iconify-icon` packages:

```bash
npm i -D @iconify-json/vscode-icons iconify-icon
```

Only the icons the site displays are bundled. The built-in file and folder icons are used when the packages are not installed.

### Embedding a directory

Use `@[code-tree](dir_path)` to embed a directory as a code tree. All code files in the directory are read and rendered as code blocks.

```md
<!-- A path starting with `/` is resolved from the source directory -->

@[code-tree title="Vue App" height="400px" entry="src/main.ts"](/src)
```

- A path starting with `/` is resolved from the source directory. Any other path is resolved from the directory of the current page.
- Files that can not be displayed as code (images, media, fonts, documents and archives) are skipped, so do binary files (detected by NUL bytes or control characters) and files larger than 128 KB.
- `node_modules`, `.git`, `.cache`, `.temp`, `.DS_Store` and `.gitkeep` are ignored. So are environment files (`.env`, `.env.*`), `.vuepress/config.*`, certificates and private keys, and credentials such as `.npmrc`, `.yarnrc*`, `.pypirc`, `.netrc`, `.ssh` and `.aws`, so that sensitive files are not published by accident.
- A directory that does not exist, is not a directory, is empty, or is outside of the source directory (including through a symbolic link), is skipped with a warning.
- A file name is kept as it is, including CJK characters and spaces. Only the characters that would break the rendered code block title — a quote, a backtick, `<`, `>`, `\`, an HTML entity, and leading or trailing whitespace — are percent encoded, and an `entry` pointing to such a file must use the encoded value.

To change the ignored files, use the `codeTree.ignoreFiles` option. Its patterns are relative to the root directory of the code tree. Extend the default list with `defaultCodeTreeIgnoreFiles`, or pass your own list to replace it entirely, which also removes the default protection for environment files, keys and credentials:

```ts title=".vuepress/config.ts"
import {
  defaultCodeTreeIgnoreFiles,
  markdownFileTreePlugin,
} from '@vuepress/plugin-markdown-file-tree'

export default {
  plugins: [
    markdownFileTreePlugin({
      codeTree: {
        // Extend the default list
        ignoreFiles: [...defaultCodeTreeIgnoreFiles, '**/fixtures/**'],
        // Or replace it entirely
        // ignoreFiles: ['**/fixtures/**'],
      },
    }),
  ],
}
```

**Output:**

This page embeds `docs/code-tree-demo`:

@[code-tree title="Vue App" height="400px" entry="src/main.ts"](/code-tree-demo)

::: warning

The code tree relies on the code block title feature of the highlighter, which is enabled by default in `@vuepress/plugin-shiki` and `@vuepress/plugin-prismjs`.

Do not disable `codeBlockTitle`, or replace it with a custom render function, otherwise the file tree is rendered without any code block.

:::

### Example

:::: preview

::: code-tree title="Vue App" height="400px" entry="src/main.ts"

```vue title="src/components/HelloWorld.vue"
<template>
  <div class="hello">
    <h1>Hello World</h1>
  </div>
</template>
```

```vue title="src/App.vue"
<template>
  <div id="app">
    <h3>Vue App</h3>
    <HelloWorld />
  </div>
</template>
```

```ts title="src/main.ts"
import { createApp } from 'vue'

import App from './App.vue'

createApp(App).mount('#app')
```

```json title="package.json"
{
  "name": "Vue App",
  "scripts": {
    "dev": "vite"
  }
}
```

:::

::::

## Options

::: fields
@`fileTree` type=boolean

Whether to enable the file tree, which renders a directory structure from Markdown unordered lists inside a `::: file-tree` container. The `::: file-tree` container is not available when it is disabled.

@`codeTree` type=`boolean | MarkdownCodeTreePluginOptions`

Whether to enable the code tree, which puts the code blocks of several files together with a file tree. The `::: code-tree` container and the `@[code-tree](dir_path)` syntax are not available when it is disabled. Passing an object enables the code tree with the given options.

@@`codeTree.height` type=`number | string` default=`'320px'`

The default height of the code tree. A number will be treated as pixels.

@@`codeTree.ignoreFiles` type=string[]

The glob patterns of the files to ignore when embedding a directory with `@[code-tree](dir_path)`, relative to the root directory of the code tree.

Its default value is `defaultCodeTreeIgnoreFiles`, which also ignores environment files, certificates, private keys and credentials. The option replaces the default list instead of extending it.

:::
