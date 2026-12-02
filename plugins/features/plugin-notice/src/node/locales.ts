import type { DefaultLocaleInfo } from '@vuepress/helper'

import type { NoticePluginLocaleData } from '../shared/index.js'

/**
 * Default locale info for `@vuepress/plugin-notice`
 *
 * 通知插件的默认多语言信息
 */
export const noticeLocaleInfo: DefaultLocaleInfo<NoticePluginLocaleData> = [
  [['en', 'en-US'], { close: 'Close' }],
  [['zh', 'zh-CN', 'zh-Hans'], { close: '关闭' }],
  [['zh-TW', 'zh-Hant'], { close: '關閉' }],
  [['de', 'de-DE'], { close: 'Schließen' }],
  [['de-AT'], { close: 'Schließen' }],
  [['vi', 'vi-VN'], { close: 'Đóng' }],
  [['uk', 'uk-UA'], { close: 'Закрити' }],
  [['ru', 'ru-RU'], { close: 'Закрыть' }],
  [['pt', 'pt-PT'], { close: 'Fechar' }],
  [['pt-BR'], { close: 'Fechar' }],
  [['pl', 'pl-PL'], { close: 'Zamknij' }],
  [['sk', 'sk-SK'], { close: 'Zatvor' }],
  [['fr', 'fr-FR'], { close: 'Fermer' }],
  [['es', 'es-ES'], { close: 'Cerrar' }],
  [['it', 'it-IT'], { close: 'Chiudi' }],
  [['ja', 'ja-JP'], { close: '閉じる' }],
  [['tr', 'tr-TR'], { close: 'Kapat' }],
  [['ko', 'ko-KR'], { close: '닫기' }],
  [['fi', 'fi-FI'], { close: 'Sulje' }],
  [['hu', 'hu-HU'], { close: 'Bezárás' }],
  [['id', 'id-ID'], { close: 'Tutup' }],
  [['nl', 'nl-NL'], { close: 'Sluiten' }],
]
