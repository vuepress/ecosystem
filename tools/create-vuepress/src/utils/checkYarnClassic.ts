import { spawnSync } from 'node:child_process'

/**
 * Whether the `yarn` command is Yarn Classic (1.x)
 *
 * Yarn Berry (2+) renames some options and reads the registry from
 * `npmRegistryServer` instead of `registry`.
 *
 * 检查 `yarn` 命令是否为 Yarn Classic（1.x）
 *
 * Yarn Berry（2+）重命名了部分选项，并改用 `npmRegistryServer` 而非 `registry` 读取源地址。
 *
 * @param cwd - Directory to run the command in / 运行命令的目录
 * @returns Whether Yarn Classic is used / 是否使用 Yarn Classic
 */
export const checkYarnClassic = (cwd?: string): boolean => {
  try {
    const { status, stdout } = spawnSync('yarn --version', [], {
      cwd,
      encoding: 'utf-8',
      shell: true,
    })

    return status === 0 && (stdout ?? '').trim().startsWith('1.')
  } catch {
    return false
  }
}
