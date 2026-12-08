---
icon: pilcrow-left
---

# RTL

<NpmBadge package="@vuepress/plugin-rtl" />

This plugin sets text direction to RTL on configured locales.

## Usage

```bash
npm i -D @vuepress/plugin-rtl@next
```

```ts title=".vuepress/config.ts"
import { rtlPlugin } from '@vuepress/plugin-rtl'

export default {
  plugins: [
    rtlPlugin({
      // options
      locales: ['/ar/'],
    }),
  ],
}
```

## Demo

<ToggleRTLButton />

## Guide

For RTL locales, the attributes and classes of the `html` element and the inline `direction` style are applied by a script in the page head of the built pages, before the first paint. The page is therefore rendered right-to-left directly, without a flash of the left-to-right layout. Selectors whose elements are not available in the head are applied after hydration, and so are their classes. During development, the direction is applied after hydration, so a flash may still be visible.

The script records the original values before it applies the RTL state. When navigating away from an RTL locale, they are restored. Since the text direction of other locales is left-to-right, the `dir` attribute of the `html` element is set to `ltr` when it had no original value. When the selector configures `dir` on the `html` element, a non-RTL page therefore has an explicit direction.

## Options

::: fields
@`locales` type=`string[]` default=`['/']`

RTL locale paths to enable RTL layout.

@`selector` type=SelectorOptions default=`{ 'html': { dir: 'rtl' } }`

Selector configuration to enable RTL layout. The default settings mean that the `dir` attribute of the `html` element will be set to `rtl` in RTL locales.

Its type is:

```ts
interface SelectorOptions {
  [cssSelector: string]: {
    [attr: string]: string
  }
}
```

:::

<script setup>
import ToggleRTLButton from '@source/.vuepress/components/ToggleRTLButton.vue'
</script>
