---
url: /ecosystem/tools/helper/node/utils.md
---
# Node.js Utilities

Utility helpers available from `@vuepress/helper` on the Node.js side.

## Logger

A logger that prefixes messages with the plugin or theme name and provides a loading spinner.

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

`load` creates an interactive spinner that can be finished with `succeed` or `fail`. The other methods log messages at the corresponding level, and additional `args` are forwarded to the console. Here `Ora` is the spinner type returned by `ora` from `vuepress/utils`.

::: details Example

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

Create a limiter that runs at most `concurrency` tasks at the same time. Additional tasks wait in a queue until a slot is free. The concurrency is rounded down to an integer and clamped to at least `1`.

Tasks must not queue another task through the same limiter, otherwise it may deadlock when the concurrency is `1`.

```ts
export const createLimiter: (
  concurrency: number,
) => <T>(task: () => Promise<T>) => Promise<T>
```

::: details Example

```ts
import { createLimiter } from '@vuepress/helper'

const limit = createLimiter(2)

await Promise.all(files.map((file) => limit(() => processFile(file))))
```

:::

## getModulePath

Resolve a module specifier to a normalized POSIX-style file path using `import.meta.resolve`. It throws if the module cannot be resolved.

```ts
export const getModulePath: (module: string, meta: ImportMeta) => string
```

::: details Example

```ts
import { getModulePath } from '@vuepress/helper'

const modulePath = getModulePath('some-package', import.meta)
```

:::

## isModuleAvailable

Check whether a module can be resolved from the current module. It returns `false` for an empty module name or when resolution fails.

```ts
export const isModuleAvailable: (module: string, meta: ImportMeta) => boolean
```

::: details Example

```ts
import { isModuleAvailable } from '@vuepress/helper'

if (isModuleAvailable('some-package', import.meta)) {
  // the package can be resolved
}
```

:::

## isPathInside

Check whether a path is the directory itself or is inside the directory. It is safe on Windows when the paths use different drives or UNC shares.

```ts
export const isPathInside: (
  child: string,
  parent: string,
  pathImpl?: Pick<typeof path.win32, 'isAbsolute' | 'relative' | 'sep'>,
) => boolean
```

`pathImpl` defaults to the platform `path` implementation.

::: details Example

```ts
import { isPathInside } from '@vuepress/helper'

isPathInside('/site/dist/index.html', '/site/dist') // true
isPathInside('/site/dist', '/site/dist') // true
isPathInside('/site/other/index.html', '/site/dist') // false
```

:::

## Cheerio

A shared empty Cheerio instance and the default Cheerio options used to parse and serialize HTML.

```ts
export const cheerioOptions: CheerioOptions
export const cheerio: CheerioAPI
```

The default options are:

```ts
{
  xml: {
    xmlMode: false,
    recognizeSelfClosing: true,
    decodeEntities: false,
  },
}
```

::: details Example

```ts
import { cheerio, cheerioOptions } from '@vuepress/helper'

const $ = cheerio.load('<p>Hello VuePress</p>', cheerioOptions)
```

:::
