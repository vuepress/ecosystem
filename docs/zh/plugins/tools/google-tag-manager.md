---
icon: logos:google-marketing-platform
---

# google-tag-manager

<NpmBadge package="@vuepress/plugin-google-tag-manager" />

将 [Google 跟踪代码管理器](https://tagmanager.google.com/) 集成到 VuePress 中。

该插件会引入 [Google 跟踪代码管理器](https://developers.google.com/tag-platform/tag-manager?hl=zh-cn)。

## 使用方法 {#usage}

```bash
npm i -D @vuepress/plugin-google-tag-manager@next
```

```ts title=".vuepress/config.ts"
import { googleTagManagerPlugin } from '@vuepress/plugin-google-tag-manager'

export default {
  plugins: [
    googleTagManagerPlugin({
      // 配置项
      id: 'GTM-XXXXXXXXXX',
    }),
  ],
}
```

::: tip 禁用 Javascript 的情况下工作

如果你希望 Google 跟踪代码管理器在禁用 javascript 时正常工作，你应该通过 `templateBuild` 将以下内容添加到构建模板的正文部分：

```html
<!-- Google Tag Manager (noscript) -->
<noscript>
  <iframe
    src="https://www.googletagmanager.com/ns.html?id=GTM-ABCDEFGH"
    height="0"
    width="0"
    style="display:none;visibility:hidden"
  ></iframe>
</noscript>
<!-- End Google Tag Manager (noscript) -->
```

:::

## 选项 {#options}

::: fields
@`id` type=string required

Google 跟踪代码管理器的容器 ID，必须匹配 `GTM-[A-Z0-9]+`。

如果 ID 不合法，插件会输出警告，并且不注入脚本。

你可以在 [这里](https://tagmanager.google.com/#/home) 添加容器并找到容器 ID。

:::
