# Change Log

All notable changes to this project will be documented in this file. See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [2.0.0-rc.145](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.144...v2.0.0-rc.145) (2026-12-16)

### 🐛 Bug Fixes

- make markdown plugin options optional and merge markdown config ([#1802](https://github.com/vuepress/ecosystem/issues/1802)) ([6db80eb](https://github.com/vuepress/ecosystem/commit/6db80eb6149b6ec3fd47e501807cd4df193a888f))
- pass markdown env to inline renderers ([#1768](https://github.com/vuepress/ecosystem/issues/1768)) ([3472a85](https://github.com/vuepress/ecosystem/commit/3472a8530ca67724030719d1fb2be41cf88d9891))
- **plugin-markdown-tab:** keep tab_open tokens intact in code tabs ([#1792](https://github.com/vuepress/ecosystem/issues/1792)) ([e899fcd](https://github.com/vuepress/ecosystem/commit/e899fcd659b2da10d460553eeebb5fe4065a65b5))
- **plugin-markdown-tab:** keep tabs reactive to prop changes ([#1784](https://github.com/vuepress/ecosystem/issues/1784)) ([3fad742](https://github.com/vuepress/ecosystem/commit/3fad7424ee237efd22359dccb821078fd9ea489e))
- **plugin-markdown-tab:** scale code tab corner gradients and add color fallback ([#1801](https://github.com/vuepress/ecosystem/issues/1801)) ([1acb8c8](https://github.com/vuepress/ecosystem/commit/1acb8c88263a469a2da2c535856f076ef903bf0a))

### Documentation

- complete markdown plugin JSDoc and export public types ([#1797](https://github.com/vuepress/ecosystem/issues/1797)) ([ccdf4d1](https://github.com/vuepress/ecosystem/commit/ccdf4d124845530f2e67a3073397347553cec1c3))
- **plugin-markdown-tab:** add missing JSDoc for public exports ([#1667](https://github.com/vuepress/ecosystem/issues/1667)) ([69dda7b](https://github.com/vuepress/ecosystem/commit/69dda7bf6dc85278cd1584c79f7d2b6d0b3b784e))

### Miscellaneous Chores

- align markdown plugin package metadata ([#1790](https://github.com/vuepress/ecosystem/issues/1790)) ([f571e61](https://github.com/vuepress/ecosystem/commit/f571e61cac024cfbaa7979a979a84da625b0ad63))

## [2.0.0-rc.144](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.143...v2.0.0-rc.144) (2026-12-08)

### 🐛 Bug Fixes

- **plugin-markdown-tab:** escape tab group ids in the tab-id attribute ([#1439](https://github.com/vuepress/ecosystem/issues/1439)) ([4581748](https://github.com/vuepress/ecosystem/commit/458174899a4ef73cc32e1883e2bc5b3cdc3d3379))
- **plugin-markdown-tab:** only persist handled keys and focus the active tab ([#1488](https://github.com/vuepress/ecosystem/issues/1488)) ([049daba](https://github.com/vuepress/ecosystem/commit/049daba313dced7d12438415bc7dbb198292c903))

### Code Refactoring

- **helper:** share HTML escaping utilities ([#1521](https://github.com/vuepress/ecosystem/issues/1521)) ([02bfdb9](https://github.com/vuepress/ecosystem/commit/02bfdb945e99e4e195ccd8bd544eff72d7ed7e1f))
- **plugin-markdown-tab:** share the tabs component implementation ([#1489](https://github.com/vuepress/ecosystem/issues/1489)) ([8bd24df](https://github.com/vuepress/ecosystem/commit/8bd24df8ea5c8bce6a89dbc06aab84e4413d49bd))

## [2.0.0-rc.143](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.142...v2.0.0-rc.143) (2026-12-04)

### 🐛 Bug Fixes

- **plugin-markdown-tab:** correct tab notches in RTL ([#1237](https://github.com/vuepress/ecosystem/issues/1237)) ([c20510a](https://github.com/vuepress/ecosystem/commit/c20510a6d2c02a8eee5c297d6faf3d070b89089c))
- **plugin-markdown-tab:** derive the tab ids from a single useId call ([#1231](https://github.com/vuepress/ecosystem/issues/1231)) ([51bf43f](https://github.com/vuepress/ecosystem/commit/51bf43f9c7b9c5682f1a3bfcc14dcfc11647c12d))
- **plugin-markdown-tab:** escape quoted tab ids ([#1185](https://github.com/vuepress/ecosystem/issues/1185)) ([1cba8ce](https://github.com/vuepress/ecosystem/commit/1cba8ce3183b4444f995f508872f121c9d09c30a))

### Miscellaneous Chores

- declare CSS sideEffects for markdown plugins ([#1229](https://github.com/vuepress/ecosystem/issues/1229)) ([9354763](https://github.com/vuepress/ecosystem/commit/9354763763e6c8e061b58debed5f6a7c4265fe91))

### Code Refactoring

- **plugin-markdown-tab:** notify code tab switches with an event ([#1316](https://github.com/vuepress/ecosystem/issues/1316)) ([1f6a314](https://github.com/vuepress/ecosystem/commit/1f6a3149972d5954ca841489024b9794736d7300))

## [2.0.0-rc.142](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.141...v2.0.0-rc.142) (2026-11-26)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

## [2.0.0-rc.139](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.138...v2.0.0-rc.139) (2026-11-21)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

## [2.0.0-rc.138](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.137...v2.0.0-rc.138) (2026-11-13)

### ✨ Features

- support rspack bundler and upgrade dependencies ([#1100](https://github.com/vuepress/ecosystem/issues/1100)) ([73269fc](https://github.com/vuepress/ecosystem/commit/73269fc84d3373a21298215eb59958bcaf9f3d80))

### Tests

- **plugin-markdown-tab:** add unit tests ([#974](https://github.com/vuepress/ecosystem/issues/974)) ([ba8e4fc](https://github.com/vuepress/ecosystem/commit/ba8e4fc104fa21fc87f7083218de709fa8371eff))

### Build System

- bump non-major dependencies ([#1086](https://github.com/vuepress/ecosystem/issues/1086)) ([610d109](https://github.com/vuepress/ecosystem/commit/610d109648def86c7208ce8831b9f7f54b540d2b))

# [2.0.0-rc.137](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.136...v2.0.0-rc.137) (2026-09-28)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.135](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.134...v2.0.0-rc.135) (2026-09-24)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.134](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.133...v2.0.0-rc.134) (2026-09-07)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.132](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.131...v2.0.0-rc.132) (2026-07-10)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.131](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.130...v2.0.0-rc.131) (2026-07-01)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.130](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.129...v2.0.0-rc.130) (2026-05-14)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.128](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.127...v2.0.0-rc.128) (2026-04-02)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.127](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.126...v2.0.0-rc.127) (2026-03-31)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.126](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.125...v2.0.0-rc.126) (2026-03-26)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.125](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.124...v2.0.0-rc.125) (2026-03-06)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.124](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.123...v2.0.0-rc.124) (2026-03-02)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.123](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.122...v2.0.0-rc.123) (2026-02-12)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.122](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.121...v2.0.0-rc.122) (2026-02-01)

### Features

- add merging of markdown plugin options from `app.options.markdown` ([#594](https://github.com/vuepress/ecosystem/issues/594)) ([86242fb](https://github.com/vuepress/ecosystem/commit/86242fb393426902ff97558907c0ecf42768be38))

# [2.0.0-rc.121](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.120...v2.0.0-rc.121) (2025-12-13)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.120](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.119...v2.0.0-rc.120) (2025-11-28)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.118](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.117...v2.0.0-rc.118) (2025-10-31)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.116](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.115...v2.0.0-rc.116) (2025-10-30)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.115](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.114...v2.0.0-rc.115) (2025-10-20)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.114](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.113...v2.0.0-rc.114) (2025-10-15)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.113](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.112...v2.0.0-rc.113) (2025-10-15)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.112](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.111...v2.0.0-rc.112) (2025-07-09)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.111](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.110...v2.0.0-rc.111) (2025-07-09)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.110](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.109...v2.0.0-rc.110) (2025-06-19)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.109](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.108...v2.0.0-rc.109) (2025-06-17)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.108](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.107...v2.0.0-rc.108) (2025-06-04)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.107](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.106...v2.0.0-rc.107) (2025-06-04)

### Features

- **plugin-markdown-tab:** use `useId()` ([#521](https://github.com/vuepress/ecosystem/issues/521)) ([3fdaf2b](https://github.com/vuepress/ecosystem/commit/3fdaf2bab54c68ba77cb4f062a0b865646fee4fa))

# [2.0.0-rc.106](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.105...v2.0.0-rc.106) (2025-05-26)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.105](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.104...v2.0.0-rc.105) (2025-05-16)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.104](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.103...v2.0.0-rc.104) (2025-05-13)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.103](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.102...v2.0.0-rc.103) (2025-05-08)

### Bug Fixes

- fix code block related style ([#456](https://github.com/vuepress/ecosystem/issues/456)) ([e446824](https://github.com/vuepress/ecosystem/commit/e446824b64e4f5fab45d158fc8ba5c1d63093e32))

### Features

- **helper:** improve slot types ([a156c84](https://github.com/vuepress/ecosystem/commit/a156c84833b1c43296c0b24de8d2dea39f9ea19f))

# [2.0.0-rc.102](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.101...v2.0.0-rc.102) (2025-05-07)

### Features

- **helper:** provide slot types ([#453](https://github.com/vuepress/ecosystem/issues/453)) ([618ad70](https://github.com/vuepress/ecosystem/commit/618ad70c165385978f2c163dce434c38abd8106c))

# [2.0.0-rc.101](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.100...v2.0.0-rc.101) (2025-05-01)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.99](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.98...v2.0.0-rc.99) (2025-05-01)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.98](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.97...v2.0.0-rc.98) (2025-04-28)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.97](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.96...v2.0.0-rc.97) (2025-04-28)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.96](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.95...v2.0.0-rc.96) (2025-04-16)

### Bug Fixes

- **plugin-markdown-tab:** fix code tab styles with code title ([5effefe](https://github.com/vuepress/ecosystem/commit/5effefef58065e3f09a23bf439e2fdebcc53b68a))

# [2.0.0-rc.94](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.93...v2.0.0-rc.94) (2025-04-12)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.93](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.92...v2.0.0-rc.93) (2025-04-12)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.92](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.91...v2.0.0-rc.92) (2025-04-09)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.91](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.90...v2.0.0-rc.91) (2025-04-01)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.90](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.89...v2.0.0-rc.90) (2025-03-28)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.86](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.85...v2.0.0-rc.86) (2025-03-23)

### Features

- **create-vuepress:** handle versions automatically, close [#407](https://github.com/vuepress/ecosystem/issues/407) ([dd02f6b](https://github.com/vuepress/ecosystem/commit/dd02f6b650742f9597d533af2658483d8f5905ed))

# [2.0.0-rc.85](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.84...v2.0.0-rc.85) (2025-03-17)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.83](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.82...v2.0.0-rc.83) (2025-03-11)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.82](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.81...v2.0.0-rc.82) (2025-03-06)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.81](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.80...v2.0.0-rc.81) (2025-03-04)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.80](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.79...v2.0.0-rc.80) (2025-02-24)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.79](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.78...v2.0.0-rc.79) (2025-02-23)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.78](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.77...v2.0.0-rc.78) (2025-02-17)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.77](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.76...v2.0.0-rc.77) (2025-02-16)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.74](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.73...v2.0.0-rc.74) (2025-01-24)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.73](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.72...v2.0.0-rc.73) (2025-01-16)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.71](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.70...v2.0.0-rc.71) (2025-01-15)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.70](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.69...v2.0.0-rc.70) (2025-01-13)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.69](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.68...v2.0.0-rc.69) (2025-01-07)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.68](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.67...v2.0.0-rc.68) (2024-12-27)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.66](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.65...v2.0.0-rc.66) (2024-12-13)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.65](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.64...v2.0.0-rc.65) (2024-12-09)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.63](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.62...v2.0.0-rc.63) (2024-12-06)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.62](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.61...v2.0.0-rc.62) (2024-12-06)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.61](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.60...v2.0.0-rc.61) (2024-11-23)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.60](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.58...v2.0.0-rc.60) (2024-11-06)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.58](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.57...v2.0.0-rc.58) (2024-10-25)

### Features

- **plugin-markdown-tab:** improve fallback color when using shiki ([f6dec37](https://github.com/vuepress/ecosystem/commit/f6dec372f992d5f31cfb615b32b7ce3a53bca00d))

# [2.0.0-rc.57](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.56...v2.0.0-rc.57) (2024-10-24)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.56](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.55...v2.0.0-rc.56) (2024-10-21)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.55](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.54...v2.0.0-rc.55) (2024-10-13)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.54](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.53...v2.0.0-rc.54) (2024-10-10)

**Note:** Version bump only for package @vuepress/plugin-markdown-tab

# [2.0.0-rc.52](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.51...v2.0.0-rc.52) (2024-09-30)

### Features

- **plugin-markdown-tab:** provide client entry ([a1ed50b](https://github.com/vuepress/ecosystem/commit/a1ed50bb738bb8b510a1471c797ffc5d8731f683))
- use rollup to bundle files ([#267](https://github.com/vuepress/ecosystem/issues/267)) ([164252d](https://github.com/vuepress/ecosystem/commit/164252d350b73a9d6d7cbe0e713be4ee2be47c08))

# [2.0.0-rc.47](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.46...v2.0.0-rc.47) (2024-09-22)

### Features

- add plugin-markdown-tab ([#250](https://github.com/vuepress/ecosystem/issues/250)) ([49ea97c](https://github.com/vuepress/ecosystem/commit/49ea97cf10f07ad3e20b2528d17efc3b6576ac7a))
