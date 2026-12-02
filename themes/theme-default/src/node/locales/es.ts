import type { DefaultLocaleInfo } from '@vuepress/helper'

import type { ThemeI18n } from '../../shared/locales.js'

export const esI18n: DefaultLocaleInfo<ThemeI18n> = [
  [
    ['es', 'es-ES'],
    {
      darkModeSwitchLabel: 'Apariencia',
      lightModeSwitchTitle: 'Cambiar al tema claro',
      darkModeSwitchTitle: 'Cambiar al tema oscuro',
      sidebarMenuLabel: 'Menú',
      returnToTopLabel: 'Volver arriba',
      langMenuLabel: 'Cambiar idioma',
      navMenuLabel: 'Navegación principal',
      sidebarNavLabel: 'Navegación lateral',
      pagerLabel: 'Paginación',
      mobileMenuLabel: 'Menú',
      extraMenuLabel: 'Más opciones',
      skipToContentLabel: 'Saltar al contenido',
      editLinkText: 'Editar esta página',
      lastUpdatedText: 'Última actualización',
      contributorsText: 'Colaboradores',
      docFooterPrev: 'Página anterior',
      docFooterNext: 'Página siguiente',
      outlineLabel: 'En esta página',
      notFoundTitle: 'PÁGINA NO ENCONTRADA',
      notFoundQuote:
        'Pero si no cambias de dirección y sigues buscando, puede que termines donde te diriges.',
      notFoundLinkText: 'Llévame a casa',
    },
  ],
]
