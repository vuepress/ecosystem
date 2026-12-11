import { tsdownConfig } from '../../../scripts/tsdown.ts'

export default tsdownConfig(['node/index', 'client/config', 'client/index'], {
  copy: ['client/themeData.d.ts'],
  isolatedDeclarations: true,
})
