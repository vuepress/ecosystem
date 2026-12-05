import { tsdownConfig } from '../../scripts/tsdown.ts'

export default tsdownConfig([
  'node/index',
  'node/packageManager',
  'client/noopComponent',
  'client/noopModule',
  'client/index',
  'shared/index',
  {
    'client/styles/*': './src/client/styles/*.scss',
    'client/styles/transition/*': './src/client/styles/transition/*.scss',
  },
])
