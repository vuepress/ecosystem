---
icon: box
---

# Package Manager Related

Utilities to detect the package manager of a project.

The utilities come in two flavors:

- `@vuepress/helper`: the base utilities, which report Yarn Classic as `yarn`.
- `@vuepress/helper/packageManager`: the detection utilities, which report Yarn Classic as `yarn1`. Yarn Classic shares the `yarn` binary with Yarn Berry but provides different commands, so it has to be told apart.

## Types

Both entry points export `PackageManager`:

```ts
type PackageManager = 'bun' | 'npm' | 'pnpm' | 'yarn'
```

`@vuepress/helper/packageManager` additionally exports `DetectedPackageManager`:

```ts
type DetectedPackageManager = PackageManager | 'yarn1'
```

## getPackageManager

Detect the package manager used by a project.

The `packageManager` field of the closest `package.json` is checked first, then the closest lock file, and the globally installed package managers are used as the last resort.

```ts
const getPackageManager: (
  cwd?: string,
  deep?: boolean,
) => PackageManager
```

`@vuepress/helper/packageManager` returns `DetectedPackageManager` instead.

## getPackageManagerSetting

Get the `packageManager` field in the closest `package.json`.

```ts
const getPackageManagerSetting: (
  cwd?: string,
  deep?: boolean,
) => PackageManager | null
```

`@vuepress/helper/packageManager` returns `DetectedPackageManager` here, so a Yarn Classic setting is reported as `yarn1`.

## getTypeofLockFile

Get the type of the closest lock file.

```ts
const getTypeofLockFile: (
  cwd?: string,
  deep?: boolean,
) => PackageManager | null
```

`@vuepress/helper/packageManager` returns `DetectedPackageManager` here, so a Yarn Classic lock file is reported as `yarn1`.

## isPackageManagerInstalled

Check whether a package manager is installed globally.

```ts
const isPackageManagerInstalled: (
  packageManager: PackageManager,
) => boolean
```

## getPackageManagerBinary

Only available via `@vuepress/helper/packageManager`.

Get the executable name of a package manager. Yarn Classic runs the `yarn` binary.

```ts
const getPackageManagerBinary: (
  packageManager: DetectedPackageManager,
) => string
```

## getSpawnCommand

Only available via `@vuepress/helper/packageManager`.

Get the command, its arguments and whether a shell is needed to spawn a package manager. On Windows the whole command is passed to a shell as a single string, because the package managers are `.cmd` shims there.

```ts
const getSpawnCommand: (
  packageManager: DetectedPackageManager,
  args: string[],
  platform?: NodeJS.Platform,
) => { args: string[]; command: string; shell: boolean }
```
