import { useStorage } from '@vueuse/core'

import { createTabsComponent } from './createTabs.js'

import '../styles/code-tabs.scss'

const CODE_TAB_STORE_NAME = 'VUEPRESS_CODE_TAB_STORE'

// Event dispatched after a code tab is switched, which lets other plugins react
// to the new panel, e.g. `@vuepress/shiki-twoslash` recomputes its poppers
const CODE_TAB_ACTIVATE_EVENT = 'vuepress:codeTabActivate'

const codeTabStore = useStorage<Record<string, string>>(CODE_TAB_STORE_NAME, {})

/**
 * Code tabs component
 *
 * 代码选项卡组件
 */
export const VPCodeTabs = createTabsComponent({
  name: 'VPCodeTabs',
  classPrefix: 'vp-code-tab',
  store: codeTabStore,
  activateEvent: CODE_TAB_ACTIVATE_EVENT,
})
