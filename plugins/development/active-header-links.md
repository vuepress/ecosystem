---
url: /ecosystem/plugins/development/active-header-links.md
---
# active-header-links

This plugin will listen to page scroll event. When the page scrolls to a certain *header anchor*, this plugin will change the route hash to that *header anchor* if there is a corresponding *header link*.

This plugin is mainly used to develop themes, and has been integrated into the default theme. You won't need to use it directly in most cases.

## Usage

```bash
npm i -D @vuepress/plugin-active-header-links@next
```

```ts title=".vuepress/config.ts"
import { activeHeaderLinksPlugin } from '@vuepress/plugin-active-header-links'

export default {
  plugins: [
    activeHeaderLinksPlugin({
      // options
    }),
  ],
}
```

## Options

::: fields
@`headerLinkSelector` type=string default=`'a.vp-sidebar-item'`

Selector of *header link*.

If a *header anchor* does not have a corresponding *header link*, this plugin won't change the route hash to that anchor when scrolling to it.

@`headerAnchorSelector` type=string default=`'.header-anchor'`

Selector of *header anchor*.

You don't need to specify this option unless you have changed the class of the *header anchor* through [markdown.anchor](https://vuepress.dev/reference/config.html#markdown-anchor), e.g. by passing a custom `permalink` created with `headerLink({ class: '...' })` from [@mdit/plugin-anchor](https://mdit-plugins.github.io/anchor.html).

See also: [Guide > Markdown > Syntax Extensions > Header Anchors](https://vuepress.dev/guide/markdown.html#header-anchors).

@`delay` type=number default=`200`

The delay in milliseconds of the debounced scroll event listener.

@`offset` type=number default=`5`

The offset in pixels when a *header anchor* is determined as active.

Even if you click the link of the *header anchor* directly, the scroll position might not be exactly equal to the position of the *header anchor*, so we add an offset to avoid the error.

:::
