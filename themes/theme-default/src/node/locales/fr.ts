import type { DefaultLocaleInfo } from '@vuepress/helper'

import type { ThemeI18n } from '../../shared/locales.js'

export const frI18n: DefaultLocaleInfo<ThemeI18n> = [
  [
    ['fr', 'fr-FR'],
    {
      darkModeSwitchLabel: 'Apparence',
      lightModeSwitchTitle: 'Passer au thème clair',
      darkModeSwitchTitle: 'Passer au thème sombre',
      sidebarMenuLabel: 'Menu',
      returnToTopLabel: 'Retour en haut',
      langMenuLabel: 'Changer de langue',
      navMenuLabel: 'Navigation principale',
      sidebarNavLabel: 'Navigation latérale',
      pagerLabel: 'Pagination',
      mobileMenuLabel: 'Menu',
      extraMenuLabel: "Plus d'options",
      skipToContentLabel: 'Aller au contenu',
      editLinkText: 'Modifier cette page',
      lastUpdatedText: 'Dernière mise à jour',
      contributorsText: 'Contributeurs',
      docFooterPrev: 'Page précédente',
      docFooterNext: 'Page suivante',
      outlineLabel: 'Sur cette page',
      notFoundTitle: 'PAGE INTROUVABLE',
      notFoundQuote:
        'Mais si vous ne changez pas de direction et continuez à chercher, vous finirez peut-être là où vous allez.',
      notFoundLinkText: "Retour à l'accueil",
    },
  ],
]
