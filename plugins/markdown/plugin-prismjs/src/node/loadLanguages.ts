import Prism from 'prismjs'
import rawLoadLanguages from 'prismjs/components/index.js'

// prevent warning messages
rawLoadLanguages.silent = true

/**
 * Load prism languages
 *
 * 加载 prism 语言
 *
 * @example
 *   loadLanguages(['javascript', 'typescript', 'python'])
 *
 * @param languages - Languages to load / 要加载的语言
 */
export const loadLanguages = (languages: string[]): void => {
  const langsToLoad = languages.filter(
    (item) => !Object.hasOwn(Prism.languages, item),
  )

  if (langsToLoad.length) rawLoadLanguages(langsToLoad)
}
