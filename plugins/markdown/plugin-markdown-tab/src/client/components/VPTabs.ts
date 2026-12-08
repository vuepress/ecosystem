import { useStorage } from '@vueuse/core'

import { createTabsComponent } from './createTabs.js'

import '../styles/tabs.scss'

export type { TabProps } from './createTabs.js'

const TAB_STORE_NAME = 'VUEPRESS_TAB_STORE'

const tabStore = useStorage<Record<string, string>>(TAB_STORE_NAME, {})

export const VPTabs = createTabsComponent({
  name: 'VPTabs',
  classPrefix: 'vp-tab',
  store: tabStore,
})
