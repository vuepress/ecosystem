/**
 * Language type for syntax highlight
 *
 * 语法高亮的语言信息
 */
export interface HighlightLanguage {
  /**
   * Name of the language
   *
   * The name to be used for the class name, e.g. `class="language-typescript"`
   *
   * 语言名称
   *
   * 用于类名的语言名称，例如 `class="language-typescript"`
   */
  name: string

  /**
   * Extension of the language
   *
   * The file extension, used for the `data-ext` attribute of the code block
   * wrapper, e.g. `data-ext="ts"`
   *
   * 语言的扩展名
   *
   * 文件扩展名，用于代码块容器的 `data-ext` 属性，例如 `data-ext="ts"`
   */
  ext: string

  /**
   * Aliases that point to this language
   *
   * Do not conflict with other languages
   *
   * 指向该语言的别名
   *
   * 不要与其他语言冲突
   */
  aliases: string[]
}

/**
 * Language definition for Bash
 *
 * Bash 语言定义
 */
export const languageBash: HighlightLanguage = {
  name: 'bash',
  ext: 'sh',
  aliases: ['bash', 'sh', 'shell', 'zsh'],
}

/**
 * Language definition for C#
 *
 * C# 语言定义
 */
export const languageCsharp: HighlightLanguage = {
  name: 'csharp',
  ext: 'cs',
  aliases: ['cs', 'csharp'],
}

/**
 * Language definition for Docker
 *
 * Docker 语言定义
 */
export const languageDocker: HighlightLanguage = {
  name: 'docker',
  ext: 'docker',
  aliases: ['docker', 'dockerfile'],
}

/**
 * Language definition for F#
 *
 * F# 语言定义
 */
export const languageFsharp: HighlightLanguage = {
  name: 'fsharp',
  ext: 'fs',
  aliases: ['fs', 'fsharp'],
}

/**
 * Language definition for JavaScript
 *
 * JavaScript 语言定义
 */
export const languageJavascript: HighlightLanguage = {
  name: 'javascript',
  ext: 'js',
  aliases: ['javascript', 'js'],
}

/**
 * Language definition for Kotlin
 *
 * Kotlin 语言定义
 */
export const languageKotlin: HighlightLanguage = {
  name: 'kotlin',
  ext: 'kt',
  aliases: ['kotlin', 'kt'],
}

/**
 * Language definition for Markdown
 *
 * Markdown 语言定义
 */
export const languageMarkdown: HighlightLanguage = {
  name: 'markdown',
  ext: 'md',
  aliases: ['markdown', 'md'],
}

/**
 * Language definition for Python
 *
 * Python 语言定义
 */
export const languagePython: HighlightLanguage = {
  name: 'python',
  ext: 'py',
  aliases: ['py', 'python'],
}

/**
 * Language definition for Ruby
 *
 * Ruby 语言定义
 */
export const languageRuby: HighlightLanguage = {
  name: 'ruby',
  ext: 'rb',
  aliases: ['rb', 'ruby'],
}

/**
 * Language definition for Rust
 *
 * Rust 语言定义
 */
export const languageRust: HighlightLanguage = {
  name: 'rust',
  ext: 'rs',
  aliases: ['rs', 'rust'],
}

/**
 * Language definition for Stylus
 *
 * Stylus 语言定义
 */
export const languageStylus: HighlightLanguage = {
  name: 'stylus',
  ext: 'styl',
  aliases: ['styl', 'stylus'],
}

/**
 * Language definition for TypeScript
 *
 * TypeScript 语言定义
 */
export const languageTypescript: HighlightLanguage = {
  name: 'typescript',
  ext: 'ts',
  aliases: ['ts', 'typescript'],
}

/**
 * Language definition for YAML
 *
 * YAML 语言定义
 */
export const languageYaml: HighlightLanguage = {
  name: 'yaml',
  ext: 'yml',
  aliases: ['yaml', 'yml'],
}
