---
icon: chrome
---

# 客户端相关 {#client-related}

这些函数仅在 `@vuepress/helper/client` 中可用。

## 可组合 API {#composables-apis}

### hasGlobalComponent

检查组件是否已全局注册。

::: tip

1. 组件的局部导入不影响结果。
1. 当在 `setup` 之外调用时，你需要将 `app` 实例作为第二个参数传递。

:::

```ts
export const hasGlobalComponent: (name: string, app?: App) => boolean
```

::: details 示例

```ts
// 如果你全局注册了 `<my-component>`
hasGlobalComponent('MyComponent') // true
hasGlobalComponent('my-component') // true

hasGlobalComponent('MyComponent2') // false
```

:::

### useLocaleConfig

获取当前路由语言环境对应的语言环境配置。如果未找到，会先回退到根语言环境（`'/'`），再回退到配置中的第一项。

```ts
export const useLocaleConfig: <Locale extends LocaleData>(
  localesConfig: MaybeRef<ExactLocaleConfig<Locale>>,
) => ComputedRef<Locale>
```

`useLocale` 是 `useLocaleConfig` 的简短别名。

::: details 示例

```ts
const localesConfig = {
  '/': { title: 'Home' },
  '/zh/': { title: '首页' },
}

const locale = useLocaleConfig(localesConfig)

// under `/page`
locale.value.title // 'Home'

// under `/zh/page`
locale.value.title // '首页'
```

:::

### useAsyncInit

保护异步初始化不受已取代的运行与组件卸载影响。

```ts
export const useAsyncInit: <Value = void>(
  options: AsyncInitOptions<Value>,
) => AsyncInitInstance
```

**选项:**

- `delay`: 执行初始化前的延迟（毫秒），加载与延迟并行执行。默认为 `0`。
- `load`: 加载传给副作用的值，例如动态导入的模块。它会收到一个 `AbortSignal`，在运行被取代或组件卸载时中止。副作用不需要加载任何内容时可省略。
- `setup`: 使用加载得到的值执行副作用。它会收到包含 `signal`、`isCurrent()`、`markLoaded()` 和 `onCleanup()` 的上下文，并可以返回清理函数。清理会在运行被取代、组件卸载或副作用抛出异常时执行。
- `onError`: 处理最新一次运行的加载或副作用错误，以及任何清理失败。已取代的运行或已卸载组件的加载、副作用错误会被丢弃。

**返回值:**

- `loaded`: 最新一次运行是否已完成或被标记为已加载。最新一次运行失败时会被清除。
- `run()`: 开始一次运行，并中止、清理上一次运行。返回的 Promise 不会 reject，失败会通过 `onError` 报告。
- `dispose()`: 中止进行中的运行并清理当前结果。

::: details 示例

```ts
const { loaded, run } = useAsyncInit({
  delay: 800,
  load: () => import('some-sdk'),
  setup: async (sdk, { isCurrent, onCleanup }) => {
    const instance = sdk.create()

    onCleanup(() => instance.destroy())

    await instance.load()

    // 等待期间运行可能被取代
    if (!isCurrent()) return

    instance.mount()
  },
  onError: (error) => console.error(error),
})

onMounted(() => {
  void run()
})

watch(source, () => {
  void run()
})
```

:::

### useDarkMode

以只读响应式引用的形式获取当前暗色模式状态。在组件或其他作用域内调用时，当 `<html>` 的 `data-theme` 属性变化时会更新；在作用域外调用时不会订阅变化。

```ts
export const useDarkMode: () => Readonly<Ref<boolean>>
```

::: details 示例

```ts
import { useDarkMode } from '@vuepress/helper/client'

const isDark = useDarkMode()

console.log(isDark.value) // 暗色模式下为 true
```

:::

### useHeaders

以响应式引用的形式获取当前页面的标题列表。页面内容变化时会更新，并在卸载前清空。

```ts
export const useHeaders: (
  options?: MaybeRef<GetHeadersOptions | undefined>,
) => HeadersRef
```

::: details 示例

```ts
import { useHeaders } from '@vuepress/helper/client'

const headers = useHeaders({ levels: 'deep' })

console.log(headers.value) // HeaderItem[]
```

:::

### useKeys

监听键盘快捷键。热键可以是字符串或 `KeyOptions` 对象。当热键匹配时，会阻止默认行为并执行操作；如果用户正在聚焦文本控件则不会触发。

```ts
export const useKeys: (
  hotKeys: MaybeRef<(KeyOptions | string)[] | undefined>,
  action: () => Promise<void> | void,
) => void
```

::: details 示例

```ts
import { useKeys } from '@vuepress/helper/client'

useKeys(['/'], () => focusSearch())
useKeys([{ key: 'k', ctrl: true }], () => openSearch())
```

:::

### useRoutePaths

以计算引用的形式获取所有路由路径。

```ts
export const useRoutePaths: () => ComputedRef<string[]>
```

::: details 示例

```ts
import { useRoutePaths } from '@vuepress/helper/client'

const routePaths = useRoutePaths()

console.log(routePaths.value) // ['/', '/guide/', ...]
```

:::

## 工具 {#utils}

### encodeSVG

将 SVG 字符串编码为 `data:image/svg+xml` URL。如果 SVG 没有 `xmlns` 属性，会自动添加 SVG 命名空间。

```ts
export const encodeSVG: (svg: string) => string
```

::: details 示例

```ts
import { encodeSVG } from '@vuepress/helper/client'

const url = encodeSVG(
  '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /></svg>',
)

element.style.maskImage = `url("${url}")`
```

:::

### env

检查当前运行时环境是否满足条件。这些函数直接读取 `navigator`，不接收任何参数。

```ts
export const isMobile: () => boolean
export const isSafari: () => boolean
export const isiPhone: () => boolean
export const isiPad: () => boolean
export const isWindows: () => boolean
export const isIOS: () => boolean
export const isMacOS: () => boolean
```

**返回值:**

- `boolean`: 条件是否满足

::: details 示例

```ts
import { isIOS, isMobile, isSafari } from '@vuepress/helper/client'

// 检查环境
if (isMobile()) {
  console.log('用户正在使用移动设备')
}

if (isSafari()) {
  console.log('用户正在使用 Safari 浏览器')
}

if (isIOS()) {
  console.log('用户正在使用 iOS 设备')
}
```

:::

### getDarkMode

通过读取 `<html>` 的 `data-theme` 属性检查当前是否启用了暗色模式。

```ts
export const getDarkMode: () => boolean
```

::: details 示例

```ts
import { getDarkMode } from '@vuepress/helper/client'

if (getDarkMode()) {
  console.log('已启用暗色模式')
}
```

:::

### getHeaders

获取当前页面的标题列表。

```ts
export const getHeaders: (options?: GetHeadersOptions) => HeaderItem[]
```

**参数:**

```ts
export interface GetHeadersOptions {
  /**
   * 标题的选择器
   *
   * 它将作为 `document.querySelectorAll(selector)` 的参数， 因此你应该传入一个 `CSS 选择器` 字符串。
   *
   * @default '[vp-content] h1,[vp-content] h2,[vp-content] h3,[vp-content] h4,[vp-content] h5,[vp-content] h6'
   */
  selector?: string
  /**
   * 忽略标题内的特定元素。
   *
   * `CSS 选择器` 数组
   *
   * @default [ ]
   */
  ignore?: string[]
  /**
   * 标题的层级
   *
   * - `false`: 无标题。
   * - `number`: 仅显示该层级的标题。
   * - `[number, number]`: 标题层级元组，第一个数字应小于第二个数字，例如 `[2, 4]` 表示显示从 `<h2>` 到 `<h4>`
   *   的所有标题。
   * - `deep`: 等同于 `[2, 6]`，表示显示从 `<h2>` 到 `<h6>` 的所有标题。
   *
   * @default 2
   */
  levels?: HeaderLevels
}
```

**返回结果:**

```ts
interface PageHeader {
  /**
   * 标题的层级
   *
   * `1` 至 `6` 表示 `<h1>` 至 `<h6>`
   */
  level: number
  /** 标题的内容 */
  title: string
  /**
   * 标题的标识符
   *
   * 通常是标题锚点的 `id` 属性
   */
  slug: string
  /**
   * 标题的链接
   *
   * 通常使用 `#${slug}` 作为锚点哈希
   */
  link: string
  /** 标题的子标题 */
  children: MarkdownItHeader[]
}

export type HeaderLevels = number | 'deep' | false | [number, number]

export type HeaderItem = Omit<PageHeader, 'children'> & {
  element: HTMLHeadingElement
  children: HeaderItem[]
}
```

::: details Examples

```ts
onMounted(() => {
  const headers = getHeaders({
    selector: '[vp-content] :where(h1,h2,h3,h4,h5,h6)',
    levels: [2, 3], // 只有 h2 和 h3
    ignore: ['.badge'], // 忽略标题内的 <Badge />
  })
  console.log(headers)
})
```

:::

### getHeadersFromDom

从 DOM 中获取扁平的标题项列表。

```ts
export const getHeadersFromDom: (
  selector?: string,
  ignore?: string[],
) => HeaderItem[]
```

`selector` 默认为 `[vp-content] h1,[vp-content] h2,[vp-content] h3,[vp-content] h4,[vp-content] h5,[vp-content] h6`，`ignore` 默认为 `[]`。只会包含带有 `id` 且有子节点的元素。`ignore` 中的选择器会先在克隆的标题元素中移除，再提取标题文本。

### resolveHeaders

根据标题层级将扁平的标题列表解析为树形结构。

```ts
export const resolveHeaders: (
  headers: HeaderItem[],
  levels?: HeaderLevels,
) => HeaderItem[]
```

`levels` 默认为 `2`。数字表示只保留该层级的标题，元组表示保留从第一个到第二个层级的标题，`'deep'` 等同于 `[2, 6]`，`false` 返回空数组。

### isFocusingTextControl

检查事件目标是否位于当前聚焦的文本控件内，包括 `input`、`textarea`、`select` 和可编辑元素。

```ts
export const isFocusingTextControl: (target: EventTarget) => boolean
```

::: details 示例

```ts
import { isFocusingTextControl } from '@vuepress/helper/client'

document.addEventListener('keydown', (event) => {
  if (event.target && isFocusingTextControl(event.target)) return

  // 处理热键
})
```

:::

### isKeyMatched

检查键盘事件是否匹配指定的热键：

```ts
export const isKeyMatched: (
  event: KeyboardEvent,
  hotKeys: (KeyOptions | string)[],
) => boolean
```

**参数:**

- `event`: 要检查的键盘事件
- `hotKeys`: 热键定义的数组，可以是字符串（仅键名）或 `KeyOptions` 对象

  字符串热键仅在不按下 `ctrl`、`meta` 或 `alt` 修饰键时匹配。`shift` 会被忽略，以便 `?` 等需要 Shift 输入的字符仍可匹配。

**KeyOptions 接口:**

```ts
interface KeyOptions {
  key: string
  ctrl?: boolean
  shift?: boolean
  alt?: boolean
  meta?: boolean
}
```

**返回值:**

- `boolean`: 是否有任何热键匹配此事件

::: details 示例

```ts
import { isKeyMatched } from '@vuepress/helper/client'

document.addEventListener('keydown', (event) => {
  // 检查是否按下 Escape 键
  if (isKeyMatched(event, ['Escape'])) {
    console.log('按下了 Escape 键')
  }

  // 检查是否按下 Ctrl+S
  if (isKeyMatched(event, [{ key: 's', ctrl: true }])) {
    console.log('按下了 Ctrl+S')
    event.preventDefault()
  }

  // 检查多个可能的热键
  if (isKeyMatched(event, ['Enter', { key: ' ', shift: true }])) {
    console.log('按下了 Enter 或 Shift+Space')
  }
})
```

:::

### isSlotContentEmpty

检查插槽内容是否为空：

```ts
export const isSlotContentEmpty: (normalizedSlotContent: SlotContent) => boolean
```

**参数:**

- `normalizedSlotContent`: 规范化的插槽内容，应该是插槽函数的结果

**返回值:**

- `boolean`: 如果插槽内容为空则返回 `true`，否则返回 `false`

::: details 示例

```ts
import { isSlotContentEmpty } from '@vuepress/helper/client'
import { useSlots } from 'vue'

const slots = useSlots()

// 检查默认插槽是否为空
const isDefaultSlotEmpty = isSlotContentEmpty(slots.default?.())

// 基于插槽内容有条件地渲染
const renderContent = () => {
  if (!isSlotContentEmpty(slots.header?.())) {
    // 渲染头部内容
  }

  // 组件的其余部分
}
```

:::

### toStructuredCloneable

创建可进行结构化克隆的值副本。

```ts
export const toStructuredCloneable: <T>(value: T) => T
```

返回值可传给 `structuredClone()`、`postMessage()` 或其他结构化克隆 API。该函数会递归解开 Vue 响应式与只读代理，并复制数组、`Map`、`Set` 和对象，同时保留共享与循环引用。函数和 symbol 会被省略：数组对应元素变为 `undefined`，`Map`/`Set` 中对应的项及对象上的属性会被移除。

`Date`、`RegExp`、`ArrayBuffer`、`SharedArrayBuffer`、`ArrayBuffer` 视图和 `Blob`/`File` 会原样传递，由结构化克隆算法处理。其他对象（包括类实例和 `Error`）会按其可枚举的自有字符串属性复制为普通对象。

**参数:**

- `value`: 要转换的值

**返回值:**

- `T`: `value` 的可结构化克隆副本

::: details 示例

```ts
import { toStructuredCloneable } from '@vuepress/helper/client'
import { readonly } from 'vue'

const options = readonly({
  weights: { fuzzy: 0.2 },
  callback: () => {},
})

worker.postMessage(toStructuredCloneable(options))
// { weights: { fuzzy: 0.2 } }
```

:::

### wait

等待指定的时间：

```ts
export const wait: (ms: number) => Promise<void>
```

**参数:**

- `ms`: 等待时间（毫秒）

**返回值:**

- `Promise<void>`: 在指定时间后解析的 Promise

::: details 示例

```ts
import { wait } from '@vuepress/helper/client'

const handleOperation = async () => {
  // 执行某些操作
  console.log('操作开始')

  // 等待 1 秒
  await wait(1000)

  // 等待后继续
  console.log('操作在 1 秒后继续')
}

// 在动画序列中使用
const animateSequence = async () => {
  element1.classList.add('animate')
  await wait(500)

  element2.classList.add('animate')
  await wait(300)

  element3.classList.add('animate')
}
```

:::

## 组件{#component}

### FadeInExpandTransition

为块级元素的展开提供淡入淡出过渡效果，支持 `height` 或 `width` 属性。

**Props:**

```ts
interface FadeInExpandTransitionProps {
  /** 是否分组过渡 */
  group?: boolean
  /** 过渡模式 */
  mode?: 'default' | 'in-out' | 'out-in'

  /**
   * 是否切换为 `width` 的过渡
   *
   * @default false
   */
  width?: boolean

  appear?: boolean
  onLeave?: () => void
  onAfterEnter?: () => void
  onAfterLeave?: () => void
}
```

**导入样式：**

过渡动画需要按需引入以下 CSS 文件：

- `@vuepress/helper/transition/fade-in-height-expand.css` - `height` 过渡动画
- `@vuepress/helper/transition/fade-in-width-expand.css` - `width` 过渡动画

::: tip 只需要引入其中一个 CSS 文件

:::

**使用：**

```vue
<script setup lang="ts">
import { FadeInExpandTransition } from '@vuepress/helper/client'
import { ref } from 'vue'

import '@vuepress/helper/transition/fade-in-height-expand.css'
// import '@vuepress/helper/transition/fade-in-width-expand.css'

const expand = ref(false)
</script>

<template>
  <button type="button" @click="expand = !expand">
    {{ expand ? 'Collapse' : 'Expand' }}
  </button>

  <FadeInExpandTransition>
    <div v-show="expand">
      <p>Content</p>
    </div>
  </FadeInExpandTransition>
</template>
```

### LoadingIcon

可自定义大小和线条宽度的加载图标组件。

```ts
export interface LoadingIconProps {
  /** 图标大小（像素），默认为 `48`。 */
  size?: number
  /** 图标的线条宽度，默认为 `4`。 */
  stroke?: number
  /** 是否使用居中容器包裹图标，默认为 `true`。 */
  wrapper?: boolean
  /** 包裹容器的高度，默认为 `2 * size`。 */
  height?: number | string
}
```

::: details 示例

```vue
<script setup lang="ts">
import { LoadingIcon } from '@vuepress/helper/client'
</script>

<template>
  <LoadingIcon :size="64" :stroke="6" />
  <LoadingIcon :wrapper="false" />
</template>
```

:::

### Message

显示提示消息。导入 `@vuepress/helper/message.css` 以应用默认样式。

```ts
export class Message {
  constructor()
  static get containerElement(): HTMLElement
  getElement(messageId: number): HTMLDivElement
  pop(html: string, duration?: number, clickToClose?: boolean): number
  close(messageId?: number): void
  destroy(): void
}
```

- `pop`：添加一条包含给定 HTML 内容的消息，并返回消息 ID。`duration` 为显示持续时间（毫秒），默认为 `2000`；非正数表示不自动关闭。`clickToClose` 默认为 `true`。
- `close`：按 ID 关闭消息；未传入 ID 时关闭所有消息。
- `destroy`：清除定时器，移除共享的消息容器，并重置该实例。

::: details 示例

```ts
import { Message } from '@vuepress/helper/client'

import '@vuepress/helper/message.css'

const message = new Message()

const messageId = message.pop('已复制内容')
message.close(messageId)
```

:::

### RenderDefault

渲染默认插槽内容的函数式组件。

```ts
export const RenderDefault: FunctionalComponent
```

::: details 示例

```vue
<script setup lang="ts">
import { RenderDefault } from '@vuepress/helper/client'
</script>

<template>
  <RenderDefault>
    <p>内容</p>
  </RenderDefault>
</template>
```

:::
