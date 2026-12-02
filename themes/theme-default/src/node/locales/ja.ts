import type { DefaultLocaleInfo } from '@vuepress/helper'

import type { ThemeI18n } from '../../shared/locales.js'

export const jaI18n: DefaultLocaleInfo<ThemeI18n> = [
  [
    ['ja', 'ja-JP'],
    {
      darkModeSwitchLabel: '外観',
      lightModeSwitchTitle: 'ライトテーマに切り替える',
      darkModeSwitchTitle: 'ダークテーマに切り替える',
      sidebarMenuLabel: 'メニュー',
      returnToTopLabel: 'トップへ戻る',
      langMenuLabel: '言語を変更',
      navMenuLabel: 'メインナビゲーション',
      sidebarNavLabel: 'サイドバーナビゲーション',
      pagerLabel: 'ページ送り',
      mobileMenuLabel: 'メニュー',
      extraMenuLabel: 'その他のオプション',
      skipToContentLabel: 'コンテンツへスキップ',
      editLinkText: 'このページを編集',
      lastUpdatedText: '最終更新',
      contributorsText: '貢献者',
      docFooterPrev: '前のページ',
      docFooterNext: '次のページ',
      outlineLabel: 'このページの目次',
      notFoundTitle: 'ページが見つかりません',
      notFoundQuote:
        'しかし、向きを変えずに探し続ければ、たどり着くべき場所にたどり着けるでしょう。',
      notFoundLinkText: 'ホームへ戻る',
    },
  ],
]
