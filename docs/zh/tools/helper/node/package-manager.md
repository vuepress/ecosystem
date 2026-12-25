---
icon: box
---

# 包管理器相关

检测项目使用的包管理器的辅助函数。

这些辅助函数有两种形式：

- `@vuepress/helper`：基础辅助函数，会将 Yarn 经典版报告为 `yarn`。
- `@vuepress/helper/packageManager`：检测辅助函数，会将 Yarn 经典版报告为 `yarn1`。Yarn 经典版与 Yarn Berry 共用 `yarn` 二进制文件，但提供的命令并不相同，因此需要区分二者。

## 类型

两个入口都导出了 `PackageManager`：

```ts
type PackageManager = 'bun' | 'npm' | 'pnpm' | 'yarn'
```

`@vuepress/helper/packageManager` 还导出了 `DetectedPackageManager`：

```ts
type DetectedPackageManager = PackageManager | 'yarn1'
```

## getPackageManager

检测项目使用的包管理器。

优先检查最近的 `package.json` 中的 `packageManager` 字段，然后是最近的锁文件，最后使用全局安装的包管理器。

`packageManager` 字段总是优先于锁文件。当同一个目录中存在多个锁文件时，按以下顺序优先使用仍在维护的包管理器：

```plain
pnpm > yarn (Berry) > bun > npm > yarn1
```

Yarn 经典版已停止维护，且存在已知的严重漏洞，因此只有在没有检测到仍在维护的包管理器时，才会使用 v1 格式的 `yarn.lock`。会检查 `yarn.lock` 的内容，以区分 Yarn Berry 与 Yarn 经典版。

```ts
const getPackageManager: (
  cwd?: string,
  deep?: boolean,
) => PackageManager
```

`@vuepress/helper/packageManager` 会返回 `DetectedPackageManager`。

## getPackageManagerSetting

获取最近的 `package.json` 中的 `packageManager` 字段。

结果（包括未找到）会按目录与 `deep` 值在进程内缓存。同一进程内之后创建的 package.json 或锁文件不会被重新发现。

```ts
const getPackageManagerSetting: (
  cwd?: string,
  deep?: boolean,
) => PackageManager | null
```

`@vuepress/helper/packageManager` 在这里返回 `DetectedPackageManager`，因此 Yarn 经典版的设置会以 `yarn1` 返回。

## getTypeofLockFile

获取最近的锁文件的类型。

在同一个目录中，锁文件按相同的优先级顺序检查：pnpm、yarn (Berry)、bun、npm，最后才是 yarn1。

结果（包括未找到）会按目录与 `deep` 值在进程内缓存。同一进程内之后创建的 package.json 或锁文件不会被重新发现。

```ts
const getTypeofLockFile: (
  cwd?: string,
  deep?: boolean,
) => PackageManager | null
```

`@vuepress/helper/packageManager` 在这里返回 `DetectedPackageManager`，因此 Yarn 经典版的锁文件会以 `yarn1` 返回。

## isPackageManagerInstalled

检查包管理器是否已全局安装。

```ts
const isPackageManagerInstalled: (
  packageManager: PackageManager,
) => boolean
```

## getPackageManagerBinary

仅通过 `@vuepress/helper/packageManager` 提供。

获取包管理器的可执行文件名。Yarn 经典版运行的是 `yarn` 二进制文件。

```ts
const getPackageManagerBinary: (
  packageManager: DetectedPackageManager,
) => string
```

## getSpawnCommand

仅通过 `@vuepress/helper/packageManager` 提供。

获取运行包管理器的命令、参数以及是否需要 shell。在 Windows 上，由于包管理器是 `.cmd` 垫片，整条命令会作为单个字符串传递给 shell。

```ts
const getSpawnCommand: (
  packageManager: DetectedPackageManager,
  args: string[],
  platform?: NodeJS.Platform,
) => { args: string[]; command: string; shell: boolean }
```
