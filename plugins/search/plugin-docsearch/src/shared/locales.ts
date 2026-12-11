import type { DocSearchProps } from '@docsearch/js'
import type { DeepRequired } from '@vuepress/helper/shared'

/**
 * Locale data of DocSearch
 *
 * DocSearch 的语言环境数据
 */
export type DocSearchLocaleData = DeepRequired<
  Pick<DocSearchProps, 'placeholder' | 'translations'>
>
