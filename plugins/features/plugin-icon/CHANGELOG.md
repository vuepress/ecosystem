# Change Log

All notable changes to this project will be documented in this file. See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [2.0.0-rc.145](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.144...v2.0.0-rc.145) (2026-12-16)

### 🐛 Bug Fixes

- pass the app to hasGlobalComponent ([#1624](https://github.com/vuepress/ecosystem/issues/1624)) ([de0030d](https://github.com/vuepress/ecosystem/commit/de0030d3601d9d8daed9a3b97f8b8bb1132376ae))
- **plugin-icon:** escape the icon name in the generated component ([#1759](https://github.com/vuepress/ecosystem/issues/1759)) ([c95db52](https://github.com/vuepress/ecosystem/commit/c95db52524583bf7510b3ff7a7f20044ae0be394))
- **plugin-icon:** escape the names and links embedded into the generated client config ([#1735](https://github.com/vuepress/ecosystem/issues/1735)) ([373e040](https://github.com/vuepress/ecosystem/commit/373e0404bf001cb47da519b5058d6760665c0167))
- **plugin-icon:** filter the scanned elements and cache the icon probing ([#1738](https://github.com/vuepress/ecosystem/issues/1738)) ([431fa66](https://github.com/vuepress/ecosystem/commit/431fa66986307616286c2dd709f60423fe30798a))

### Documentation

- complete the bilingual JSDoc of the affected exports ([#1716](https://github.com/vuepress/ecosystem/issues/1716)) ([ec1c8fa](https://github.com/vuepress/ecosystem/commit/ec1c8fa88dcc8d9c9a39b5f7d8fa8d1a65e59b9c))
- **features:** complete bilingual JSDoc for public APIs ([#1713](https://github.com/vuepress/ecosystem/issues/1713)) ([b0b8523](https://github.com/vuepress/ecosystem/commit/b0b8523e7ff62ef2da0b13da2d22605502bd1e23))

### Miscellaneous Chores

- upgrade dependencies ([#1747](https://github.com/vuepress/ecosystem/issues/1747)) ([3a87613](https://github.com/vuepress/ecosystem/commit/3a87613a2d1d5c5b9326699037c48559eee0bf9a))

### Code Refactoring

- **plugin-icon:** resolve the options inside the plugin function ([#1752](https://github.com/vuepress/ecosystem/issues/1752)) ([971c05d](https://github.com/vuepress/ecosystem/commit/971c05d98def9da0801978fff039d54894d17976))

## [2.0.0-rc.144](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.143...v2.0.0-rc.144) (2026-12-08)

### 🐛 Bug Fixes

- **plugin-icon:** keep single letter icons in the node parser ([#1487](https://github.com/vuepress/ecosystem/issues/1487)) ([911db60](https://github.com/vuepress/ecosystem/commit/911db603776859ad42a9d6f0f0e8c707f1279d03))
- **plugin-icon:** parse fontawesome icon classes ([#1468](https://github.com/vuepress/ecosystem/issues/1468)) ([4695e70](https://github.com/vuepress/ecosystem/commit/4695e70a397086d1367cf40ad0f63f5668f4d57e))
- **plugin-icon:** set a valid aria-hidden on image icons ([#1484](https://github.com/vuepress/ecosystem/issues/1484)) ([8dfba76](https://github.com/vuepress/ecosystem/commit/8dfba76d3969fc7b02a02f0e454a7875380a759f))

### 🚀 Performance Improvements

- **plugin-icon:** parse each page content once in the offline mode ([#1465](https://github.com/vuepress/ecosystem/issues/1465)) ([fbe0378](https://github.com/vuepress/ecosystem/commit/fbe037885f752eed6e3eaa698d7a834a9c4a5140))

### Miscellaneous Chores

- **deps:** refresh dependency and lockfile versions ([#1399](https://github.com/vuepress/ecosystem/issues/1399)) ([316ebf8](https://github.com/vuepress/ecosystem/commit/316ebf83f0c0c81065d508d5fc597707b61deff7))

## [2.0.0-rc.143](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.142...v2.0.0-rc.143) (2026-12-04)

### Build System

- bump deps ([#1189](https://github.com/vuepress/ecosystem/issues/1189)) ([1f6809c](https://github.com/vuepress/ecosystem/commit/1f6809c1db3c664fbc4089a0aa1a521ba03d82dd))
- bump deps ([#1228](https://github.com/vuepress/ecosystem/issues/1228)) ([3489761](https://github.com/vuepress/ecosystem/commit/3489761ec096e13be505d06bae2a6ab0de737fcd))

## [2.0.0-rc.142](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.141...v2.0.0-rc.142) (2026-11-26)

### Build System

- **deps:** bump vuepress to 2.0.0-rc.33 and non-major dependencies ([#1155](https://github.com/vuepress/ecosystem/issues/1155)) ([56acc9b](https://github.com/vuepress/ecosystem/commit/56acc9b9764ca29d0eb6e185756f9304a72002ed))

## [2.0.0-rc.139](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.138...v2.0.0-rc.139) (2026-11-21)

### Build System

- bump deps ([#1120](https://github.com/vuepress/ecosystem/issues/1120)) ([4ec9a70](https://github.com/vuepress/ecosystem/commit/4ec9a7011bec2a534af16a94052700245dae856c))

## [2.0.0-rc.138](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.137...v2.0.0-rc.138) (2026-11-13)

### ✨ Features

- support rspack bundler and upgrade dependencies ([#1100](https://github.com/vuepress/ecosystem/issues/1100)) ([73269fc](https://github.com/vuepress/ecosystem/commit/73269fc84d3373a21298215eb59958bcaf9f3d80))

### 🐛 Bug Fixes

- **plugin-icon:** tighten the icon asset type and add unit tests ([#959](https://github.com/vuepress/ecosystem/issues/959)) ([769ead4](https://github.com/vuepress/ecosystem/commit/769ead44424b48ef94129bc580142fccd2ebc508))

### Build System

- bump deps ([#1022](https://github.com/vuepress/ecosystem/issues/1022)) ([baa6590](https://github.com/vuepress/ecosystem/commit/baa659098060469900be48ea471583a002173f21))
- bump deps ([#1041](https://github.com/vuepress/ecosystem/issues/1041)) ([8a511ce](https://github.com/vuepress/ecosystem/commit/8a511ce43fed3e4945105267616c4a3a71491f5f))
- bump deps ([#997](https://github.com/vuepress/ecosystem/issues/997)) ([ea624fd](https://github.com/vuepress/ecosystem/commit/ea624fd42d8890363d0f6f30001d5c24ad232137))
- bump non-major dependencies ([#1086](https://github.com/vuepress/ecosystem/issues/1086)) ([610d109](https://github.com/vuepress/ecosystem/commit/610d109648def86c7208ce8831b9f7f54b540d2b))
- bump peer dependency ranges ([#1091](https://github.com/vuepress/ecosystem/issues/1091)) ([a9b4827](https://github.com/vuepress/ecosystem/commit/a9b48273679f299524734be1552cff1d43bed1a6))

# [2.0.0-rc.137](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.136...v2.0.0-rc.137) (2026-09-28)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.136](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.135...v2.0.0-rc.136) (2026-09-25)

### Bug Fixes

- **plugin-icon:** resolve offline packages from the plugin ([#874](https://github.com/vuepress/ecosystem/issues/874)) ([34303cc](https://github.com/vuepress/ecosystem/commit/34303cc6eb1225022852e2f1d8b5daba9b5d891a))

# [2.0.0-rc.135](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.134...v2.0.0-rc.135) (2026-09-24)

### Features

- **plugin-icon:** bundle fontawesome locally ([#866](https://github.com/vuepress/ecosystem/issues/866)) ([4c22285](https://github.com/vuepress/ecosystem/commit/4c22285be394c0a61e288306bf20c301e5a2d99f))
- **plugin-icon:** bundle the icons locally ([#868](https://github.com/vuepress/ecosystem/issues/868)) ([3cb2111](https://github.com/vuepress/ecosystem/commit/3cb21116825b0c01d7e6f781cd3c1b2ab4f38e0f))

# [2.0.0-rc.134](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.133...v2.0.0-rc.134) (2026-09-07)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.132](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.131...v2.0.0-rc.132) (2026-07-10)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.131](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.130...v2.0.0-rc.131) (2026-07-01)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.130](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.129...v2.0.0-rc.130) (2026-05-14)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.128](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.127...v2.0.0-rc.128) (2026-04-02)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.127](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.126...v2.0.0-rc.127) (2026-03-31)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.126](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.125...v2.0.0-rc.126) (2026-03-26)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.125](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.124...v2.0.0-rc.125) (2026-03-06)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.124](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.123...v2.0.0-rc.124) (2026-03-02)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.123](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.122...v2.0.0-rc.123) (2026-02-12)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.122](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.121...v2.0.0-rc.122) (2026-02-01)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.121](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.120...v2.0.0-rc.121) (2025-12-13)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.120](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.119...v2.0.0-rc.120) (2025-11-28)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.118](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.117...v2.0.0-rc.118) (2025-10-31)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.117](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.116...v2.0.0-rc.117) (2025-10-30)

### Bug Fixes

- **plugin-icon:** fix import path in config file ([8885581](https://github.com/vuepress/ecosystem/commit/88855811ee2a2d01a63b2047f444597c77c8760a))

# [2.0.0-rc.116](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.115...v2.0.0-rc.116) (2025-10-30)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.115](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.114...v2.0.0-rc.115) (2025-10-20)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.114](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.113...v2.0.0-rc.114) (2025-10-15)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.113](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.112...v2.0.0-rc.113) (2025-10-15)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.112](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.111...v2.0.0-rc.112) (2025-07-09)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.111](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.110...v2.0.0-rc.111) (2025-07-09)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.110](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.109...v2.0.0-rc.110) (2025-06-19)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.109](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.108...v2.0.0-rc.109) (2025-06-17)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.108](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.107...v2.0.0-rc.108) (2025-06-04)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.107](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.106...v2.0.0-rc.107) (2025-06-04)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.106](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.105...v2.0.0-rc.106) (2025-05-26)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.105](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.104...v2.0.0-rc.105) (2025-05-16)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.104](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.103...v2.0.0-rc.104) (2025-05-13)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.103](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.102...v2.0.0-rc.103) (2025-05-08)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.102](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.101...v2.0.0-rc.102) (2025-05-07)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.101](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.100...v2.0.0-rc.101) (2025-05-01)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.99](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.98...v2.0.0-rc.99) (2025-05-01)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.98](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.97...v2.0.0-rc.98) (2025-04-28)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.97](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.96...v2.0.0-rc.97) (2025-04-28)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.94](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.93...v2.0.0-rc.94) (2025-04-12)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.93](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.92...v2.0.0-rc.93) (2025-04-12)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.92](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.91...v2.0.0-rc.92) (2025-04-09)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.91](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.90...v2.0.0-rc.91) (2025-04-01)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.90](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.89...v2.0.0-rc.90) (2025-03-28)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.88](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.87...v2.0.0-rc.88) (2025-03-26)

### Bug Fixes

- **plugin-icon:** fix iconfont icon size ([8a4625e](https://github.com/vuepress/ecosystem/commit/8a4625eefd4d0636fded567143382fdc65cc4a27))

# [2.0.0-rc.86](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.85...v2.0.0-rc.86) (2025-03-23)

### Features

- **create-vuepress:** handle versions automatically, close [#407](https://github.com/vuepress/ecosystem/issues/407) ([dd02f6b](https://github.com/vuepress/ecosystem/commit/dd02f6b650742f9597d533af2658483d8f5905ed))

# [2.0.0-rc.85](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.84...v2.0.0-rc.85) (2025-03-17)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.83](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.82...v2.0.0-rc.83) (2025-03-11)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.82](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.81...v2.0.0-rc.82) (2025-03-06)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.81](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.80...v2.0.0-rc.81) (2025-03-04)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.80](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.79...v2.0.0-rc.80) (2025-02-24)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.79](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.78...v2.0.0-rc.79) (2025-02-23)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.78](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.77...v2.0.0-rc.78) (2025-02-17)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.77](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.76...v2.0.0-rc.77) (2025-02-16)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.74](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.73...v2.0.0-rc.74) (2025-01-24)

### Bug Fixes

- **plugin-icon:** fix color prop not working ([1da0e31](https://github.com/vuepress/ecosystem/commit/1da0e31c4d306493fb7e7410ec9d63eb3a8980e5))

# [2.0.0-rc.73](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.72...v2.0.0-rc.73) (2025-01-16)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.72](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.71...v2.0.0-rc.72) (2025-01-16)

### Bug Fixes

- **plugin-icon:** fix fontawesome icon width ([f6cd0cd](https://github.com/vuepress/ecosystem/commit/f6cd0cd84e66200cd0c23a395f93b7f8c9198272))

# [2.0.0-rc.71](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.70...v2.0.0-rc.71) (2025-01-15)

### Features

- **plugin-icon:** add sizing prop for component ([f851b6a](https://github.com/vuepress/ecosystem/commit/f851b6a44cfcf62ee0b105e736d3713e0c390b7b))

# [2.0.0-rc.70](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.69...v2.0.0-rc.70) (2025-01-13)

### Bug Fixes

- **plugin-icon:** fix iconfont style ([f1e0fe8](https://github.com/vuepress/ecosystem/commit/f1e0fe898b08c45f4e639fc847659b0642b39e03))

### Features

- **plugin-icon:** support markdown syntax ([#338](https://github.com/vuepress/ecosystem/issues/338)) ([ba0dac3](https://github.com/vuepress/ecosystem/commit/ba0dac37f8c77c93caefd7c64c059c92ac59bdd3))

# [2.0.0-rc.69](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.68...v2.0.0-rc.69) (2025-01-07)

**Note:** Version bump only for package @vuepress/plugin-icon

# [2.0.0-rc.68](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.67...v2.0.0-rc.68) (2024-12-27)

### Features

- add plugin-icon ([#319](https://github.com/vuepress/ecosystem/issues/319)) ([09fec63](https://github.com/vuepress/ecosystem/commit/09fec63550331388137fabf95bc0d8f8525814fc))
