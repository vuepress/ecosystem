---
icon: wrench
---

# Node.js 工具 {#node-js-utilities}

在 Node.js 一侧可通过 `@vuepress/helper` 使用的工具函数。

## Logger

带有插件或主题名称前缀并支持加载旋转器的日志工具类。

```ts
export class Logger {
  constructor(name?: string)
  load(msg: string): {
    succeed: (text?: string) => Ora
    fail: (text?: string) => Ora
  }
  info(text?: string, ...args: unknown[]): void
  succeed(text?: string, ...args: unknown[]): void
  warn(text?: string, ...args: unknown[]): void
  error(text?: string, ...args: unknown[]): void
}
```

`load` 会创建一个交互式旋转器，可通过 `succeed` 或 `fail` 结束。其他方法按对应级别记录日志，额外的 `args` 会转发给控制台。这里的 `Ora` 是 `vuepress/utils` 中 `ora` 返回的旋转器类型。

::: details 示例

```ts
import { Logger } from '@vuepress/helper'

const logger = new Logger('plugin-example')

logger.info('Starting...')

const spinner = logger.load('Loading data...')

try {
  await loadData()
  spinner.succeed('Data loaded')
} catch (error) {
  spinner.fail('Failed to load data')
  logger.error('Unexpected error', error)
}
```

:::

## createLimiter

创建一个同时最多运行 `concurrency` 个任务的限制器，多余任务会在队列中等待空闲槽位。并发数会向下取整，并且最小被限制为 `1`。

任务内部不得再通过同一限制器排队任务，否则在并发数为 `1` 时可能死锁。

```ts
export const createLimiter: (
  concurrency: number,
) => <T>(task: () => Promise<T>) => Promise<T>
```

::: details 示例

```ts
import { createLimiter } from '@vuepress/helper'

const limit = createLimiter(2)

await Promise.all(files.map((file) => limit(() => processFile(file))))
```

:::

## getModulePath

使用 `import.meta.resolve` 将模块标识解析为标准化后的 POSIX 风格文件路径。无法解析该模块时会抛出错误。

```ts
export const getModulePath: (module: string, meta: ImportMeta) => string
```

::: details 示例

```ts
import { getModulePath } from '@vuepress/helper'

const modulePath = getModulePath('some-package', import.meta)
```

:::

## isModuleAvailable

检查能否从当前模块解析指定模块。当模块名为空或解析失败时返回 `false`。

```ts
export const isModuleAvailable: (module: string, meta: ImportMeta) => boolean
```

::: details 示例

```ts
import { isModuleAvailable } from '@vuepress/helper'

if (isModuleAvailable('some-package', import.meta)) {
  // 可以解析该包
}
```

:::

## isPathInside

检查路径是否为目录本身或位于目录内。在 Windows 上处理不同盘符或 UNC 共享路径时也是安全的。

```ts
export const isPathInside: (
  child: string,
  parent: string,
  pathImpl?: Pick<typeof path.win32, 'isAbsolute' | 'relative' | 'sep'>,
) => boolean
```

`pathImpl` 默认为当前平台的 `path` 实现。

::: details 示例

```ts
import { isPathInside } from '@vuepress/helper'

isPathInside('/site/dist/index.html', '/site/dist') // true
isPathInside('/site/dist', '/site/dist') // true
isPathInside('/site/other/index.html', '/site/dist') // false
```

:::

## Cheerio

用于解析和序列化 HTML 的共享空 Cheerio 实例及默认 Cheerio 选项。

```ts
export const cheerioOptions: CheerioOptions
export const cheerio: CheerioAPI
```

默认选项为：

```ts
{
  xml: {
    xmlMode: false,
    recognizeSelfClosing: true,
    decodeEntities: false,
  },
}
```

::: details 示例

```ts
import { cheerio, cheerioOptions } from '@vuepress/helper'

const $ = cheerio.load('<p>Hello VuePress</p>', cheerioOptions)
```

:::
