---
icon: calendar
---

# append-date

<NpmBadge package="@vuepress/plugin-append-date" />

该插件会基于 [@vuepress/plugin-git](../development/git.md) 为 frontmatter 追加写作日期。

## 使用方法 {#usage}

```bash
npm i -D @vuepress/plugin-append-date@next
```

```ts title=".vuepress/config.ts"
import { appendDatePlugin } from '@vuepress/plugin-append-date'

export default {
  plugins: [appendDatePlugin()],
}
```

## 指南 {#guide}

### 时间格式 {#time-format}

默认情况下，插件以 `YYYY-MM-DD` 格式将日期写入 `date` 键。

当 `format` 为 `"time"` 时，键名默认改为 `time`，值为 `HH:mm:ss` 格式的时间字符串。这样 `date` 键可以继续保存有效的页面日期。

如果 `format` 为 `"time"` 且显式设置 `key: "date"`，仅含时间的值会破坏 `page.date`，因此插件会警告并改为写入 `YYYY-MM-DD HH:mm:ss` 格式的完整日期。

插件不会覆盖已存在的键。如果已有的 `date` 值是仅含时间的值，插件会发出警告，提醒你手动替换该值。

## 选项 {#options}

::: fields
@`key` type=string

追加时间时使用的 frontmatter 键名。当 `format` 为 `"time"` 时默认为 `time`，否则为 `date`。

@`format` type=`"date" | "time" | "full"` default=`"date"`

追加时间时使用的日期格式：

- `"date"`：YYYY-MM-DD 格式
- `"time"`：HH:mm:ss 格式
- `"full"`：YYYY-MM-DD HH:mm:ss 格式

参考：[时间格式](#time-format)。

:::
