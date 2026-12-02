import type { DefaultLocaleInfo } from '@vuepress/helper'

import type { ThemeI18n } from '../../shared/locales.js'

export const ukI18n: DefaultLocaleInfo<ThemeI18n> = [
  [
    ['uk', 'uk-UA'],
    {
      darkModeSwitchLabel: 'Вигляд',
      lightModeSwitchTitle: 'Перемкнути на світлу тему',
      darkModeSwitchTitle: 'Перемкнути на темну тему',
      sidebarMenuLabel: 'Меню',
      returnToTopLabel: 'Вгору',
      langMenuLabel: 'Змінити мову',
      navMenuLabel: 'Головна навігація',
      sidebarNavLabel: 'Навігація бічною панеллю',
      pagerLabel: 'Навігація сторінками',
      mobileMenuLabel: 'Меню',
      extraMenuLabel: 'Інші параметри',
      skipToContentLabel: 'Перейти до вмісту',
      editLinkText: 'Редагувати цю сторінку',
      lastUpdatedText: 'Останнє оновлення',
      contributorsText: 'Учасники',
      docFooterPrev: 'Попередня сторінка',
      docFooterNext: 'Наступна сторінка',
      outlineLabel: 'На цій сторінці',
      notFoundTitle: 'СТОРІНКУ НЕ ЗНАЙДЕНО',
      notFoundQuote:
        'Але якщо ти не зміниш напрямок і продовжиш шукати, можливо, ти опинишся там, куди прямуєш.',
      notFoundLinkText: 'Повернутися на головну',
    },
  ],
]
