import { isPackageManagerInstalled } from '@vuepress/helper/packageManager'

/**
 * Whether the `yarn` command is Yarn Classic (1.x)
 *
 * Yarn Berry (2+) renames some options and reads the registry from
 * `npmRegistryServer` instead of `registry`. The version is detected by
 * `@vuepress/helper`, which reports `yarn1` from the installed `yarn` binary.
 *
 * 检查 `yarn` 命令是否为 Yarn Classic（1.x）
 *
 * Yarn Berry（2+）重命名了部分选项，并改用 `npmRegistryServer` 而非 `registry` 读取源地址。 版本由
 * `@vuepress/helper` 根据已安装的 `yarn` 二进制文件检测，并以 `yarn1` 表示 Yarn Classic。
 *
 * @param _cwd - Directory kept for API compatibility, the version does not
 *   depend on it / 为保持 API 兼容保留的目录参数，版本检测不依赖该目录
 * @returns Whether Yarn Classic is used / 是否使用 Yarn Classic
 */
export const checkYarnClassic = (_cwd?: string): boolean =>
  isPackageManagerInstalled('yarn1')
