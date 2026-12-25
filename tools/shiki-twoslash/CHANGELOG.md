# Change Log

All notable changes to this project will be documented in this file. See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [2.0.0-rc.145](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.144...v2.0.0-rc.145) (2026-12-16)

### ⚠ BREAKING CHANGES

- **highlighter-helper:** prefix code block CSS classes and color variables ([#1602](https://github.com/vuepress/ecosystem/issues/1602))

### ✨ Features

- **highlighter-helper:** prefix code block CSS classes and color variables ([#1602](https://github.com/vuepress/ecosystem/issues/1602)) ([cc1c26b](https://github.com/vuepress/ecosystem/commit/cc1c26bc90b608b1a30f5a676b96436104b52560))

### 🐛 Bug Fixes

- **highlighter-helper, search-helper, shiki-twoslash:** correct style declarations ([#1585](https://github.com/vuepress/ecosystem/issues/1585)) ([a48f574](https://github.com/vuepress/ecosystem/commit/a48f574f588c29f82e15375b3e18fb8baa6e1ffe))
- **plugin-shiki:** keep v-pre for blocks twoslash skips ([#1574](https://github.com/vuepress/ecosystem/issues/1574)) ([6ddf46a](https://github.com/vuepress/ecosystem/commit/6ddf46abca0ffef23c0e90b661a2e8e030a17ffa))

### Documentation

- add missing JSDoc comments to tool packages ([#1584](https://github.com/vuepress/ecosystem/issues/1584)) ([64143c4](https://github.com/vuepress/ecosystem/commit/64143c46e07c0b722c2c782bfded6ed82b4d1e56))
- **tools:** complete bilingual JSDoc for public APIs ([#1706](https://github.com/vuepress/ecosystem/issues/1706)) ([964caad](https://github.com/vuepress/ecosystem/commit/964caad061c1a04a068ed9a283a1c1f72b8c348b))

### Miscellaneous Chores

- upgrade dependencies ([#1747](https://github.com/vuepress/ecosystem/issues/1747)) ([3a87613](https://github.com/vuepress/ecosystem/commit/3a87613a2d1d5c5b9326699037c48559eee0bf9a))

## [2.0.0-rc.144](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.143...v2.0.0-rc.144) (2026-12-08)

### 🐛 Bug Fixes

- keep code content LTR on RTL pages ([#1353](https://github.com/vuepress/ecosystem/issues/1353)) ([df64585](https://github.com/vuepress/ecosystem/commit/df64585448f62ade3231819c095c8803b309f48c))
- **plugin-shiki:** dedupe style import and fix twoslash cleanup transformer ([#1402](https://github.com/vuepress/ecosystem/issues/1402)) ([23162b6](https://github.com/vuepress/ecosystem/commit/23162b61262567d7b1a6b8271fd6595e94dc7ed0))
- **shiki-twoslash:** key types cache by language and options ([#1331](https://github.com/vuepress/ecosystem/issues/1331)) ([1b0bdad](https://github.com/vuepress/ecosystem/commit/1b0bdaded3e0baf2ad838150da85e4f64ec99a55))
- **shiki-twoslash:** let user paths override tsconfig paths ([#1329](https://github.com/vuepress/ecosystem/issues/1329)) ([8863ef0](https://github.com/vuepress/ecosystem/commit/8863ef03ea45ea2244699a69fe7233880ef94561))
- **shiki-twoslash:** support jsonc and extends in tsconfig ([#1334](https://github.com/vuepress/ecosystem/issues/1334)) ([64402ae](https://github.com/vuepress/ecosystem/commit/64402ae748ce8ed4e33bfc6bdc04bfafb872b824))

### Miscellaneous Chores

- **shiki-twoslash:** remove duplicate vue dev dependency ([#1347](https://github.com/vuepress/ecosystem/issues/1347)) ([e78b3e7](https://github.com/vuepress/ecosystem/commit/e78b3e792a664214a8a3734e4a276c683c98aae2))

## [2.0.0-rc.143](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.142...v2.0.0-rc.143) (2026-12-04)

### ✨ Features

- **shiki-twoslash:** style warning-level diagnostics ([#1313](https://github.com/vuepress/ecosystem/issues/1313)) ([b26c134](https://github.com/vuepress/ecosystem/commit/b26c134689fa87e94d3e225c58606797b41950ef))

### 🐛 Bug Fixes

- point package homepages at existing docs pages ([#1197](https://github.com/vuepress/ecosystem/issues/1197)) ([cb15afc](https://github.com/vuepress/ecosystem/commit/cb15afc8968df5e48e0b8e385d25fe85b41d6c26))
- **shiki-twoslash:** recompute poppers when switching code tabs ([#1303](https://github.com/vuepress/ecosystem/issues/1303)) ([fe892cc](https://github.com/vuepress/ecosystem/commit/fe892cc8c429991366a66edff2ae8c42b06194cf))
- **shiki-twoslash:** restore popup code block styles ([#1304](https://github.com/vuepress/ecosystem/issues/1304)) ([799fc35](https://github.com/vuepress/ecosystem/commit/799fc356f30aa12177fd9eb5ac76520df681dfb7))
- **shiki-twoslash:** use logical properties for RTL support ([#1314](https://github.com/vuepress/ecosystem/issues/1314)) ([cda623b](https://github.com/vuepress/ecosystem/commit/cda623b7461c19f4f7fceb49091bea5d3cdb1287))

### Documentation

- add pages for the helper tool packages ([#1198](https://github.com/vuepress/ecosystem/issues/1198)) ([cc34be7](https://github.com/vuepress/ecosystem/commit/cc34be7d7ced01bcbd255b36b0db580e94ae4c18))

### Miscellaneous Chores

- clean up dead config and package metadata ([#1257](https://github.com/vuepress/ecosystem/issues/1257)) ([db17008](https://github.com/vuepress/ecosystem/commit/db170088bd81297a44f762a049e37e17b819bd79))
- **shiki-twoslash:** drop unused --twoslash-jsdoc-color ([#1311](https://github.com/vuepress/ecosystem/issues/1311)) ([b71a1e0](https://github.com/vuepress/ecosystem/commit/b71a1e07468c274c3d1a6d809c2adaf3b331a354))

### Code Refactoring

- **plugin-markdown-tab:** notify code tab switches with an event ([#1316](https://github.com/vuepress/ecosystem/issues/1316)) ([1f6a314](https://github.com/vuepress/ecosystem/commit/1f6a3149972d5954ca841489024b9794736d7300))
- **shiki-twoslash:** dedupe completion icon color rule ([#1312](https://github.com/vuepress/ecosystem/issues/1312)) ([df7e0cc](https://github.com/vuepress/ecosystem/commit/df7e0cc1b65b0afd67ebfeb3c81d1d7de35c3ac3))

## [2.0.0-rc.142](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.141...v2.0.0-rc.142) (2026-11-26)

### Miscellaneous Chores

- **deps:** update oxc ([#1154](https://github.com/vuepress/ecosystem/issues/1154)) ([9212c8b](https://github.com/vuepress/ecosystem/commit/9212c8ba669622578fd08c522c95a049c21f9e65))

## [2.0.0-rc.139](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.138...v2.0.0-rc.139) (2026-11-21)

### Build System

- bump deps ([#1120](https://github.com/vuepress/ecosystem/issues/1120)) ([4ec9a70](https://github.com/vuepress/ecosystem/commit/4ec9a7011bec2a534af16a94052700245dae856c))

## [2.0.0-rc.138](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.137...v2.0.0-rc.138) (2026-11-13)

### 🐛 Bug Fixes

- **shiki-twoslash:** fix classname ([9353669](https://github.com/vuepress/ecosystem/commit/9353669323424fa8a5d732ec7d728ddbe5741d94))

### Tests

- **shiki-twoslash:** add unit tests ([#994](https://github.com/vuepress/ecosystem/issues/994)) ([8d54238](https://github.com/vuepress/ecosystem/commit/8d542380c96a4cd8bb89d602176bd82e4ff037de))

### Build System

- bump deps ([#1022](https://github.com/vuepress/ecosystem/issues/1022)) ([baa6590](https://github.com/vuepress/ecosystem/commit/baa659098060469900be48ea471583a002173f21))
- bump non-major dependencies ([#1086](https://github.com/vuepress/ecosystem/issues/1086)) ([610d109](https://github.com/vuepress/ecosystem/commit/610d109648def86c7208ce8831b9f7f54b540d2b))

# [2.0.0-rc.135](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.134...v2.0.0-rc.135) (2026-09-24)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.134](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.133...v2.0.0-rc.134) (2026-09-07)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.132](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.131...v2.0.0-rc.132) (2026-07-10)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.131](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.130...v2.0.0-rc.131) (2026-07-01)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.130](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.129...v2.0.0-rc.130) (2026-05-14)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.128](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.127...v2.0.0-rc.128) (2026-04-02)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.127](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.126...v2.0.0-rc.127) (2026-03-31)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.126](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.125...v2.0.0-rc.126) (2026-03-26)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.125](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.124...v2.0.0-rc.125) (2026-03-06)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.124](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.123...v2.0.0-rc.124) (2026-03-02)

### Features

- **plugin-shiki:** add transformerRemoveComments, info error level, leading whitespace, and twoslash scroll fix ([#619](https://github.com/vuepress/ecosystem/issues/619)) ([c488456](https://github.com/vuepress/ecosystem/commit/c48845633e52f2fb4c840d294ae7e9b987b71491))

# [2.0.0-rc.123](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.122...v2.0.0-rc.123) (2026-02-12)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.122](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.121...v2.0.0-rc.122) (2026-02-01)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.121](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.120...v2.0.0-rc.121) (2025-12-13)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.120](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.119...v2.0.0-rc.120) (2025-11-28)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.118](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.117...v2.0.0-rc.118) (2025-10-31)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.116](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.115...v2.0.0-rc.116) (2025-10-30)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.115](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.114...v2.0.0-rc.115) (2025-10-20)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.114](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.113...v2.0.0-rc.114) (2025-10-15)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.113](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.112...v2.0.0-rc.113) (2025-10-15)

### Bug Fixes

- fix ua detect issue ([5a49bd6](https://github.com/vuepress/ecosystem/commit/5a49bd6184696371739b1a5e32cdec908300b206))

# [2.0.0-rc.112](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.111...v2.0.0-rc.112) (2025-07-09)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.111](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.110...v2.0.0-rc.111) (2025-07-09)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.110](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.109...v2.0.0-rc.110) (2025-06-19)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.109](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.108...v2.0.0-rc.109) (2025-06-17)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.108](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.107...v2.0.0-rc.108) (2025-06-04)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.107](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.106...v2.0.0-rc.107) (2025-06-04)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.106](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.105...v2.0.0-rc.106) (2025-05-26)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.105](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.104...v2.0.0-rc.105) (2025-05-16)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.104](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.103...v2.0.0-rc.104) (2025-05-13)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.103](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.102...v2.0.0-rc.103) (2025-05-08)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.102](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.101...v2.0.0-rc.102) (2025-05-07)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.99](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.98...v2.0.0-rc.99) (2025-05-01)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.98](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.97...v2.0.0-rc.98) (2025-04-28)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.97](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.96...v2.0.0-rc.97) (2025-04-28)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.94](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.93...v2.0.0-rc.94) (2025-04-12)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.93](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.92...v2.0.0-rc.93) (2025-04-12)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.92](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.91...v2.0.0-rc.92) (2025-04-09)

### Bug Fixes

- **shiki-twoslash:** fix typo error ([#426](https://github.com/vuepress/ecosystem/issues/426)) ([67eee7d](https://github.com/vuepress/ecosystem/commit/67eee7dc649459c7907aa60045764235bdd4d564))

# [2.0.0-rc.91](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.90...v2.0.0-rc.91) (2025-04-01)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.90](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.89...v2.0.0-rc.90) (2025-03-28)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.86](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.85...v2.0.0-rc.86) (2025-03-23)

### Features

- **create-vuepress:** handle versions automatically, close [#407](https://github.com/vuepress/ecosystem/issues/407) ([dd02f6b](https://github.com/vuepress/ecosystem/commit/dd02f6b650742f9597d533af2658483d8f5905ed))

# [2.0.0-rc.85](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.84...v2.0.0-rc.85) (2025-03-17)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.83](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.82...v2.0.0-rc.83) (2025-03-11)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.82](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.81...v2.0.0-rc.82) (2025-03-06)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.81](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.80...v2.0.0-rc.81) (2025-03-04)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.80](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.79...v2.0.0-rc.80) (2025-02-24)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.79](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.78...v2.0.0-rc.79) (2025-02-23)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.78](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.77...v2.0.0-rc.78) (2025-02-17)

**Note:** Version bump only for package @vuepress/shiki-twoslash

# [2.0.0-rc.77](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.76...v2.0.0-rc.77) (2025-02-16)

### Performance Improvements

- improve shiki twoslash options ([#350](https://github.com/vuepress/ecosystem/issues/350)) ([d5aa2e3](https://github.com/vuepress/ecosystem/commit/d5aa2e345a69b7bd5855a85b25dc88cd0dbb3bcc))

# [2.0.0-rc.76](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.75...v2.0.0-rc.76) (2025-02-10)

### Features

- **plugin-shiki:** add built-in twoslash support ([#348](https://github.com/vuepress/ecosystem/issues/348)) ([e6f4c7c](https://github.com/vuepress/ecosystem/commit/e6f4c7cc90f49627836e3f9407c4e88d84e281de))
