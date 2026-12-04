# Change Log

All notable changes to this project will be documented in this file. See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [2.0.0-rc.143](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.142...v2.0.0-rc.143) (2026-12-04)

### ⚠ BREAKING CHANGES

- **theme-helper:** `getSidebarStructure` and `sidebarData` are exported from
  `@vuepress/theme-helper/client/sidebar` instead of `@vuepress/theme-helper/client`,
  so that importing the client entry no longer requires the generated module.
- **theme-helper:** `useData()` and the `ThemeDataRefs` type are removed. Use
  `useData()` from `vuepress/client` instead, and `useThemeLocaleData()` from
  `@vuepress/plugin-theme-data/client` when the theme data of the current locale
  is needed.

  - fix(theme-default): resolve the current page from its route path

  The theme passed `page.filePathRelative` into `isActive()` and
  `isLinkActive()`, which then guessed the route of a page from its file path.
  The guess is lossy: `README.md` is published at the path of its directory, and
  a page can carry a `permalink`, so the file path does not determine the route.

  The active sidebar item, `aria-current`, the active nav item and the previous
  and the next pages of a `README.md` page were therefore wrong, while the
  classic theme, which compares route paths, was not affected.

  Use `route.path` everywhere, which is the only source of truth for the route
  of the current page:

  - `useSidebarControl`, `useNav` and `VPNavMenuGroup` pass the route path.
  - `useLayout` and `usePrevNext` select the sidebar of the route.
  - `isActive` and `isLinkActive` accept a route path and keep the `.html` and
    the `index` handling, so that both themes no longer need a `README.md`
    specific regular expression.

  The scope helpers of `@vuepress/theme-helper` replace the duplicated
  `resolveItemScope`, `ensureStartingSlash` and the inline scope normalization
  of the theme.

- **theme-default:** sites that override the VitePress font family variables must switch to the new names.

### ✨ Features

- **e2e:** cover the default theme ([#1181](https://github.com/vuepress/ecosystem/issues/1181)) ([edbc9fb](https://github.com/vuepress/ecosystem/commit/edbc9fbb6aeb4e37d49f8c932bf22d17e553c9f6))
- **theme-default:** accept the classic navbar and sidebar syntax ([#1158](https://github.com/vuepress/ecosystem/issues/1158)) ([c31463d](https://github.com/vuepress/ecosystem/commit/c31463d740f518902c07293e810d1d21c9a2bd03))
- **theme-default:** support the rest of the classic options ([#1160](https://github.com/vuepress/ecosystem/issues/1160)) ([ae38949](https://github.com/vuepress/ecosystem/commit/ae38949ac5b101911bc4bdaa89c9004bc3db4ea1))

### 🐛 Bug Fixes

- **plugin-theme-data:** keep theme data functions ([#1211](https://github.com/vuepress/ecosystem/issues/1211)) ([9bc3aff](https://github.com/vuepress/ecosystem/commit/9bc3affb6b1c4da033ef39ee875dfec686b29596))
- **theme-default:** apply the Inter webfont to the text ([#1317](https://github.com/vuepress/ecosystem/issues/1317)) ([737539d](https://github.com/vuepress/ecosystem/commit/737539d7f6ca7b564e4aeaa59a3c8ff1e8b2e31e))
- **theme-default:** apply the sidebar base to the link of the group ([#1179](https://github.com/vuepress/ecosystem/issues/1179)) ([3fd6a02](https://github.com/vuepress/ecosystem/commit/3fd6a02c8e9563fab19dfcd1ef36a67eca69521d))
- **theme-default:** expose the client files through subpath exports ([#1300](https://github.com/vuepress/ecosystem/issues/1300)) ([66b1911](https://github.com/vuepress/ecosystem/commit/66b19117cb58e344da3e56cb8d62a73354b8a062))
- **theme-default:** read the site-wide options from the root config ([#1293](https://github.com/vuepress/ecosystem/issues/1293)) ([91169b6](https://github.com/vuepress/ecosystem/commit/91169b63be69cb6629c174de56536a8351b052e5))
- **theme-default:** report the switch state after hydration ([#1218](https://github.com/vuepress/ecosystem/issues/1218)) ([4906d33](https://github.com/vuepress/ecosystem/commit/4906d331ffdb3bdd36fe576488e09b89cfad58ac))
- **theme-default:** resolve string sidebar and navbar links to routes ([#1173](https://github.com/vuepress/ecosystem/issues/1173)) ([0107846](https://github.com/vuepress/ecosystem/commit/0107846d9d7a4fd300cd12ad116aa02d6aa75af7))
- **theme-default:** translate every text of the theme ([#1233](https://github.com/vuepress/ecosystem/issues/1233)) ([c9dc2e4](https://github.com/vuepress/ecosystem/commit/c9dc2e446cd2599fae446767ab5336f03bd379d2))
- **theme-helper:** align the sidebar structure with the route scopes ([#1191](https://github.com/vuepress/ecosystem/issues/1191)) ([6ee3d54](https://github.com/vuepress/ecosystem/commit/6ee3d54752818ee8be949fa7e3461d695b888ace))

### Miscellaneous Chores

- remove unused dependencies ([#1258](https://github.com/vuepress/ecosystem/issues/1258)) ([fe8d6af](https://github.com/vuepress/ecosystem/commit/fe8d6afa8b464262eb671c243184a6ad2eac9919))

### Code Refactoring

- **helper:** share the filename and throttle helpers ([#1291](https://github.com/vuepress/ecosystem/issues/1291)) ([60add81](https://github.com/vuepress/ecosystem/commit/60add81edfb307cdc02824d8814e27a91415377b))
- **theme-default:** flatten the client layer and improve theme-classic parity ([#1255](https://github.com/vuepress/ecosystem/issues/1255)) ([43e1354](https://github.com/vuepress/ecosystem/commit/43e13545b4218e70a428257fb0e898c62bc01d68))
- **theme-default:** flatten the DefaultTheme namespace ([#1159](https://github.com/vuepress/ecosystem/issues/1159)) ([6282125](https://github.com/vuepress/ecosystem/commit/6282125dd530bf5021a637f493400cc957200718))
- **theme-default:** rename the font family variables ([#1307](https://github.com/vuepress/ecosystem/issues/1307)) ([80d2ed9](https://github.com/vuepress/ecosystem/commit/80d2ed9db07930dbbdabea750f476968a7396938))
- **theme-helper:** share the edit link resolver ([#1289](https://github.com/vuepress/ecosystem/issues/1289)) ([f3db752](https://github.com/vuepress/ecosystem/commit/f3db752686949583e8b8fc321fe17d0580f902ad))
- **theme-helper:** split generated sidebar data entry ([#1288](https://github.com/vuepress/ecosystem/issues/1288)) ([a2914da](https://github.com/vuepress/ecosystem/commit/a2914dae69c52365cb7796dfe0d823cfc5d4e8c8))

### Build System

- bump deps ([#1228](https://github.com/vuepress/ecosystem/issues/1228)) ([3489761](https://github.com/vuepress/ecosystem/commit/3489761ec096e13be505d06bae2a6ab0de737fcd))

## [2.0.0-rc.142](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.141...v2.0.0-rc.142) (2026-11-26)

### ✨ Features

- add theme-helper for shared theme features ([#1145](https://github.com/vuepress/ecosystem/issues/1145)) ([75f0a3c](https://github.com/vuepress/ecosystem/commit/75f0a3c5f5e937c130b4fb4287ebf7dcd20722f1))
- resolve navbar and sidebar item text and icon ([#1152](https://github.com/vuepress/ecosystem/issues/1152)) ([248b76d](https://github.com/vuepress/ecosystem/commit/248b76d3f8c14a63b2c1d2bd40747bca8fd58d58))

### 🐛 Bug Fixes

- **plugin-active-header-links:** keep the viewport when the hash updates ([#1150](https://github.com/vuepress/ecosystem/issues/1150)) ([165e200](https://github.com/vuepress/ecosystem/commit/165e20056a9458431bf8831b0e46e0a0029e383e))
- restore theme factory export names ([#1147](https://github.com/vuepress/ecosystem/issues/1147)) ([d676816](https://github.com/vuepress/ecosystem/commit/d676816e1c019cc3930e568b310645d42044eadf))
- **theme-default:** restore classic home frontmatter compatibility ([#1148](https://github.com/vuepress/ecosystem/issues/1148)) ([42c9367](https://github.com/vuepress/ecosystem/commit/42c93672f221928023bad39bfec9eb15443987be))
- **theme-default:** restore the classic green brand color ([#1149](https://github.com/vuepress/ecosystem/issues/1149)) ([1e0a673](https://github.com/vuepress/ecosystem/commit/1e0a6734e5da93d224c71d64a784fe1b6de9288d))

### Miscellaneous Chores

- **deps:** update oxc ([#1154](https://github.com/vuepress/ecosystem/issues/1154)) ([9212c8b](https://github.com/vuepress/ecosystem/commit/9212c8ba669622578fd08c522c95a049c21f9e65))

### Build System

- **deps:** bump vuepress to 2.0.0-rc.33 and non-major dependencies ([#1155](https://github.com/vuepress/ecosystem/issues/1155)) ([56acc9b](https://github.com/vuepress/ecosystem/commit/56acc9b9764ca29d0eb6e185756f9304a72002ed))

## [2.0.0-rc.141](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.140...v2.0.0-rc.141) (2026-11-23)

### ✨ Features

- add the new default theme and rename the former one to classic ([#1134](https://github.com/vuepress/ecosystem/issues/1134)) ([0284277](https://github.com/vuepress/ecosystem/commit/028427790f5d7085224f6f365d0890809217cfa7))
