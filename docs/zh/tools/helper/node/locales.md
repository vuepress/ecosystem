---
icon: languages
---

# 多语言相关 {#locales-related}

这些函数仅在 `@vuepress/helper` 中可用。

## getLocaleInfo

获取站点的本地化路径与语言对。

```ts
export const getLocaleInfo: (
  app: App,
  logger?: Logger,
) => [localePath: string, lang: string][]
```

当 `app.options.locales` 中未配置任何语言环境时，返回 `[['/', app.options.lang]]`。如果某个语言环境没有 `lang`，则回退到 `app.options.lang`，并在调试模式下记录警告。

## getLocaleData

从默认本地化信息中获取指定语言的本地化数据。

```ts
export const getLocaleData: <Locale extends LocaleDataValue>(
  info: DefaultLocaleInfo<Locale>,
  lang: string,
  logger?: Logger,
) => Locale
```

它会优先匹配精确语言，其次在 `lang` 包含地区时匹配短语言，然后依次匹配 `en-US`、任意英文条目（`en`），最后回退到第一个条目。未找到匹配时会记录警告。

## 类型 {#types}

```ts
export type LocaleDataValue = LocaleData | string

export type DefaultLocaleInfoItem<
  Locale extends LocaleDataValue = LocaleDataValue,
> = [lang: string[], data: Locale]

export type DefaultLocaleInfo<
  Locale extends LocaleDataValue = LocaleDataValue,
> = DefaultLocaleInfoItem<Locale>[]

export type LocaleDataConfig<Locale extends LocaleDataValue> = Record<
  string,
  Partial<Locale>
>
```

## getFullLocaleConfig

一个从内置的 locale 信息和用户配置中获取完整 locale 配置的辅助函数。

```ts
export interface GetLocaleConfigOption<T extends LocaleDataValue> {
  app: App
  default: DefaultLocaleInfo<T>
  config?: LocaleDataConfig<T> | undefined
  name?: string
}

export const getFullLocaleConfig: <T extends LocaleDataValue>(
  options: GetLocaleConfigOption<T>,
) => ExactLocaleConfig<T>
```

`LocaleDataConfig<T>` 的每个值都是 `Partial<T>`；当 `T` 为字符串时 `Partial<T>` 就是 `T`，因此字符串本地化数据会用完整字符串覆盖。

- `app` 参数是 VuePress Node app 实例。
- `default` 参数是默认的 locale 信息，应该是一个 locale 信息设置的数组。

  每个 locale 信息设置应该是一个包含两个元素的元组：
  - 第一个元素是 locale 信息设置所属的语言代码数组。
  - 第二个元素是 locale 数据，可以是普通对象或字符串。

  `default` 参数的示例：

  ```ts
  const defaultLocaleInfo = [
    [
      ['en'],
      { title: 'VuePress', description: 'Vue-powered Static Site Generator' },
    ],
    [
      ['zh', 'zh-CN'],
      { title: 'VuePress', description: 'Vue 驱动的静态网站生成器' },
    ],
    [['zh-TW'], { title: 'VuePress', description: 'Vue 驅動的靜態網站生成器' }],
  ]
  ```

  使用字符串 locale 数据时：

  ```ts
  const defaultLocaleInfo = [
    [['en'], 'Search: $content'],
    [['zh', 'zh-CN'], '分类: $content'],
  ]
  ```

- `config` 参数是用户 locale 配置，是可选的。

  它应该是一个以 localePath 为键的对象。当 locale 数据是普通对象时，值应该是部分 locale 信息设置；当 locale 数据是字符串时，值应该是完整的字符串。

  `config` 参数的示例：

  ```ts
  const userLocaleConfig = {
    '/zh/': { description: '由 Vue 驱动的静态网站生成器' },
    '/zh-TW/': { description: '由 Vue 驅動的靜態網站生成器' },
  }
  ```

  使用字符串 locale 数据时，配置如下：

  ```ts
  const userLocaleConfig = {
    '/zh/': '搜索: $content',
  }
  ```

- `name` 参数是插件名称，是可选的，仅用于日志记录。

函数将自动合并默认的 locale 信息和用户 locale 配置，并返回最终的 locale 配置，其中用户 locale 配置将覆盖默认的 locale 信息。

当 locale 数据是普通对象时，它会与用户 locale 配置深度合并；当它是字符串时，将按原样返回，存在用户配置时会被覆盖。

默认的 locale 信息将根据站点配置中每个 locale 的当前语言选择，当 locale 的语言代码在默认的 locale 信息中找不到时，它将回退到以下存在的第一个：

- `en-US` 的 locale 信息
- `en` 的 locale 信息
- 默认 locale 信息的第一个元素
