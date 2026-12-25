# Change Log

All notable changes to this project will be documented in this file. See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [2.0.0-rc.145](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.144...v2.0.0-rc.145) (2026-12-16)

### 🐛 Bug Fixes

- **helper:** fix loading icon variable and transition styles ([#1578](https://github.com/vuepress/ecosystem/issues/1578)) ([3adb84b](https://github.com/vuepress/ecosystem/commit/3adb84bfacd782082df063a8e024c3c364111317))
- pass the app to hasGlobalComponent ([#1624](https://github.com/vuepress/ecosystem/issues/1624)) ([de0030d](https://github.com/vuepress/ecosystem/commit/de0030d3601d9d8daed9a3b97f8b8bb1132376ae))
- **plugin-icon:** escape the names and links embedded into the generated client config ([#1735](https://github.com/vuepress/ecosystem/issues/1735)) ([373e040](https://github.com/vuepress/ecosystem/commit/373e0404bf001cb47da519b5058d6760665c0167))
- **plugin-media:** keep the Video.js entry resolvable ([#1726](https://github.com/vuepress/ecosystem/issues/1726)) ([ed91f89](https://github.com/vuepress/ecosystem/commit/ed91f89204c114354c8e637506a4602546476bec))
- **plugin-nprogress:** bundle the helper in SSR ([#1756](https://github.com/vuepress/ecosystem/issues/1756)) ([58414ae](https://github.com/vuepress/ecosystem/commit/58414ae1fd1e323acb4a7d14485cdeda7ce8069c))

### Documentation

- **features:** complete bilingual JSDoc for public APIs ([#1713](https://github.com/vuepress/ecosystem/issues/1713)) ([b0b8523](https://github.com/vuepress/ecosystem/commit/b0b8523e7ff62ef2da0b13da2d22605502bd1e23))

### Miscellaneous Chores

- **plugin-media:** drop the unused locales entry and the zoom keyword ([#1743](https://github.com/vuepress/ecosystem/issues/1743)) ([03c5c32](https://github.com/vuepress/ecosystem/commit/03c5c326c5c4ef84a0f336b4c6af3b4271ecb8c1))

### Code Refactoring

- **plugin-media:** resolve the options inside the plugin function ([#1753](https://github.com/vuepress/ecosystem/issues/1753)) ([e877b7f](https://github.com/vuepress/ecosystem/commit/e877b7ffde0429dbf6cc00c69326a17a2e2bfac5))

### Tests

- **plugin-media:** cover the Video.js entry and the define ([#1727](https://github.com/vuepress/ecosystem/issues/1727)) ([f64e070](https://github.com/vuepress/ecosystem/commit/f64e0705ba43be672c04165af9e2fdd4248aa64f))

## [2.0.0-rc.144](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.143...v2.0.0-rc.144) (2026-12-08)

### 🐛 Bug Fixes

- **plugin-media:** make useSize reactive with a static height ([#1495](https://github.com/vuepress/ecosystem/issues/1495)) ([290ede7](https://github.com/vuepress/ecosystem/commit/290ede761214a1354e497d970512f10f4fac7805))
- **plugin-media:** mark resize listeners as passive ([#1492](https://github.com/vuepress/ecosystem/issues/1492)) ([d4016a5](https://github.com/vuepress/ecosystem/commit/d4016a51416e9156e1a7d4758f9c5bf91b143736))
- **plugin-media:** parse numeric player sizes as pixels ([#1460](https://github.com/vuepress/ecosystem/issues/1460)) ([1bd6986](https://github.com/vuepress/ecosystem/commit/1bd698687e84c4b5546f97b8cee35219a69a96f3))
- **plugin-media:** parse string ratios in useSize ([#1493](https://github.com/vuepress/ecosystem/issues/1493)) ([8e7911d](https://github.com/vuepress/ecosystem/commit/8e7911d943707fca9e97dbcb11002c23658342f9))
- **plugin-media:** wrap BiliBiliEmbed in a container ([#1451](https://github.com/vuepress/ecosystem/issues/1451)) ([57894f8](https://github.com/vuepress/ecosystem/commit/57894f8b781d8b6fe35c156040e10a0d0fc3ef5b))

## [2.0.0-rc.143](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.142...v2.0.0-rc.143) (2026-12-04)

### 🐛 Bug Fixes

- **plugin-media:** handle padded and exponential size values ([#1305](https://github.com/vuepress/ecosystem/issues/1305)) ([13b7be0](https://github.com/vuepress/ecosystem/commit/13b7be0ebace4bfc69acbf809e9905711ba2f1da))
- **plugin-media:** ignore URL query and hash in the ArtPlayer type ([#1287](https://github.com/vuepress/ecosystem/issues/1287)) ([af74517](https://github.com/vuepress/ecosystem/commit/af74517a3212f2137366eab115e25134240d8fe7))
- **plugin-media:** keep CSS size values in useSize ([#1285](https://github.com/vuepress/ecosystem/issues/1285)) ([4166b72](https://github.com/vuepress/ecosystem/commit/4166b72870a50f12557b14f39c2a30bc7a15be58))
- **plugin-media:** keep URLs with a protocol unchanged ([#1306](https://github.com/vuepress/ecosystem/issues/1306)) ([c9c1e9c](https://github.com/vuepress/ecosystem/commit/c9c1e9c8db509f993b3633bbfa44d9d79b584e14))
- **plugin-media:** resolve every ArtPlayer poster against the base ([#1294](https://github.com/vuepress/ecosystem/issues/1294)) ([18acd59](https://github.com/vuepress/ecosystem/commit/18acd598387dfe770f29f3666b91ff0eb5d4cf11))
- **plugin-media:** resolve the ArtPlayer poster from the site base ([#1286](https://github.com/vuepress/ecosystem/issues/1286)) ([cc484fc](https://github.com/vuepress/ecosystem/commit/cc484fc537f16f310cbf825d1c3f2578f5dfef1c))

### Tests

- **plugin-media:** cover the plugin-level poster ([#1308](https://github.com/vuepress/ecosystem/issues/1308)) ([38d61ba](https://github.com/vuepress/ecosystem/commit/38d61ba3d9667083ff54c5a2d9ba0413d1d36577))

## [2.0.0-rc.142](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.141...v2.0.0-rc.142) (2026-11-26)

**Note:** Version bump only for package @vuepress/plugin-media

## [2.0.0-rc.139](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.138...v2.0.0-rc.139) (2026-11-21)

**Note:** Version bump only for package @vuepress/plugin-media

## [2.0.0-rc.138](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.137...v2.0.0-rc.138) (2026-11-13)

### ✨ Features

- support rspack bundler and upgrade dependencies ([#1100](https://github.com/vuepress/ecosystem/issues/1100)) ([73269fc](https://github.com/vuepress/ecosystem/commit/73269fc84d3373a21298215eb59958bcaf9f3d80))

### 🐛 Bug Fixes

- **plugin-media:** do not resolve the optional artplayer peer when it is absent ([#1003](https://github.com/vuepress/ecosystem/issues/1003)) ([d5e09ff](https://github.com/vuepress/ecosystem/commit/d5e09ffe943e0cf1eef4e8222da6b77b7f2b6eb6))

### Tests

- **plugin-media:** add unit tests ([#960](https://github.com/vuepress/ecosystem/issues/960)) ([dbd1d1c](https://github.com/vuepress/ecosystem/commit/dbd1d1c2136403a619da1113831a532d8617ff21))

### Build System

- bump deps ([#1022](https://github.com/vuepress/ecosystem/issues/1022)) ([baa6590](https://github.com/vuepress/ecosystem/commit/baa659098060469900be48ea471583a002173f21))
- bump deps ([#1041](https://github.com/vuepress/ecosystem/issues/1041)) ([8a511ce](https://github.com/vuepress/ecosystem/commit/8a511ce43fed3e4945105267616c4a3a71491f5f))
- bump non-major dependencies ([#1086](https://github.com/vuepress/ecosystem/issues/1086)) ([610d109](https://github.com/vuepress/ecosystem/commit/610d109648def86c7208ce8831b9f7f54b540d2b))
- bump peer dependency ranges ([#1091](https://github.com/vuepress/ecosystem/issues/1091)) ([a9b4827](https://github.com/vuepress/ecosystem/commit/a9b48273679f299524734be1552cff1d43bed1a6))

# [2.0.0-rc.137](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.136...v2.0.0-rc.137) (2026-09-28)

### Bug Fixes

- **deps:** update videojs to v10.0.0-rc.3 ([#888](https://github.com/vuepress/ecosystem/issues/888)) ([5189a27](https://github.com/vuepress/ecosystem/commit/5189a2778c61427ecc10eb26cd7421516babcdf2))
- **deps:** update videojs to v10.0.0-rc.4 ([#917](https://github.com/vuepress/ecosystem/issues/917)) ([c056dff](https://github.com/vuepress/ecosystem/commit/c056dff493cb4a4a4ceb935b9c7f225be140492f))

# [2.0.0-rc.136](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.135...v2.0.0-rc.136) (2026-09-25)

### Bug Fixes

- **plugin-media:** use dashjs v5 named exports ([d400ea1](https://github.com/vuepress/ecosystem/commit/d400ea15b37130dd513cd8f3a743adf557ce31a3))

### Features

- **plugin-media:** add link syntax and reverse boolean props ([#873](https://github.com/vuepress/ecosystem/issues/873)) ([b094734](https://github.com/vuepress/ecosystem/commit/b09473423ea3797416b3c12e10ab043b5cc91dd7))

# [2.0.0-rc.135](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.134...v2.0.0-rc.135) (2026-09-24)

### Features

- add plugin-media ([#470](https://github.com/vuepress/ecosystem/issues/470)) ([69579f2](https://github.com/vuepress/ecosystem/commit/69579f233edc1d40f25cb837c6ae89cd6fac998c))
