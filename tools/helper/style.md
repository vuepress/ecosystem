---
url: /ecosystem/tools/helper/style.md
---
# Styles

The following styles are provided.

## Normalize

`@vuepress/helper/normalize.css` is a CSS file that normalizes the default styles of the browser. It is recommended to import it in community themes.

## Colors

`@vuepress/helper/colors.css` provides the default `--vp-c-*` color palette, including `--vp-c-white`, `--vp-c-black`, and the `grey`, `indigo`, `purple`, `blue`, `green`, `yellow`, and `red` colors. Each color has `-text`, `-hover`, `-bg`, and `-soft` variants. The palette switches automatically with `[data-theme='dark']`.

## Message

`@vuepress/helper/message.css` provides the styles for the [`Message`](./client.md#message) client utility. It defines the message container, message items, and enter/leave animations.

You can customize it with the following CSS variables:

* `--message-offset`: offset from the top of the viewport, defaults to `calc(var(--vp-header-offset, 3.6rem) + 1rem)`.
* `--message-timing-duration`: duration of the enter/leave animation, defaults to `0.3s`.
* `--message-timing-function`: timing function of the enter/leave animation, defaults to `ease-in-out`.
* `--message-gap`: gap between messages, defaults to `0.5rem`.

## Screen Reader Only

`@vuepress/helper/sr-only.css` provides the `.sr-only` class, which visually hides an element while keeping it available to screen readers.

```html
<span class="sr-only">Additional information for screen readers</span>
```

## Transitions

`@vuepress/helper/transition/*.css` is a collection of CSS files that provide transitions for elements. It is recommended to import for use as needed in community themes.

* `fade-in.css`
* `fade-in-up.css`
* `fade-in-down.css`
* `fade-in-left.css`
* `fade-in-right.css`
* `fade-in-scale-up.css`
* `fade-in-height-expand.css`
* `fade-in-width-expand.css`
* `slide-in-up.css`
* `slide-in-down.css`
* `slide-in-left.css`
* `slide-in-right.css`

**Usage:**

```vue
<script setup>
import { ref } from 'vue'

import '@vuepress/helper/transition/fade-in.css'

const show = ref(true)
</script>

<template>
  <Transition name="fade-in">
    <div v-show="show">...</div>
  </Transition>
</template>
```

**CSS Variables:**

```css
:root {
  /* general transitions variables */

  --transition-ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
  --transition-ease-out: cubic-bezier(0, 0, 0.2, 1);
  --transition-ease-in: cubic-bezier(0.4, 0, 1, 1);
  --transition-duration: 0.2s;
  --transition-slow-duration: 0.3s;
  --transition-enter-duration: var(--transition-duration);
  --transition-leave-duration: var(--transition-duration);
  --transition-delay: 0.1s;

  /* specific transitions variables */

  --transition-fade-in-up-offset: 10px;
  --transition-fade-in-down-offset: -10px;
  --transition-fade-in-left-offset: 10px;
  --transition-fade-in-right-offset: -10px;

  --transition-fade-in-scale-up-scale: 0.9;
  --transition-fade-in-scale-up-duration: var(--transition-duration);
  --transition-fade-in-scale-up-origin: inherit;

  --transition-slide-in-up-offset: 100%;
  --transition-slide-in-down-offset: -100%;
  --transition-slide-in-left-offset: 100%;
  --transition-slide-in-right-offset: -100%;
}
```

## SCSS Utilities

`@vuepress/helper` also exposes SCSS functions and mixins through its `sass` entry:

```scss
@use 'pkg:@vuepress/helper' as helper;

:root {
  @include helper.color-palette('accent', #5086a1);
}

.icon {
  @include helper.mask-svg('<svg viewBox="0 0 24 24"><path d="..." /></svg>');
}
```

Available utilities:

* `helper.get-soft-color($color)`, `helper.get-hover-color($color)`, and `helper.get-background-color($color)`: derive the `-soft`, `-hover`, and `-bg` colors from a color.
* `helper.color-palette($name, $color)` mixin: outputs `--vp-c-<name>`, `--vp-c-<name>-hover`, `--vp-c-<name>-bg`, and `--vp-c-<name>-soft`.
* `helper.encode-svg($svg)` function: encodes an SVG into a `url('data:image/svg+xml;utf8,...')` value.
* `helper.background-svg($svg)` mixin: sets the encoded SVG as the background image.
* `helper.mask-svg($svg, $color: currentColor)` mixin: uses the encoded SVG as a mask image.
