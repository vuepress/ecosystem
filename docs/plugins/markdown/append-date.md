---
icon: calendar
---

# append-date

<NpmBadge package="@vuepress/plugin-append-date" />

This plugin will append writing date to frontmatter based on [@vuepress/plugin-git](../development/git.md).

## Usage

```bash
npm i -D @vuepress/plugin-append-date@next
```

```ts title=".vuepress/config.ts"
import { appendDatePlugin } from '@vuepress/plugin-append-date'

export default {
  plugins: [appendDatePlugin()],
}
```

## Guide

### Time Format

By default, the plugin writes the date under the `date` key in `YYYY-MM-DD` format.

When `format` is `"time"`, the key defaults to `time` instead, and the value is a time-only string in `HH:mm:ss` format. This keeps the `date` key reserved for a valid page date.

If `format` is `"time"` and `key` is explicitly set to `"date"`, a time-only value would break `page.date`, so the plugin warns and writes the full date in `YYYY-MM-DD HH:mm:ss` format instead.

The plugin never overwrites an existing key. If an existing `date` value is a time-only value, it warns so that you can replace the value manually.

## Options

::: fields
@`key` type=string

Frontmatter key to use when appending date. It defaults to `time` when `format` is `"time"`, otherwise `date`.

@`format` type=`"date" | "time" | "full"` default=`"date"`

Format of the date value when appending date:

- `"date"`: YYYY-MM-DD format
- `"time"`: HH:mm:ss format
- `"full"`: YYYY-MM-DD HH:mm:ss format

See also: [Time Format](#time-format).

:::
