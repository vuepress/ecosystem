import { getModulePath } from '@vuepress/helper'
import type { App } from 'vuepress'

import type {
  MarkdownKatexPluginOptions,
  MarkdownMathPluginOptions,
} from '../options.js'
import { PLUGIN_NAME } from '../utils.js'

export const prepareClientConfigFile = async (
  app: App,
  mathRenderer: 'katex' | 'mathjax',
  options: MarkdownMathPluginOptions,
): Promise<string> => {
  let content = ''

  content +=
    mathRenderer === 'katex'
      ? // Note: katex.scss would not be compiled by tsdown here
        `\
import "${getModulePath('katex/dist/katex.min.css', import.meta)}";
import "${getModulePath(`${PLUGIN_NAME}/katex.css`, import.meta)}";
${
  (options as MarkdownKatexPluginOptions).copy
    ? `\
import { useKatexCopy } from "${getModulePath(`${PLUGIN_NAME}/client`, import.meta)}";

export default {
  setup: () => {
    useKatexCopy();
  }
};
`
    : ''
}`
      : `\
import './mathjax.css';
`

  return app.writeTemp(`markdown-math/config.js`, content)
}
