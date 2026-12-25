# Change Log

All notable changes to this project will be documented in this file. See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [2.0.0-rc.145](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.144...v2.0.0-rc.145) (2026-12-16)

### 🐛 Bug Fixes

- **plugin-git:** respect frontmatter feature flags ([#1627](https://github.com/vuepress/ecosystem/issues/1627)) ([0cf5aea](https://github.com/vuepress/ecosystem/commit/0cf5aea93273c9457f0f3d12b978273359efe7c9))
- **plugin-nprogress:** bundle the helper in SSR ([#1756](https://github.com/vuepress/ecosystem/issues/1756)) ([58414ae](https://github.com/vuepress/ecosystem/commit/58414ae1fd1e323acb4a7d14485cdeda7ce8069c))
- **theme-default:** add missing v-for keys, fix dropdown a11y ([#1615](https://github.com/vuepress/ecosystem/issues/1615)) ([d52b401](https://github.com/vuepress/ecosystem/commit/d52b40156fa7629f68655f233db6d35128f72883))
- **theme-default:** align deprecation removal wording ([#1664](https://github.com/vuepress/ecosystem/issues/1664)) ([325a73a](https://github.com/vuepress/ecosystem/commit/325a73a82cf56f38afa93419e648e142f135b70e))
- **theme-default:** inherit root site-wide options ([#1610](https://github.com/vuepress/ecosystem/issues/1610)) ([6e4abeb](https://github.com/vuepress/ecosystem/commit/6e4abeb5575391aeebb79ab0e8006b523500f385))
- **theme-default:** keep 404 page links unmodified and route internal ones ([#1613](https://github.com/vuepress/ecosystem/issues/1613)) ([0624d7f](https://github.com/vuepress/ecosystem/commit/0624d7ff9af125939e52c6ace43fdcbef961b9ef))
- **theme-default:** normalize locale configs once ([#1612](https://github.com/vuepress/ecosystem/issues/1612)) ([71523a1](https://github.com/vuepress/ecosystem/commit/71523a117c4a80752f366eb4d8791a83609e13e0))
- **theme-default:** only blur flyout when focus leaves it ([#1616](https://github.com/vuepress/ecosystem/issues/1616)) ([ec79d39](https://github.com/vuepress/ecosystem/commit/ec79d3977962895bea6aaea8229f2d7d4c3acdf6))
- **theme-default:** pass group icons and render HTML text ([#1625](https://github.com/vuepress/ecosystem/issues/1625)) ([4d7c1e4](https://github.com/vuepress/ecosystem/commit/4d7c1e4644f6548797b7ff18ff1b33c8e70ff4a7))
- **theme-default:** render inline SVG feature icons correctly ([#1608](https://github.com/vuepress/ecosystem/issues/1608)) ([c57a70a](https://github.com/vuepress/ecosystem/commit/c57a70a7d5195d0e0fed60fdd419eb9fa1171624))
- **theme-default:** sync active outline link when aside appears ([#1614](https://github.com/vuepress/ecosystem/issues/1614)) ([64c6a0a](https://github.com/vuepress/ecosystem/commit/64c6a0a984e17c14c8c3d18167d0e2d54562e2db))
- **theme-default:** warn about unsupported structure sidebar in frontmatter ([#1609](https://github.com/vuepress/ecosystem/issues/1609)) ([67f6f8b](https://github.com/vuepress/ecosystem/commit/67f6f8b13b2da5a2eb6ae6309bd49c89c35c6330))

### Documentation

- **theme-default:** document option defaults in JSDoc ([#1620](https://github.com/vuepress/ecosystem/issues/1620)) ([e689ad2](https://github.com/vuepress/ecosystem/commit/e689ad225f2eb0af69beae176e5bd40d48bbd07e))
- **themes:** complete bilingual JSDoc for public theme APIs ([#1705](https://github.com/vuepress/ecosystem/issues/1705)) ([8a754b2](https://github.com/vuepress/ecosystem/commit/8a754b20e3595a573534c2e6a9f3a737dc3e1452))

### Miscellaneous Chores

- upgrade dependencies ([#1747](https://github.com/vuepress/ecosystem/issues/1747)) ([3a87613](https://github.com/vuepress/ecosystem/commit/3a87613a2d1d5c5b9326699037c48559eee0bf9a))

## [2.0.0-rc.144](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.143...v2.0.0-rc.144) (2026-12-08)

### ⚠ BREAKING CHANGES

- **theme-helper:** `decodePath` is renamed to `tryDecodePath` in `@vuepress/theme-helper/shared`, with no deprecated alias.
- **theme-default:** the deprecated `lang` option of the theme `locales` is removed. Declare the language in the `locales` of the VuePress site instead.

  - docs(theme-default): document the site locale language source

  - docs(theme-default): format the updated docs tables

  - chore(theme-default): fix the merged locale changes

  - fix(theme-default): warn about the deprecated locale options
  * drop a deprecated `lang` of a locale with a warning, like `link`
  * close the `fields` container of the locale docs and restore the key paragraph
  * cover the locale key normalization and the deprecated types in tests
  - fix(theme-default): warn about the default locale link

  resolveThemeData pre-normalizes each locale config before the outer pass, so the deprecated link of the default locale was dropped silently; pass the locale flag when pre-normalizing and cover it with a test.

### 🐛 Bug Fixes

- keep code content LTR on RTL pages ([#1353](https://github.com/vuepress/ecosystem/issues/1353)) ([df64585](https://github.com/vuepress/ecosystem/commit/df64585448f62ade3231819c095c8803b309f48c))
- **theme-default:** derive the locale page link from the route ([#1381](https://github.com/vuepress/ecosystem/issues/1381)) ([f467e7d](https://github.com/vuepress/ecosystem/commit/f467e7dab4ecc5c9d37019eac30c8131a81e4975))
- **theme-default:** derive the locale route path and language from the site locales ([#1375](https://github.com/vuepress/ecosystem/issues/1375)) ([fb16eb4](https://github.com/vuepress/ecosystem/commit/fb16eb4a737e474537b8a7bf149c807993f8474b))
- **theme-default:** expand classic edit link pattern at build time ([#1500](https://github.com/vuepress/ecosystem/issues/1500)) ([056e56d](https://github.com/vuepress/ecosystem/commit/056e56dd78f25b60fb4d3f37475206ac81db5bfa))
- **theme-default:** expand the active sidebar group on the server ([#1373](https://github.com/vuepress/ecosystem/issues/1373)) ([2328020](https://github.com/vuepress/ecosystem/commit/2328020d3816bc9848b7c2872cd64effa4d53509))
- **theme-default:** follow the page sidebar in the pager ([#1384](https://github.com/vuepress/ecosystem/issues/1384)) ([e25f6b7](https://github.com/vuepress/ecosystem/commit/e25f6b772b93ae2611801c472724cf0c932b4a5f))
- **theme-default:** forward link attributes of the routed links ([#1378](https://github.com/vuepress/ecosystem/issues/1378)) ([5429c74](https://github.com/vuepress/ecosystem/commit/5429c74ff2127e3f7390624dd5b2a5703ee3fb57))
- **theme-default:** hide the closed mobile sidebar from focus ([#1374](https://github.com/vuepress/ecosystem/issues/1374)) ([1e1988a](https://github.com/vuepress/ecosystem/commit/1e1988a668920233a35664be0624f6081f1844bb))
- **theme-default:** keep a registered Badge component ([#1388](https://github.com/vuepress/ecosystem/issues/1388)) ([51e5ced](https://github.com/vuepress/ecosystem/commit/51e5ced7f9c0b7aa859cbb846cc28f69d963cc71))
- **theme-default:** keep menu and sponsor lists semantically valid ([#1377](https://github.com/vuepress/ecosystem/issues/1377)) ([bbba3cf](https://github.com/vuepress/ecosystem/commit/bbba3cf1a41568cffca578ddb7f79f34db32af00))
- **theme-default:** keep the dark focused line opacity ([#1391](https://github.com/vuepress/ecosystem/issues/1391)) ([85f814f](https://github.com/vuepress/ecosystem/commit/85f814f69b0faf90ddcf4d84121b7ba4743b0cce))
- **theme-default:** match the outline link of the active hash exactly ([#1372](https://github.com/vuepress/ecosystem/issues/1372)) ([8c124ee](https://github.com/vuepress/ecosystem/commit/8c124ee5c95a8c9a300640f44bc8a8971f8ba0e6))
- **theme-default:** name icon-only controls for screen readers ([#1385](https://github.com/vuepress/ecosystem/issues/1385)) ([60d3581](https://github.com/vuepress/ecosystem/commit/60d3581ea8724fb610ceb972c1ca53eefda72dc7))
- **theme-default:** narrow the page outline type and correct the outline docs ([#1382](https://github.com/vuepress/ecosystem/issues/1382)) ([43496c6](https://github.com/vuepress/ecosystem/commit/43496c68afec0f298c115006cf4d620d52e8f5f9))
- **theme-default:** remove the blocking Google Fonts import ([#1370](https://github.com/vuepress/ecosystem/issues/1370)) ([5104635](https://github.com/vuepress/ecosystem/commit/510463509f39ab2c16e541cd099f8dfe69bafc21))
- **theme-default:** render each sidebar child as its own list item ([#1371](https://github.com/vuepress/ecosystem/issues/1371)) ([2417b7f](https://github.com/vuepress/ecosystem/commit/2417b7fd5e50facd4d61e662b1aae28b1fdd18db))
- **theme-default:** render the appearance switch title on the server ([#1379](https://github.com/vuepress/ecosystem/issues/1379)) ([481c6cf](https://github.com/vuepress/ecosystem/commit/481c6cfdc5d7903a5cc03617d0f415d9fca6187b))
- **theme-default:** scope the menu group separator ([#1390](https://github.com/vuepress/ecosystem/issues/1390)) ([db3d8a4](https://github.com/vuepress/ecosystem/commit/db3d8a41987a317f614e752a529d8667a384e35e))
- **theme-default:** stop VPImage leaking wrap and dropping image attributes ([#1501](https://github.com/vuepress/ecosystem/issues/1501)) ([ae7f8c6](https://github.com/vuepress/ecosystem/commit/ae7f8c60df9c77aa38b2321945677b1f2f5f5767))
- **theme-default:** track theme icon changes reactively ([#1389](https://github.com/vuepress/ecosystem/issues/1389)) ([a073418](https://github.com/vuepress/ecosystem/commit/a0734180b11a2a07de1a453a2ab3e8d8a75e2695))
- **theme-default:** use the sidebar shadow variable ([#1392](https://github.com/vuepress/ecosystem/issues/1392)) ([d8bc842](https://github.com/vuepress/ecosystem/commit/d8bc842c234fa22f01b886e1d64cb6556ef098a0))

### 🚀 Performance Improvements

- **theme-default:** avoid sidebar rebuild and per-item hash rechecks ([#1502](https://github.com/vuepress/ecosystem/issues/1502)) ([ddf1b7d](https://github.com/vuepress/ecosystem/commit/ddf1b7de395ca6df0b82bd9c4d60c3b0b752f00a))
- **theme-default:** share media query and window scroll listeners ([#1503](https://github.com/vuepress/ecosystem/issues/1503)) ([c978713](https://github.com/vuepress/ecosystem/commit/c978713cc65fe7956de5dc280dd83b9952dc0add))

### Documentation

- **theme-default:** complete JSDoc of exported helpers ([#1499](https://github.com/vuepress/ecosystem/issues/1499)) ([86f4761](https://github.com/vuepress/ecosystem/commit/86f476103921bfb47dac2d5ac6875e50187cf277))
- **theme-helper:** align the default theme sidebar item fields ([#1349](https://github.com/vuepress/ecosystem/issues/1349)) ([cd28285](https://github.com/vuepress/ecosystem/commit/cd282855cee8342fec9dc564aefd7256aa401b6d))

### Miscellaneous Chores

- **theme-default:** add the Inter font subset generator ([#1396](https://github.com/vuepress/ecosystem/issues/1396)) ([fd60723](https://github.com/vuepress/ecosystem/commit/fd60723320466ac3119ff59ded2fbb343195f878))
- **theme-default:** remove unused code and duplicate declarations ([#1386](https://github.com/vuepress/ecosystem/issues/1386)) ([dce4af5](https://github.com/vuepress/ecosystem/commit/dce4af5a5f1977fbd100096445f61d44a3962ecb))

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
