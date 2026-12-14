---
icon: fa-solid:share-nodes
---

# share

<NpmBadge package="@vuepress/plugin-share" />

Add share buttons to your site, so visitors can share pages to social platforms, by email, or as a QR code.

## Usage

```bash
npm i -D @vuepress/plugin-share@next
```

```ts title=".vuepress/config.ts"
import { sharePlugin } from '@vuepress/plugin-share'

export default {
  plugins: [
    sharePlugin({
      // options
    }),
  ],
}
```

The plugin registers a global `Share` component. Add it to any page:

```md
<Share />
```

## Guide

### Share Services

By default, the plugin renders buttons for X (formerly Twitter), Facebook, Reddit, Telegram, WhatsApp, and email.

You can choose the buttons to display on a page with the `services` prop. It accepts a comma separated string or an array of service names:

```md
<Share services="qq,weibo" />

<Share :services="['qq', 'weibo']" />
```

The following built-in services are available:

| Name        | Platform  | Name        | Platform  |
| ----------- | --------- | ----------- | --------- |
| `buffer`    | Buffer    | `douban`    | Douban    |
| `email`     | Email     | `evernote`  | Evernote  |
| `facebook`  | Facebook  | `flipboard` | Flipboard |
| `line`      | LINE      | `linkedin`  | LinkedIn  |
| `messenger` | Messenger | `pinterest` | Pinterest |
| `qq`        | QQ        | `qrcode`    | QR code   |
| `qzone`     | Qzone     | `reddit`    | Reddit    |
| `skype`     | Skype     | `sms`       | SMS       |
| `snapchat`  | Snapchat  | `telegram`  | Telegram  |
| `tumblr`    | Tumblr    | `vk`        | VK        |
| `weibo`     | Weibo     | `whatsapp`  | WhatsApp  |
| `wordpress` | WordPress | `x`         | X         |

The `services` plugin option decides which services are available to the client, and defaults to every built-in service. Therefore `<Share services="qq" />` works without listing `qq` in the plugin options. Services that are not listed are not shipped to the client and cannot be selected by name in the `services` prop or the `defaultServices` option, and they are dropped from the default buttons. A custom service object passed directly to the `services` prop still renders, but a custom service that should be selectable by name or displayed by default must be listed in the plugin option.

::: warning
`services` no longer selects the default buttons. If you previously passed names to `services` to choose them, move that list to `defaultServices`.
:::

### Custom Services

You can add a custom service to the `services` option:

```ts title=".vuepress/config.ts"
import { sharePlugin } from '@vuepress/plugin-share'

export default {
  plugins: [
    sharePlugin({
      services: [
        'x',
        {
          name: 'mastodon',
          link: 'https://mastodon.social/share?text=[title]&url=[url]',
          shape: '<svg>...</svg>',
          color: '#6364ff',
        },
      ],
      defaultServices: ['x', 'mastodon'],
    }),
  ],
}
```

A custom service requires `name`, `link`, and `shape`. It also supports `label`, `color`, `icon`, and `action`:

- `label` overrides the accessible label and tooltip of the button, which default to `name`.
- `shape` is the plain icon. It can be an SVG string, an image URL, or a font icon class.
- `color` is the background color used by the colorful icon.
- `icon` overrides the icon used when `colorful` is enabled.
- `action` is the behavior of the button. See [Actions](#actions).

A custom service is known to the client by name only when it is listed in the `services` plugin option. To display it by default, add its name to `defaultServices`. A custom service object passed directly to the `services` prop still renders.

To select the listed custom services by name, pass their names in the `services` prop:

```md
<Share services="x,mastodon" />
```

### Share Data

The link of each service can contain variables wrapped in brackets. They are replaced with the data of the current page:

| Variable      | Description                 |
| ------------- | --------------------------- |
| `title`       | Page title                  |
| `description` | Page description            |
| `url`         | Page URL                    |
| `excerpt`     | Page excerpt                |
| `summary`     | Page summary                |
| `tags`        | Page tags, joined by commas |
| `cover`       | Page cover                  |
| `image`       | First image on the page     |

`description`, `excerpt`, `summary`, `cover`, and `tags` fall back to the matching page frontmatter field, and `description` also falls back to the page meta tags:

```yaml
---
description: A page about VuePress
tag:
  - vuepress
  - plugin
cover: /images/cover.png
---
```

You can override the title, description, excerpt, summary, cover, and tags per page with props that receive the current page. `url` and `image` are always derived from the page:

```md
<Share
  :title-getter="(page) => page.title.toUpperCase()"
  :tag-getter="() => 'vuepress'"
/>
```

### Actions

A service opens its link in a popup window by default. The built-in QR code service uses `qrcode`, and the email service opens a new tab. For custom services, set `action` to one of:

- `popup`: Opens the link in a centered popup window.
- `open`: Opens the link in a new tab.
- `navigate`: Opens the link in the current tab.
- `qrcode`: Shows a QR code of the link.

A custom `qrcode` service receives its link verbatim, so it is not percent-encoded.

### Appearance

Buttons are muted and colored on hover. Use `colorful` to render the brand color:

```md
<Share colorful />
```

Use `inline` to remove the vertical margin, which is useful when the buttons are placed in a paragraph or a layout slot:

```md
<Share inline />
```

## Options

::: fields
@`services` type=`ShareService[]`

Services available to the client. Built-in services are selected by name, and a custom service is provided as an object.

Defaults to all built-in services.

See also: [Share Services](#share-services) and [Custom Services](#custom-services).

@`defaultServices` type=`string[]` default=`['x', 'facebook', 'reddit', 'telegram', 'whatsapp', 'email']`

Names of the services displayed by default.

Names that are not available in `services` are ignored with a warning.

See also: [Share Services](#share-services).

@`xUserName` type=string

X username used by the `via` parameter of the built-in `x` service.
:::

## Component Props

::: fields
@`services` type=`string | (string | ShareServiceOptions)[]`

Services to display. It can be a comma separated string or an array of names and custom service objects.

Defaults to the `defaultServices` plugin option.

@`titleGetter` type=`(page: PageData) => string`

Getter for the share title.

Defaults to the page title.

@`descriptionGetter` type=`(page: PageData) => string | null | undefined`

Getter for the share description.

Defaults to the `description` frontmatter and meta tags.

@`excerptGetter` type=`(page: PageData) => string | null | undefined`

Getter for the share excerpt.

Defaults to the page excerpt and `excerpt` frontmatter.

@`summaryGetter` type=`(page: PageData) => string | null | undefined`

Getter for the share summary.

Defaults to the page summary and `summary` frontmatter.

@`coverGetter` type=`(page: PageData) => string | null | undefined`

Getter for the share cover.

Defaults to the page cover, `cover` frontmatter, and `og:image` meta tag.

@`tagGetter` type=`(page: PageData) => string | string[] | null | undefined`

Getter for the share tags.

Defaults to the `tag` and `tags` frontmatter.

@`inline` type=boolean

Whether to display the buttons inline.

@`colorful` type=boolean

Whether to use colorful icons.
:::
