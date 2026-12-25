# Change Log

All notable changes to this project will be documented in this file. See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [2.0.0-rc.145](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.144...v2.0.0-rc.145) (2026-12-16)

### ✨ Features

- **helper:** add createLimiter concurrency utility ([#1660](https://github.com/vuepress/ecosystem/issues/1660)) ([0b6bb66](https://github.com/vuepress/ecosystem/commit/0b6bb66c37af8ed64ac1decc1c816a96ef402112))

### 🐛 Bug Fixes

- **plugin-git:** complete locales, exports and vars ([#1631](https://github.com/vuepress/ecosystem/issues/1631)) ([c19046f](https://github.com/vuepress/ecosystem/commit/c19046f9e5fd315159d4d2327ff5bc59b8e59f70))
- **plugin-git:** harden changelog parsing and rendering ([#1629](https://github.com/vuepress/ecosystem/issues/1629)) ([943b0f0](https://github.com/vuepress/ecosystem/commit/943b0f074929b8dcfaf742ec38de4fd6fdfc393f))
- **plugin-git:** respect frontmatter feature flags ([#1627](https://github.com/vuepress/ecosystem/issues/1627)) ([0cf5aea](https://github.com/vuepress/ecosystem/commit/0cf5aea93273c9457f0f3d12b978273359efe7c9))
- **plugin-git:** warn when transformContributors is used ([#1655](https://github.com/vuepress/ecosystem/issues/1655)) ([752c040](https://github.com/vuepress/ecosystem/commit/752c040aad8bc4bdb972324d849627a77b5f8d5a))

### 🚀 Performance Improvements

- **plugin-git:** avoid full git history for update time only ([#1630](https://github.com/vuepress/ecosystem/issues/1630)) ([9172829](https://github.com/vuepress/ecosystem/commit/9172829750f93f0a6c1481afc13eed070c900791))

### Documentation

- **plugin-git:** complete bilingual JSDoc ([#1681](https://github.com/vuepress/ecosystem/issues/1681)) ([02e6d20](https://github.com/vuepress/ecosystem/commit/02e6d2023cd68d3ea9d43b3c1708fc1a7eec7c34))

### Styles

- **plugin-git:** fix formatting ([#1782](https://github.com/vuepress/ecosystem/issues/1782)) ([10c7fb5](https://github.com/vuepress/ecosystem/commit/10c7fb51346912ab6aa8e46f8e2cd9d0343d54da))

### Miscellaneous Chores

- upgrade dependencies ([#1747](https://github.com/vuepress/ecosystem/issues/1747)) ([3a87613](https://github.com/vuepress/ecosystem/commit/3a87613a2d1d5c5b9326699037c48559eee0bf9a))

### Code Refactoring

- **plugin-git:** remove unused digestSHA256 helper ([#1657](https://github.com/vuepress/ecosystem/issues/1657)) ([e23cdce](https://github.com/vuepress/ecosystem/commit/e23cdcee6bba2655b51f3395caaef5ce57e4b8a7))
- **plugin-git:** rename useGitLocale composable file ([#1633](https://github.com/vuepress/ecosystem/issues/1633)) ([3167b64](https://github.com/vuepress/ecosystem/commit/3167b64345a0d49964a85e569e90bc3bd96e8bff))
- **plugin-git:** reuse createLimiter from helper ([#1663](https://github.com/vuepress/ecosystem/issues/1663)) ([6453a10](https://github.com/vuepress/ecosystem/commit/6453a10ef425618ca1176874cb8862e2cea10832))

### Build System

- **plugin-git:** enable isolated declarations ([#1635](https://github.com/vuepress/ecosystem/issues/1635)) ([9b9a304](https://github.com/vuepress/ecosystem/commit/9b9a3042035c02f0a93d33fe37f0365ec1f2a6b2))

## [2.0.0-rc.144](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.143...v2.0.0-rc.144) (2026-12-08)

### 🐛 Bug Fixes

- **plugin-git:** align changelog item icons with the text direction ([#1470](https://github.com/vuepress/ecosystem/issues/1470)) ([8eff8ca](https://github.com/vuepress/ecosystem/commit/8eff8ca3be6d11567dac4e4f85eb11793e352c35))
- **plugin-git:** avoid mutating the contributors options ([#1475](https://github.com/vuepress/ecosystem/issues/1475)) ([a8d8caf](https://github.com/vuepress/ecosystem/commit/a8d8cafeabf2ad7ced4595c5ffe589251c1513fd))
- **plugin-git:** correct contributor resolution and noreply merging ([#1476](https://github.com/vuepress/ecosystem/issues/1476)) ([38c4c6e](https://github.com/vuepress/ecosystem/commit/38c4c6ed7a54499a88f921ac59c1674a5962a578))
- **plugin-git:** keep code spans out of issue links ([#1471](https://github.com/vuepress/ecosystem/issues/1471)) ([a4eb253](https://github.com/vuepress/ecosystem/commit/a4eb253139521083bb62319fad770d87fc293547))
- **plugin-git:** use the md5 gravatar hash of the email ([#1490](https://github.com/vuepress/ecosystem/issues/1490)) ([3e26858](https://github.com/vuepress/ecosystem/commit/3e268587b76d5ed8a50e09cf9d132e91835125b7))

### 🚀 Performance Improvements

- **plugin-git:** reduce git process overhead during build ([#1474](https://github.com/vuepress/ecosystem/issues/1474)) ([190993e](https://github.com/vuepress/ecosystem/commit/190993e01c9a86c3428a81366ef7912b5757736f))

## [2.0.0-rc.143](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.142...v2.0.0-rc.143) (2026-12-04)

### 🐛 Bug Fixes

- **plugin-git:** keep existing links and make header accessible ([#1284](https://github.com/vuepress/ecosystem/issues/1284)) ([453e8aa](https://github.com/vuepress/ecosystem/commit/453e8aaa63b123799f303db695ce51470fb317da))
- point package homepages at existing docs pages ([#1197](https://github.com/vuepress/ecosystem/issues/1197)) ([cb15afc](https://github.com/vuepress/ecosystem/commit/cb15afc8968df5e48e0b8e385d25fe85b41d6c26))

## [2.0.0-rc.142](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.141...v2.0.0-rc.142) (2026-11-26)

**Note:** Version bump only for package @vuepress/plugin-git

## [2.0.0-rc.139](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.138...v2.0.0-rc.139) (2026-11-21)

**Note:** Version bump only for package @vuepress/plugin-git

## [2.0.0-rc.138](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.137...v2.0.0-rc.138) (2026-11-13)

### Tests

- **plugin-git:** add unit tests ([#949](https://github.com/vuepress/ecosystem/issues/949)) ([89be75e](https://github.com/vuepress/ecosystem/commit/89be75e6493bd5632d11bde74e9f7791633718cb))

### Build System

- bump deps ([#1041](https://github.com/vuepress/ecosystem/issues/1041)) ([8a511ce](https://github.com/vuepress/ecosystem/commit/8a511ce43fed3e4945105267616c4a3a71491f5f))

# [2.0.0-rc.137](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.136...v2.0.0-rc.137) (2026-09-28)

### Features

- complete locale data for every plugin ([#918](https://github.com/vuepress/ecosystem/issues/918)) ([d876f56](https://github.com/vuepress/ecosystem/commit/d876f560f81ec5abf687116f672b16f66cb9f787))

# [2.0.0-rc.135](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.134...v2.0.0-rc.135) (2026-09-24)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.134](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.133...v2.0.0-rc.134) (2026-09-07)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.132](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.131...v2.0.0-rc.132) (2026-07-10)

### Bug Fixes

- **plugin-git:** follow symlinks and allow outer file reference ([#690](https://github.com/vuepress/ecosystem/issues/690)) ([6413927](https://github.com/vuepress/ecosystem/commit/6413927aa5168f9774af69df3bdd9dde6c9a9808))

# [2.0.0-rc.131](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.130...v2.0.0-rc.131) (2026-07-01)

### Bug Fixes

- **plugin-git:** support submodule ([#621](https://github.com/vuepress/ecosystem/issues/621)) ([aea56bb](https://github.com/vuepress/ecosystem/commit/aea56bbdf3ad870432986fbde2a449ff82ce2d3b))

# [2.0.0-rc.130](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.129...v2.0.0-rc.130) (2026-05-14)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.128](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.127...v2.0.0-rc.128) (2026-04-02)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.127](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.126...v2.0.0-rc.127) (2026-03-31)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.126](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.125...v2.0.0-rc.126) (2026-03-26)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.125](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.124...v2.0.0-rc.125) (2026-03-06)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.124](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.123...v2.0.0-rc.124) (2026-03-02)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.123](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.122...v2.0.0-rc.123) (2026-02-12)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.122](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.121...v2.0.0-rc.122) (2026-02-01)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.121](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.120...v2.0.0-rc.121) (2025-12-13)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.120](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.119...v2.0.0-rc.120) (2025-11-28)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.118](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.117...v2.0.0-rc.118) (2025-10-31)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.116](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.115...v2.0.0-rc.116) (2025-10-30)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.115](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.114...v2.0.0-rc.115) (2025-10-20)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.114](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.113...v2.0.0-rc.114) (2025-10-15)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.113](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.112...v2.0.0-rc.113) (2025-10-15)

### Bug Fixes

- **plugin-git:** revert breaking changes in refactor ([b3d6681](https://github.com/vuepress/ecosystem/commit/b3d66819d34eae577e6ce74f34f12478d492d991))

# [2.0.0-rc.112](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.111...v2.0.0-rc.112) (2025-07-09)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.111](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.110...v2.0.0-rc.111) (2025-07-09)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.110](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.109...v2.0.0-rc.110) (2025-06-19)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.109](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.108...v2.0.0-rc.109) (2025-06-17)

### Bug Fixes

- **plugin-git:** fix locale format ([#537](https://github.com/vuepress/ecosystem/issues/537)) ([cc2132e](https://github.com/vuepress/ecosystem/commit/cc2132e51973b60cafc18883b993cb6693f12a67))

# [2.0.0-rc.108](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.107...v2.0.0-rc.108) (2025-06-04)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.107](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.106...v2.0.0-rc.107) (2025-06-04)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.106](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.105...v2.0.0-rc.106) (2025-05-26)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.105](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.104...v2.0.0-rc.105) (2025-05-16)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.104](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.103...v2.0.0-rc.104) (2025-05-13)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.103](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.102...v2.0.0-rc.103) (2025-05-08)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.102](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.101...v2.0.0-rc.102) (2025-05-07)

### Bug Fixes

- **plugin-git:** fix issues where the plugin is not enabled ([97a54ce](https://github.com/vuepress/ecosystem/commit/97a54ce485a2553bfa68423470560fd2e8cba42c))

# [2.0.0-rc.99](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.98...v2.0.0-rc.99) (2025-05-01)

### Bug Fixes

- **plugin-git:** fix commit body parsing and remove execa ([#447](https://github.com/vuepress/ecosystem/issues/447)) ([df92ae2](https://github.com/vuepress/ecosystem/commit/df92ae25758e52502f86f121fac0d8226131c8fa))

# [2.0.0-rc.98](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.97...v2.0.0-rc.98) (2025-04-28)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.97](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.96...v2.0.0-rc.97) (2025-04-28)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.96](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.95...v2.0.0-rc.96) (2025-04-16)

### Features

- **plugin-git:** sanitize commit messages ([#436](https://github.com/vuepress/ecosystem/issues/436)) ([b00e290](https://github.com/vuepress/ecosystem/commit/b00e2902cdfbafc51530d2ac3025f38d081cb8cd))

# [2.0.0-rc.95](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.94...v2.0.0-rc.95) (2025-04-14)

### Bug Fixes

- **plugin-git:** avoid innerHTML with unsafe commit message ([7141fac](https://github.com/vuepress/ecosystem/commit/7141fac80d9bf71f375a0ae8b628361aa4ef5351))

# [2.0.0-rc.94](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.93...v2.0.0-rc.94) (2025-04-12)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.93](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.92...v2.0.0-rc.93) (2025-04-12)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.92](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.91...v2.0.0-rc.92) (2025-04-09)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.91](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.90...v2.0.0-rc.91) (2025-04-01)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.90](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.89...v2.0.0-rc.90) (2025-03-28)

### Features

- **plugin-git:** add support to find git contributor by email ([#412](https://github.com/vuepress/ecosystem/issues/412)) ([7dd5351](https://github.com/vuepress/ecosystem/commit/7dd53519ac5c0653c50a836219d633c5da14a931))
- **plugin-git:** improve plugin style ([bfe9a20](https://github.com/vuepress/ecosystem/commit/bfe9a204c4175413007ae5620a46d8be36093e87))

# [2.0.0-rc.88](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.87...v2.0.0-rc.88) (2025-03-26)

### Features

- **plugin-git:** improve contributor a11y and styles ([f7ef750](https://github.com/vuepress/ecosystem/commit/f7ef7501e3d0d44db91694c34e8d5365e6485010))

# [2.0.0-rc.87](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.86...v2.0.0-rc.87) (2025-03-23)

### Bug Fixes

- **plugin-git:** fix define options ([d8f7441](https://github.com/vuepress/ecosystem/commit/d8f7441af649ab79be3f24838c58d225f2d3f42d))

### Features

- **plugin-git:** improve composables and add docs ([#409](https://github.com/vuepress/ecosystem/issues/409)) ([63eb850](https://github.com/vuepress/ecosystem/commit/63eb85083e49e3b4521241c808763ad9cbf0e30d))

# [2.0.0-rc.86](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.85...v2.0.0-rc.86) (2025-03-23)

### Bug Fixes

- **plugin-git:** fix composable issues ([defe05a](https://github.com/vuepress/ecosystem/commit/defe05a9bca30c3141403408fe44d48eeeb39553))

### Features

- **create-vuepress:** handle versions automatically, close [#407](https://github.com/vuepress/ecosystem/issues/407) ([dd02f6b](https://github.com/vuepress/ecosystem/commit/dd02f6b650742f9597d533af2658483d8f5905ed))
- **plugin-git:** improve tree shaking ([#406](https://github.com/vuepress/ecosystem/issues/406)) ([6d153d4](https://github.com/vuepress/ecosystem/commit/6d153d4c34ce48653d015833e81f51a75c8a5db1))

# [2.0.0-rc.85](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.84...v2.0.0-rc.85) (2025-03-17)

### Features

- **plugin-git:** improve contributors info parsing ([#405](https://github.com/vuepress/ecosystem/issues/405)) ([25fc2c3](https://github.com/vuepress/ecosystem/commit/25fc2c37fa767925ac57e41fa6ac2247d3da152d))

# [2.0.0-rc.84](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.83...v2.0.0-rc.84) (2025-03-11)

### Features

- **plugin-git:** prefer `<time>` tag with time ([#404](https://github.com/vuepress/ecosystem/issues/404)) ([adbf7d1](https://github.com/vuepress/ecosystem/commit/adbf7d14f0875a281ddaecae4206cd04b40fe9ed))

# [2.0.0-rc.83](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.82...v2.0.0-rc.83) (2025-03-11)

### Bug Fixes

- **plugin-git:** fix changelog toggle ([5332efe](https://github.com/vuepress/ecosystem/commit/5332efe7e139656b825a0f10bba4dee63c9f0a11))

### Features

- **plugin-git:** add composables ([#398](https://github.com/vuepress/ecosystem/issues/398)) ([9928363](https://github.com/vuepress/ecosystem/commit/9928363f66f421cef24c4cbe9054286ef8ab3c43))

# [2.0.0-rc.82](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.81...v2.0.0-rc.82) (2025-03-06)

### Features

- **plugin-git:** export global component, close [#389](https://github.com/vuepress/ecosystem/issues/389) ([#391](https://github.com/vuepress/ecosystem/issues/391)) ([acd1493](https://github.com/vuepress/ecosystem/commit/acd1493fa0fb6088a191d1713289b6ec9f3d818f))

# [2.0.0-rc.81](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.80...v2.0.0-rc.81) (2025-03-04)

### Features

- **plugin-git:** add built-in component `<Contributors/>` `<Changelog/>`, close [#375](https://github.com/vuepress/ecosystem/issues/375) ([#384](https://github.com/vuepress/ecosystem/issues/384)) ([56cece7](https://github.com/vuepress/ecosystem/commit/56cece7f085b761724a3a338a0237a22dde92bb4))

# [2.0.0-rc.79](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.78...v2.0.0-rc.79) (2025-02-23)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.68](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.67...v2.0.0-rc.68) (2024-12-27)

### Features

- **plugin-git:** improve contributors sorting ([#309](https://github.com/vuepress/ecosystem/issues/309)) ([4fdde2c](https://github.com/vuepress/ecosystem/commit/4fdde2cca2c89344d692ebad7a806a48959a3d46))

# [2.0.0-rc.66](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.65...v2.0.0-rc.66) (2024-12-13)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.62](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.61...v2.0.0-rc.62) (2024-12-06)

### Features

- **plugin-git:** improve commits parsing and optimize plugins ([#292](https://github.com/vuepress/ecosystem/issues/292)) ([a0241c4](https://github.com/vuepress/ecosystem/commit/a0241c4292fc7580c2a5a755d44d7f5df0050e54))

# [2.0.0-rc.60](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.58...v2.0.0-rc.60) (2024-11-06)

### Features

- **plugin-git:** add collect of co-authors ([#285](https://github.com/vuepress/ecosystem/issues/285)) ([448d845](https://github.com/vuepress/ecosystem/commit/448d845bc17fefc8943be7103cca653c256fb7fb))
- **plugin-git:** improve performance and tweaks options ([#287](https://github.com/vuepress/ecosystem/issues/287)) ([51b793b](https://github.com/vuepress/ecosystem/commit/51b793bd38007a806c25a4261d09f36985b16aa7))
- **plugin-git:** support changelog and improve performance ([#283](https://github.com/vuepress/ecosystem/issues/283)) ([b526b8c](https://github.com/vuepress/ecosystem/commit/b526b8c330e77589d688758cf03d8ded6d9b1d29))

# [2.0.0-rc.56](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.55...v2.0.0-rc.56) (2024-10-21)

### Features

- bump deps and avoid using [@import](https://github.com/import) ([#276](https://github.com/vuepress/ecosystem/issues/276)) ([1e57813](https://github.com/vuepress/ecosystem/commit/1e57813485998670eb2e0c8ba6edb8775475bc51))

# [2.0.0-rc.54](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.53...v2.0.0-rc.54) (2024-10-10)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.52](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.51...v2.0.0-rc.52) (2024-09-30)

### Features

- use rollup to bundle files ([#267](https://github.com/vuepress/ecosystem/issues/267)) ([164252d](https://github.com/vuepress/ecosystem/commit/164252d350b73a9d6d7cbe0e713be4ee2be47c08))

# [2.0.0-rc.44](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.43...v2.0.0-rc.44) (2024-09-18)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.43](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.42...v2.0.0-rc.43) (2024-09-12)

### Features

- **plugin-git:** add `transformContributors` options ([d431dc4](https://github.com/vuepress/ecosystem/commit/d431dc460df18b386dbff9edff27374618edf150))

# [2.0.0-rc.42](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.41...v2.0.0-rc.42) (2024-08-22)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.38](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.37...v2.0.0-rc.38) (2024-07-13)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.37](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.36...v2.0.0-rc.37) (2024-06-21)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.36](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.35...v2.0.0-rc.36) (2024-06-18)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.34](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.33...v2.0.0-rc.34) (2024-06-04)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.33](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.32...v2.0.0-rc.33) (2024-05-30)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.31](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.30...v2.0.0-rc.31) (2024-05-27)

### Features

- support vuepress2 rc12 ([#156](https://github.com/vuepress/ecosystem/issues/156)) ([6a5b916](https://github.com/vuepress/ecosystem/commit/6a5b9161eb74eb44e40111257fdf11a616f5ee91))

# [2.0.0-rc.30](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.29...v2.0.0-rc.30) (2024-05-16)

### Features

- update to latest vuepress rc ([#144](https://github.com/vuepress/ecosystem/issues/144)) ([129d05d](https://github.com/vuepress/ecosystem/commit/129d05d6d6da0565a7b443f5d2265d27a4d40893))

# [2.0.0-rc.22](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.21...v2.0.0-rc.22) (2024-04-01)

### Bug Fixes

- **plugin-git:** add the --follow parameter to the git log command ([#98](https://github.com/vuepress/ecosystem/issues/98)) ([bbe3222](https://github.com/vuepress/ecosystem/commit/bbe3222ec2f633257f7663d3225d11a354e289b1))

### Features

- **plugin-git:** do not pass unneeded data to client ([520a3b6](https://github.com/vuepress/ecosystem/commit/520a3b6bc508f5103b80950ae48538676c6f996a))

# [2.0.0-rc.21](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.20...v2.0.0-rc.21) (2024-03-25)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.15](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.14...v2.0.0-rc.15) (2024-02-19)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.12](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.11...v2.0.0-rc.12) (2024-02-06)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.11](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.10...v2.0.0-rc.11) (2024-02-05)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.10](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.9...v2.0.0-rc.10) (2024-02-05)

### Features

- compatible with visual routes ([#57](https://github.com/vuepress/ecosystem/issues/57)) ([f1281be](https://github.com/vuepress/ecosystem/commit/f1281be141b9a5cb71d80048a2042b669cd4823e))

# [2.0.0-rc.7](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.6...v2.0.0-rc.7) (2024-02-02)

**Note:** Version bump only for package @vuepress/plugin-git

# [2.0.0-rc.3](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.2...v2.0.0-rc.3) (2024-01-31)

**Note:** Version bump only for package @vuepress/plugin-git

# 2.0.0-rc.1 (2024-01-26)

### Features

- bump to vp2rc1 and declare vuepress as peer ([af4f00b](https://github.com/vuepress/ecosystem/commit/af4f00b24dc64dfd3ec5f45053e78fdcf147da61))
