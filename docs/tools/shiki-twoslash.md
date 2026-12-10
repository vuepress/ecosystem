---
icon: hammer
---

# shiki-twoslash

<NpmBadge package="@vuepress/shiki-twoslash" />

[Twoslash](https://twoslash.netlify.app/) integration for `@vuepress/plugin-shiki`.

Twoslash runs the TypeScript compiler on a code sample, so that its types, errors and completions are known at build time. This package turns a Twoslash result into the markup of the code sample, and renders the information as a popup that appears when the reader hovers the sample. It is the optional dependency that `@vuepress/plugin-shiki` loads when its `twoslash` option is enabled.

## Usage

```bash
npm i @vuepress/shiki-twoslash@next
```

It is only used by `@vuepress/plugin-shiki`, which does not install it by default to keep the site small. Enable the feature in the plugin after installing the package:

```ts title=".vuepress/config.ts"
import { shikiPlugin } from '@vuepress/plugin-shiki'

export default {
  plugins: [
    shikiPlugin({
      twoslash: true,
    }),
  ],
}
```

The `twoslash` option also accepts an object of the options below, and the code blocks that should be checked must carry the `twoslash` marker in their info string. See [Shiki > Twoslash Support](../plugins/markdown/shiki.md#twoslash-support).

## Guide

### Running Twoslash on a code block

A code block is checked when its info string has the `twoslash` marker, which is matched by the `explicitTrigger` option by default:

````md
```ts twoslash
const a = 1
const b = 23

console.log(a + b)
```
````

The transformer only runs on `ts`, `tsx`, `js`, `jsx`, `json` and `vue` code blocks. A Vue block is compiled by `twoslash-vue` first, so the script of a single file component can be checked as well.

The transformer disables the `v-pre` handling of the triggered blocks, because the markup of the popups must be compiled by Vue, so do not add the `:v-pre` marker to a Twoslash block. The braces of the generated markup are escaped, so that Vue does not read them as interpolations.

### Resolving the types

Twoslash needs the TypeScript compiler options of the site. The transformer starts from the default Twoslash options, adds the `baseUrl` of the current working directory, and merges the `paths` of the `tsconfig.json` of the working directory with the ones of the `twoslashOptions` option, so that the aliases of a site resolve in its code samples:

```ts title=".vuepress/config.ts"
import { shikiPlugin } from '@vuepress/plugin-shiki'

export default {
  plugins: [
    shikiPlugin({
      twoslash: {
        twoslashOptions: {
          compilerOptions: {
            lib: ['es2015', 'dom'],
          },
        },
      },
    }),
  ],
}
```

A Twoslash error fails the build in CI and in production, and is logged without failing it in the dev server. The `throws` option forces either behavior.

### Caching the resolved types

Twoslash is slow, so the result of every code sample can be cached on the file system and reused until the sample changes. `createFileSystemTypesCache()` writes the result of a sample into a JSON file named by the hash of its code:

```ts title=".vuepress/config.ts"
import { shikiPlugin } from '@vuepress/plugin-shiki'
import { createFileSystemTypesCache } from '@vuepress/shiki-twoslash'
import { path } from 'vuepress/utils'

export default {
  plugins: [
    shikiPlugin({
      twoslash: {
        typesCache: createFileSystemTypesCache({
          dir: path.resolve(import.meta.dirname, '.cache/twoslash'),
        }),
      },
    }),
  ],
}
```

The directory is created when the cache is initialized, so it does not have to exist. Remember to ignore it in the version control.

### Rendering the popups

The popups are rendered as [FloatingVue](https://floating-vue.starpad.dev/) menus, so the client config of the plugin has to register the component and import the styles of both FloatingVue and the package:

```ts title="src/client/config.ts"
import { enhanceTwoslash } from '@vuepress/shiki-twoslash/client'
import { defineClientConfig } from 'vuepress/client'

import '@vuepress/shiki-twoslash/twoslash.css'

export default defineClientConfig({
  enhance({ app }) {
    enhanceTwoslash(app)
  },
})
```

`enhanceTwoslash()` registers FloatingVue with the themes that the renderer uses: `twoslash` for the hover and query popups, and `twoslash-completion` for the completion list. Since a popup is positioned when it is opened, the poppers are recomputed when a code tab is switched.

### Customizing styles

The colors of the Twoslash popups and annotations are configured with CSS custom properties. Their names carry `-c-`:

| Previous name                   | Current name                      |
| ------------------------------- | --------------------------------- |
| `--twoslash-underline-color`    | `--twoslash-c-underline`          |
| `--twoslash-border-color`       | `--twoslash-c-border`             |
| `--twoslash-cursor-color`       | `--twoslash-c-cursor`             |
| `--twoslash-matched-color`      | `--twoslash-c-matched`            |
| `--twoslash-unmatched-color`    | `--twoslash-c-unmatched`          |
| `--twoslash-error-color`        | `--twoslash-c-error`              |
| `--twoslash-error-bg`           | `--twoslash-c-error-bg`           |
| `--twoslash-warn-color`         | `--twoslash-c-warn`               |
| `--twoslash-warn-bg`            | `--twoslash-c-warn-bg`            |
| `--twoslash-tag-color`          | `--twoslash-c-tag`                |
| `--twoslash-tag-bg`             | `--twoslash-c-tag-bg`             |
| `--twoslash-tag-warn-color`     | `--twoslash-c-tag-warn`           |
| `--twoslash-tag-warn-bg`        | `--twoslash-c-tag-warn-bg`        |
| `--twoslash-tag-annotate-color` | `--twoslash-c-tag-annotate`       |
| `--twoslash-tag-annotate-bg`    | `--twoslash-c-tag-annotate-bg`    |
| `--twoslash-highlighted-bg`     | `--twoslash-c-highlighted-bg`     |
| `--twoslash-highlighted-border` | `--twoslash-c-highlighted-border` |
| `--twoslash-popup-bg`           | `--twoslash-c-popup-bg`           |
| `--twoslash-popup-color`        | `--twoslash-c-popup`              |
| `--twoslash-popup-shadow`       | `--twoslash-c-popup-shadow`       |
| `--twoslash-docs-color`         | `--twoslash-c-docs`               |

The names follow the `-c-` convention, so some properties drop the `-color` suffix, for example `--twoslash-c-popup` and `--twoslash-c-docs`.

The previous names come from the public API of `@shikijs/twoslash/style-rich.css`, which this repository never loads. Override the colors with the current names.

The non-color properties keep their names: `--twoslash-docs-font`, `--twoslash-code-font`, `--twoslash-code-size`, `--twoslash-code-line-height` and `--twoslash-z-index`.

## Node API

### createTwoslashTransformer

::: fields
@`options` type=`ShikiTwoslashOptions`

The options of the transformer, see [Options](#options).
:::

It returns the `ShikiTransformer` of the package, named `vuepress:twoslash`, which runs Twoslash on the triggered code blocks and renders its result with `rendererFloatingVue()`. It is an async function, because it reads the `tsconfig.json` of the working directory before creating the transformer.

It is loaded by `@vuepress/plugin-shiki` itself, so you only need it when you write your own highlighter integration.

### rendererFloatingVue

::: fields
@`options` type=`TwoslashFloatingVueRendererOptions`

The renderer options, i.e. the `RendererRichOptions` of Twoslash and the `floatingVue` options below.
:::

It returns the renderer of the package, i.e. a `rendererRich` that renders every popup as a FloatingVue menu with the theme names that `enhanceTwoslash()` registers. An error of a code sample is rendered on its line by default.

### createFileSystemTypesCache

::: fields
@`dir` type=string required

The directory that stores the cached results.
:::

It returns a `TwoslashTypesCache`, which reads and writes the result of a code sample as `<hash>.json` in the directory. The directory is created by the `init()` hook of the cache.

### resolveTypeScriptPaths

It reads the `compilerOptions.paths` of the `tsconfig.json` of the working directory. The file is parsed with [get-tsconfig](https://github.com/privatenumber/get-tsconfig), so JSONC syntax and `extends` are supported. The paths are resolved against `baseUrl` when it is set, otherwise against the directory of the `tsconfig.json`. It returns `null` when the file does not exist or cannot be parsed, and a `TypeScriptPaths`, i.e. a `Record<string, string[]>`, otherwise.

## Client API

### enhanceTwoslash

::: fields
@`app` type=`App` required

The Vue app of the site.
:::

It registers the FloatingVue component and the themes of the package into the app, and imports the styles of FloatingVue. It must be called once in the client config of the plugin, together with the import of `@vuepress/shiki-twoslash/twoslash.css`.

## Options

### ShikiTwoslashOptions

::: fields
@`explicitTrigger` type=`RegExp | boolean` default=`true`

Whether Twoslash only runs on the code blocks that carry its marker. `true` matches the `twoslash` marker, a `RegExp` replaces the marker and `false` runs Twoslash on every supported code block.

@`twoslashOptions` type=`TransformerTwoslashOptions['twoslashOptions'] & VueSpecificOptions`

The options of Twoslash itself, merged after its defaults. Its `compilerOptions` are merged with the resolved `paths` of the site.

@`typesCache` type=`TwoslashTypesCache`

The cache of the resolved types, e.g. the one returned by `createFileSystemTypesCache()`.

@`throws` type=boolean

Whether a Twoslash error fails the build. It defaults to `process.env.CI` or the production environment, so an error fails the build in CI and in a production build.

@`errorRendering` type=`'line' | 'hover'` default=`'line'`

Where the error of a code sample is rendered, inherited from `RendererRichOptions`. `'line'` marks the line, and `'hover'` only shows it in the popup.
:::

The options also extend `TransformerTwoslashOptions` of `@shikijs/twoslash` and `RendererRichOptions` of its rich renderer.

### TwoslashFloatingVueOptions

::: fields
@`classCopyIgnore` type=string default=`'vp-copy-ignore'`

The class of the elements that the copy code button must ignore.

@`classFloatingPanel` type=string default=`'twoslash-floating'`

The class of the floating panel of a popup.

@`classCode` type=string default=`'vp-code'`

The class of the code elements of a popup.

@`classMarkdown` type=string default=`''`

The class of the markdown elements of a popup.

@`attrMarkdown` type=string default=`'vp-content'`

The attribute that marks the markdown content of a popup.

@`floatingVueTheme` type=string default=`'twoslash'`

The FloatingVue theme of the hover and query popups.

@`floatingVueThemeQuery` type=string default=`'twoslash-query'`

The FloatingVue theme of the query popups.

@`floatingVueThemeCompletion` type=string default=`'twoslash-completion'`

The FloatingVue theme of the completion popups.
:::

They are passed as the `floatingVue` option of `ShikiTwoslashOptions` and `TwoslashFloatingVueRendererOptions`.
