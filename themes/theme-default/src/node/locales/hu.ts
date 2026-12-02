import type { DefaultLocaleInfo } from '@vuepress/helper'

import type { ThemeI18n } from '../../shared/locales.js'

export const huI18n: DefaultLocaleInfo<ThemeI18n> = [
  [
    ['hu', 'hu-HU'],
    {
      darkModeSwitchLabel: 'Megjelenés',
      lightModeSwitchTitle: 'Váltás világos témára',
      darkModeSwitchTitle: 'Váltás sötét témára',
      sidebarMenuLabel: 'Menü',
      returnToTopLabel: 'Vissza a tetejére',
      langMenuLabel: 'Nyelv módosítása',
      navMenuLabel: 'Fő navigáció',
      sidebarNavLabel: 'Oldalsáv navigáció',
      pagerLabel: 'Lapozás',
      mobileMenuLabel: 'Menü',
      extraMenuLabel: 'További lehetőségek',
      skipToContentLabel: 'Ugrás a tartalomra',
      editLinkText: 'Oldal szerkesztése',
      lastUpdatedText: 'Legutóbbi frissítés',
      contributorsText: 'Szerkesztők',
      docFooterPrev: 'Előző oldal',
      docFooterNext: 'Következő oldal',
      outlineLabel: 'Ezen az oldalon',
      notFoundTitle: 'AZ OLDAL NEM TALÁLHATÓ',
      notFoundQuote:
        'De ha nem változtatsz az irányon és tovább keresel, előfordulhat, hogy oda érsz, ahová tartasz.',
      notFoundLinkText: 'Vigyél haza',
    },
  ],
]
