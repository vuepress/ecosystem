# Change Log

All notable changes to this project will be documented in this file. See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [2.0.0-rc.145](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.144...v2.0.0-rc.145) (2026-12-16)

### 🐛 Bug Fixes

- **theme-helper:** allow a custom edit link pattern without a repository ([#1564](https://github.com/vuepress/ecosystem/issues/1564)) ([146dea1](https://github.com/vuepress/ecosystem/commit/146dea1153b5a0b2ab9b9b970ec181c8935e2d37))

### Documentation

- **tools:** complete bilingual JSDoc for public APIs ([#1706](https://github.com/vuepress/ecosystem/issues/1706)) ([964caad](https://github.com/vuepress/ecosystem/commit/964caad061c1a04a068ed9a283a1c1f72b8c348b))

### Code Refactoring

- **theme-helper:** tidy imports ([#1596](https://github.com/vuepress/ecosystem/issues/1596)) ([1376d93](https://github.com/vuepress/ecosystem/commit/1376d937c697b63c5605de418482e7dd84acf564))

## [2.0.0-rc.144](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.143...v2.0.0-rc.144) (2026-12-08)

### ⚠ BREAKING CHANGES

- **theme-helper:** `decodePath` is renamed to `tryDecodePath` in `@vuepress/theme-helper/shared`, with no deprecated alias.

### 🐛 Bug Fixes

- **theme-helper:** match active links on a path segment boundary ([#1348](https://github.com/vuepress/ecosystem/issues/1348)) ([2e3c6b2](https://github.com/vuepress/ecosystem/commit/2e3c6b2624f18a7423cdda04d23e426e5881472c))
- **theme-helper:** normalize the trailing slash of the edit link repo ([#1350](https://github.com/vuepress/ecosystem/issues/1350)) ([322d706](https://github.com/vuepress/ecosystem/commit/322d7065e92abcd306ad9d76dbf54d36ccbfab2f))

### 🚀 Performance Improvements

- **theme-helper:** cache the sidebar page map for the whole site ([#1351](https://github.com/vuepress/ecosystem/issues/1351)) ([5a5429f](https://github.com/vuepress/ecosystem/commit/5a5429fb19ae91d452e76fe22a334a1cd81681c2))

### Code Refactoring

- **theme-helper:** rename decodePath to tryDecodePath ([#1414](https://github.com/vuepress/ecosystem/issues/1414)) ([f0c7a9d](https://github.com/vuepress/ecosystem/commit/f0c7a9d2c3eac6620d54f6bda699da74b8a38881))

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

### ✨ Features

- **theme-default:** support the rest of the classic options ([#1160](https://github.com/vuepress/ecosystem/issues/1160)) ([ae38949](https://github.com/vuepress/ecosystem/commit/ae38949ac5b101911bc4bdaa89c9004bc3db4ea1))

### 🐛 Bug Fixes

- **theme-default:** resolve string sidebar and navbar links to routes ([#1173](https://github.com/vuepress/ecosystem/issues/1173)) ([0107846](https://github.com/vuepress/ecosystem/commit/0107846d9d7a4fd300cd12ad116aa02d6aa75af7))
- **theme-helper:** align the sidebar structure with the route scopes ([#1191](https://github.com/vuepress/ecosystem/issues/1191)) ([6ee3d54](https://github.com/vuepress/ecosystem/commit/6ee3d54752818ee8be949fa7e3461d695b888ace))

### Documentation

- add pages for the helper tool packages ([#1198](https://github.com/vuepress/ecosystem/issues/1198)) ([cc34be7](https://github.com/vuepress/ecosystem/commit/cc34be7d7ced01bcbd255b36b0db580e94ae4c18))

### Code Refactoring

- **helper:** share the filename and throttle helpers ([#1291](https://github.com/vuepress/ecosystem/issues/1291)) ([60add81](https://github.com/vuepress/ecosystem/commit/60add81edfb307cdc02824d8814e27a91415377b))
- **theme-default:** flatten the client layer and improve theme-classic parity ([#1255](https://github.com/vuepress/ecosystem/issues/1255)) ([43e1354](https://github.com/vuepress/ecosystem/commit/43e13545b4218e70a428257fb0e898c62bc01d68))
- **theme-helper:** share the edit link resolver ([#1289](https://github.com/vuepress/ecosystem/issues/1289)) ([f3db752](https://github.com/vuepress/ecosystem/commit/f3db752686949583e8b8fc321fe17d0580f902ad))
- **theme-helper:** split generated sidebar data entry ([#1288](https://github.com/vuepress/ecosystem/issues/1288)) ([a2914da](https://github.com/vuepress/ecosystem/commit/a2914dae69c52365cb7796dfe0d823cfc5d4e8c8))

### Build System

- bump deps ([#1228](https://github.com/vuepress/ecosystem/issues/1228)) ([3489761](https://github.com/vuepress/ecosystem/commit/3489761ec096e13be505d06bae2a6ab0de737fcd))

## [2.0.0-rc.142](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.141...v2.0.0-rc.142) (2026-11-26)

### ✨ Features

- add theme-helper for shared theme features ([#1145](https://github.com/vuepress/ecosystem/issues/1145)) ([75f0a3c](https://github.com/vuepress/ecosystem/commit/75f0a3c5f5e937c130b4fb4287ebf7dcd20722f1))
