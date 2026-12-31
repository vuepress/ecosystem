---
icon: bell
---

# notice

<NpmBadge package="@vuepress/plugin-notice" />

你可以通过此插件添加通知弹窗。

## 使用 {#usage}

```bash
npm i -D @vuepress/plugin-notice@next
```

```ts title=".vuepress/config.ts"
import { noticePlugin } from '@vuepress/plugin-notice'

export default {
  plugins: [
    noticePlugin({
      // 选项
    }),
  ],
}
```

这是一个例子:

```ts title=".vuepress/config.ts"
import { noticePlugin } from '@vuepress/plugin-notice'
import { path } from 'vuepress/utils'

export default {
  plugins: [
    noticePlugin({
      config: [
        {
          path: '/',
          title: 'Notice Title',
          content: 'Notice Content',
          actions: [
            {
              text: 'Primary Action',
              link: 'https://theme-hope.vuepress.dev/',
              type: 'primary',
            },
            { text: 'Default Action' },
          ],
        },
        {
          path: '/zh/',
          title: 'Notice Title',
          contentType: 'markdown',
          content: '**Notice Content** [link](https://example.com)',
          actions: [
            {
              text: 'Primary Action',
              link: 'https://theme-hope.vuepress.dev/',
              type: 'primary',
            },
            { text: 'Default Action' },
          ],
        },
        {
          path: '/example/',
          title: 'Notice Title',
          contentFile: path.resolve(__dirname, 'notice.md'),
          actions: [
            {
              text: 'Primary Action',
              link: 'https://theme-hope.vuepress.dev/',
              type: 'primary',
            },
            { text: 'Default Action' },
          ],
        },
      ],
    }),
  ],
}
```

## 指南 {#guide}

### 路径匹配 {#path-matching}

你可以为站点的不同路径设置多个通知。

每个通知配置需要包含一个 `path` 或 `match` 选项，用于匹配路径。`path` 选项为字符串，匹配所有以此开头的路径，`match` 选项为正则表达式，用于测试页面路由路径。

### 显示控制 {#display-control}

默认情况下，每当用户进入网站时都会显示通知，如果用户关闭通知，该通知将在当前会话中保持关闭状态。

为了防止在用户关闭通知后下次访问时再次显示通知，你可以在通知配置中设置 `showOnce: true`。

另外，通知记忆是根据通知标题和通知内容来实现的，你可以设置 `key` 选项来使用你想要的键值，这样你就可以编辑通知而不会打扰已经确认过的用户。

如果浏览器不允许站点读取存储中的状态，通知将不会显示，以免再次显示可能已经被关闭的通知。

### 全屏模式 {#fullscreen-mode}

如果要显示全屏弹出窗口，可以在通知配置中使用 `fullscreen: true`。我们建议你将它与 `confirm: true` 一起使用。

通知将显示在屏幕中央，其他地方将被模糊遮罩覆盖。

### 关闭按钮 {#close-button}

默认情况下，通知右侧会有一个关闭按钮，用户可以点击关闭。该按钮可以通过键盘聚焦，它的无障碍标签由插件自动本地化，你可以通过 `locales` 选项覆盖。

用户也可以通过点击遮罩或按 `Esc` 来关闭全屏通知。全屏通知会作为对话框暴露给辅助技术：键盘焦点会移入其中并始终保留在其中，关闭后会回到之前的元素上。

但是，如果你希望用户确认通知，你可以设置 `confirm: true`，这样用户只能通过点击操作按钮来关闭通知。需要确认的通知会忽略 `Esc` 与遮罩，因此它应当至少提供一个操作按钮，否则用户将无法关闭它。

### 动画 {#animation}

通知显示时会弹出，关闭时会收回。在全屏模式下，通知会始终居中显示，同时遮罩会淡入淡出。

## 选项 {#options}

::: fields
@`config` type=`NoticeOptions[]` required

通知配置。每一项都需要一个 `path` 或 `match` 来决定通知出现在哪些页面，参见[路径匹配](#path-matching)。

@@`config[*].path` type=string

路径前缀匹配。

@@`config[*].match` type=`RegExp`

匹配通知路径的正则表达式。

@@`config[*].title` type=string required

通知标题，支持文本和 HTMLString。

@@`config[*].content` type=string

通知内容，支持文本、HTMLString 和 Markdown。使用 Markdown 时需将 `contentType` 设为 `markdown`。

@@`config[*].contentType` type=`'html' | 'markdown'` default=`'html'`

通知内容类型。

@@`config[*].contentFile` type=string

通知内容文件的绝对路径，文件格式支持 `.md` 或 `.html`。文件内容会作为 `content` 使用，优先级更高。

@@`config[*].key` type=string

通知键值，用于标识和存储通知的状态。

参考：[显示控制](#display-control)。

@@`config[*].showOnce` type=boolean

是否只显示一次通知，而非每次访问都显示。

参考：[显示控制](#display-control)。

@@`config[*].confirm` type=boolean

通知是否需要确认。

参考：[关闭按钮](#close-button)。

@@`config[*].fullscreen` type=boolean

通知是否应该全屏显示。

参考：[全屏模式](#fullscreen-mode)。

@@`config[*].actions` type=`NoticeActionOption[]`

通知操作。

@@@`config[*].actions[*].text` type=string required

动作文本。

@@@`config[*].actions[*].link` type=string

操作链接。路径名会被当作内部路由链接处理，完整 URL 会被当作外部链接在新窗口打开。

@@@`config[*].actions[*].type` type=`'default' | 'primary'` default=`'default'`

操作类型。

@`locales` type=`LocaleConfig<NoticePluginLocaleData>`

插件的多语言配置。

参考：[多语言配置](../supported-locales.md)。

@@`locales.<localePath>.close` type=string

关闭按钮的标签文字。

:::
