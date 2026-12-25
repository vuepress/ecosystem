import { tsdownConfig } from '../../scripts/tsdown.ts'

export default tsdownConfig('index', {
  platform: 'node',
  dts: false,
  // The package manager utilities are bundled from `@vuepress/helper`, so that
  // the published CLI stays self-contained and does not bring the dependency
  // tree of the helper package at runtime.
  alwaysBundle: [/^@vuepress\/helper/u],
})
