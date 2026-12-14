---
icon: fa-regular:copyright
---

# copyright

<NpmBadge package="@vuepress/plugin-copyright" />

此插件可以在访问者从你的站点复制内容时，自动追加版权信息，也可以禁止站点的复制或者选择。

## 使用 {#usage}

```bash
npm i -D @vuepress/plugin-copyright@next
```

```ts title=".vuepress/config.ts"
import { copyrightPlugin } from '@vuepress/plugin-copyright'

export default {
  plugins: [
    copyrightPlugin({
      // options
    }),
  ],
}
```

## 指南 {#guide}

### 启用版权信息 {#enabling-copyright}

此插件**默认全局禁用**。你可以:

- 在特定页面的 frontmatter 中设置 `copyright: true` 手动开启。
- 在插件选项中设置 `global: true` 让其全局生效，并在页面的 frontmatter 中设置 `copyright: false` 禁用它。

处于不打扰用户的考虑，默认配置下仅当复制长度超过 100 时才会追加版权信息。如果你希望改变这个触发值，你可以插件选项中设置 `triggerLength`，或在页面 frontmatter 单独设置 `copyright.triggerLength`。

你可以通过插件的 `author` 和 `license` 选项设置全局作者和协议信息。

如果文档的不同部分拥有不同的作者和协议，你可以通过 `authorGetter` 和 `licenseGetter` 传入一个使用当前页面对象作为参数的函数 `(page: Page) => string | null` 并通过它返回相应信息，或返回 `null` 或空字符串以在该页面省略作者/协议信息。

插件会默认通过模板从作者、协议和页面链接生成版权信息，并在复制时追加。如果你认为这不够灵活，你可以设置 `copyrightGetter` 返回一个完全由你自定义的版权信息，或返回 null 以使用默认模板。

版权信息会以纯文本形式复制：写入 HTML 剪贴板的内容会进行转义，其中的 HTML 会作为普通字符保留。

### 禁用复制和选择 {#disabling-copy-and-selection}

如果你希望禁止用户复制较长内容，你可以在插件选项中设置 `maxLength` 控制这个临界值，或在页面 frontmatter 中设置 `copyright.maxLength`。

- 如果你不希望用户复制你的整个站点或特定页面文字，你可以在插件选项中设置 `disableCopy` 或在页面 frontmatter 中设置 `copyright.disableCopy` 来禁用复制。后者具有更高优先级。
- 如果你不希望用户选择你的整个站点或特定页面文字，你可以在插件选项中设置 `disableSelection` 或在页面 frontmatter 中设置 `copyright.disableSelection` 来禁用文字选择。后者具有更高优先级。

## 选项 {#options}

:::: fields
@`author` type=string

默认作者信息。

@`license` type=string

默认协议信息。

@`authorGetter` type=`(page: Page) => string | null`

作者信息获取器。它以当前页面对象作为参数，返回作者信息。返回 `null` 或空字符串时，该页面不会使用全局设置的 `author`。

@`licenseGetter` type=`(page: Page) => string | null`

协议信息获取器。它以当前页面对象作为参数，返回协议信息。返回 `null` 或空字符串时，该页面不会使用全局设置的 `license`。

@`copyrightGetter` type=`(page: Page) => string | null`

版权信息获取器。它以当前页面对象作为参数，返回完全由你自定义的版权信息，或返回 `null` 以使用默认模板。

@`canonical` type=string

首选域名与部署目录，它将作为追加的版权信息中的参考链接。

::: tip 例子

如果你在 `https://myblog.com` 和 `https://blog.com/username/` 下部署相同的内容，你可能希望选择一个站点作为首选链接。

- 如果你倾向于使用第一个，你应该将 `canonical` 设置为 `https://myblog.com`
- 如果你倾向于使用第二个，你应该将 `canonical` 设置为 `https://blog.com/username/`

这样，在另一个站点触发的版权信息也会指向你的首选站点。

:::

@`global` type=boolean

是否全局启用插件。

参考：[启用版权信息](#enabling-copyright)。

@`disableCopy` type=boolean

是否禁用复制。

参考：[禁用复制和选择](#disabling-copy-and-selection)。

@`disableSelection` type=boolean

是否禁用选择。

参考：[禁用复制和选择](#disabling-copy-and-selection)。

@`triggerLength` type=number default=`100`

触发附加版权的最小内容长度。

@`maxLength` type=number default=`0`

允许复制的最大内容长度，`0` 意味着无限制。

@`locales` type=`CopyrightPluginLocaleConfig`

插件的多语言配置。

参考：[多语言配置](../supported-locales.md)。

@@`locales.<localePath>.author` type=string

作者文字，其中的 `:author` 将会被作者替换。

@@`locales.<localePath>.license` type=string

协议文字，其中的 `:license` 会被当前协议替换。

@@`locales.<localePath>.link` type=string

链接文字，其中的 `:link` 会替换为当前页面链接。

::::

## Frontmatter

::: fields
@`copyright` type=`boolean | object`

是否为当前页面启用插件，或传入一个对象进行配置。

设置为 `true` 可在当前页面启用插件；当插件全局启用时，设置为 `false` 可在当前页面禁用它。它是与插件名一致的主键：

```yaml
---
copyright:
  triggerLength: 200
---
```

@@`copyright.triggerLength` type=number default=`100`

触发附加版权的最小内容长度。它会覆盖全局的 [triggerLength](#triggerlength) 选项。

@@`copyright.maxLength` type=number default=`0`

允许复制的最大内容长度，`0` 意味着无限制。它会覆盖全局的 [maxLength](#maxlength) 选项。

@@`copyright.disableCopy` type=boolean default=`false`

是否禁用复制。它会覆盖全局的 [disableCopy](#disablecopy) 选项。

@@`copyright.disableSelection` type=boolean default=`false`

是否禁用选择。它会覆盖全局的 [disableSelection](#disableselection) 选项。

@`copy` type=`boolean | object` deprecated

已废弃，请使用 `copyright`。它仅为向后兼容保留，两者同时设置时 `copyright` 优先。

@@`copy.triggerLength` type=number default=`100`

已废弃，请使用 `copyright.triggerLength`。

@@`copy.maxLength` type=number default=`0`

已废弃，请使用 `copyright.maxLength`。

@@`copy.disableCopy` type=boolean default=`false`

已废弃，请使用 `copyright.disableCopy`。

@@`copy.disableSelection` type=boolean default=`false`

已废弃，请使用 `copyright.disableSelection`。

:::
