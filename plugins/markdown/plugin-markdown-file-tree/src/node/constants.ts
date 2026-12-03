import { ensureEndingSlash } from '@vuepress/helper'
import { path } from 'vuepress/utils'

const __dirname = import.meta.dirname

export const PLUGIN_NAME = '@vuepress/plugin-markdown-file-tree'

export const CLIENT_FOLDER = ensureEndingSlash(
  path.resolve(__dirname, '../client'),
)

/**
 * Files ignored by default when embedding a directory as a code tree
 *
 * The patterns are relative to the root directory of the code tree. Besides the
 * build outputs and the system files, sensitive files such as environment
 * files, certificates, private keys and credentials are ignored, so that they
 * are not published by `@[code-tree](dir_path)` by accident.
 *
 * 嵌入目录为代码树时默认忽略的文件
 *
 * 模式相对于代码树的根目录。除了构建产物和系统文件之外，环境文件、证书、私钥和凭据等敏感文件也会被忽略，避免它们被
 * `@[code-tree](dir_path)` 意外公开。
 */
export const defaultCodeTreeIgnoreFiles: string[] = [
  '**/node_modules/**',
  '**/.git/**',
  '**/.cache/**',
  '**/.temp/**',
  '**/.DS_Store',
  '**/.gitkeep',
  /* environment */
  '**/.env',
  '**/.env.*',
  /* site config */
  '**/.vuepress/config.*',
  /* certificate and private key */
  '**/*.{pem,key,p12,pfx,crt,cer,der}',
  '**/id_rsa*',
  '**/id_ed25519*',
  '**/id_ecdsa*',
  '**/id_dsa*',
  /* credential */
  '**/.npmrc',
  '**/.yarnrc*',
  '**/.pypirc',
  '**/.netrc',
  '**/.ssh/**',
  '**/.aws/**',
]
