// the classic theme palette and the shared color variables it aliases
import '@vuepress/helper/colors.css'
import './styles/index.css'
import { hasGlobalComponent } from '@vuepress/helper/client'
import type { App } from 'vue'

import { VPBadge } from './components/index.js'
import { Layout } from './layouts/index.js'

export {
  VPBadge,
  VPButton,
  VPDocAsideSponsors,
  VPDocFooterContributors,
  VPFeatures,
  VPHomeContent,
  VPHomeFeatures,
  VPHomeHero,
  VPHomeSponsors,
  VPImage,
  VPLink,
  VPNavBarSearch,
  VPSocialLink,
  VPSocialLinks,
  VPSponsors,
  VPTeamMembers,
  VPTeamPage,
  VPTeamPageSection,
  VPTeamPageTitle,
  VPThemeIcon,
} from './components/index.js'
export { useContributors, useLayout } from './composables/index.js'
const theme = {
  Layout,
  enhanceApp: ({ app }: { app: App }) => {
    // a badge registered by the user or another theme wins over the theme one
    if (!hasGlobalComponent('Badge', app)) app.component('Badge', VPBadge)
  },
}

export default theme
