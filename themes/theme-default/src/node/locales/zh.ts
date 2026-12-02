import type { DefaultLocaleInfo } from '@vuepress/helper'

import type { ThemeI18n } from '../../shared/locales.js'

export const zhI18n: DefaultLocaleInfo<ThemeI18n> = [
  [
    ['zh', 'zh-CN', 'zh-Hans'],
    {
      darkModeSwitchLabel: '外观',
      lightModeSwitchTitle: '切换到浅色模式',
      darkModeSwitchTitle: '切换到深色模式',
      sidebarMenuLabel: '菜单',
      returnToTopLabel: '返回顶部',
      langMenuLabel: '切换语言',
      navMenuLabel: '主导航',
      sidebarNavLabel: '侧边栏导航',
      pagerLabel: '翻页导航',
      mobileMenuLabel: '菜单',
      extraMenuLabel: '更多选项',
      skipToContentLabel: '跳到正文',
      editLinkText: '编辑此页',
      lastUpdatedText: '最近更新',
      contributorsText: '贡献者',
      docFooterPrev: '上一页',
      docFooterNext: '下一页',
      outlineLabel: '本页目录',
      notFoundTitle: '页面未找到',
      notFoundQuote:
        '但如果你不改变方向，并继续寻找，你最终可能会到达自己想去的地方。',
      notFoundLinkText: '带我回家',
    },
  ],
  [
    ['zh-TW', 'zh-Hant'],
    {
      darkModeSwitchLabel: '外觀',
      lightModeSwitchTitle: '切換到淺色模式',
      darkModeSwitchTitle: '切換到深色模式',
      sidebarMenuLabel: '選單',
      returnToTopLabel: '回到頂部',
      langMenuLabel: '切換語言',
      navMenuLabel: '主導覽',
      sidebarNavLabel: '側邊欄導航',
      pagerLabel: '翻頁導航',
      mobileMenuLabel: '選單',
      extraMenuLabel: '更多選項',
      skipToContentLabel: '跳至正文',
      editLinkText: '編輯此頁',
      lastUpdatedText: '最近更新',
      contributorsText: '貢獻者',
      docFooterPrev: '上一頁',
      docFooterNext: '下一頁',
      outlineLabel: '本頁目錄',
      notFoundTitle: '找不到頁面',
      notFoundQuote:
        '但如果你不改變方向，並繼續尋找，你最終可能會到達自己想去的地方。',
      notFoundLinkText: '帶我回家',
    },
  ],
]
