import { tsdownConfig } from '../../scripts/tsdown.ts'

export default tsdownConfig('index', {
  // The package manager utilities are bundled from `@vuepress/helper`, so that
  // the published CLI stays self-contained instead of pulling in the
  // dependency tree of the helper package at runtime.
  alwaysBundle: [/^@vuepress\/helper/u],
  dts: false,
})
