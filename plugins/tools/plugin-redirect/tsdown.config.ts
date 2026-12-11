import { tsdownConfig } from '../../../scripts/tsdown.ts'

export default tsdownConfig(
  [
    'cli/index',
    'node/index',
    'client/components/RedirectModal',
    'client/components/RedirectPopup',
    'client/config',
    'client/index',
  ],
  {
    isolatedDeclarations: true,
    neverBundle: ['@vuepress/plugin-redirect/component'],
  },
)
