# Change Log

All notable changes to this project will be documented in this file. See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [2.0.0-rc.145](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.144...v2.0.0-rc.145) (2026-12-16)

### ✨ Features

- **helper:** add a composable for guarded async initialization ([#1561](https://github.com/vuepress/ecosystem/issues/1561)) ([645c09b](https://github.com/vuepress/ecosystem/commit/645c09be87653d2fa86dbfb8a2637c1f8f51c1e3))

### 🐛 Bug Fixes

- **plugin-markdown-chart:** encode Chart.js config and theme options ([#1773](https://github.com/vuepress/ecosystem/issues/1773)) ([53fd30e](https://github.com/vuepress/ecosystem/commit/53fd30ef383e325ab0c793c06d34dc192dc87ac8))
- **plugin-markdown-chart:** harden Mermaid rendering ([#1774](https://github.com/vuepress/ecosystem/issues/1774)) ([48ba8b0](https://github.com/vuepress/ecosystem/commit/48ba8b0bb1bcc7118193977a398d72d9519da090))
- **plugin-markdown-chart:** render ECharts with the active color mode ([#1772](https://github.com/vuepress/ecosystem/issues/1772)) ([3db3915](https://github.com/vuepress/ecosystem/commit/3db3915b230bbf79d77f9d79e36cbacab88f3859))
- **plugin-markdown-chart:** scope Mermaid preview styles and variables ([#1776](https://github.com/vuepress/ecosystem/issues/1776)) ([a47fb57](https://github.com/vuepress/ecosystem/commit/a47fb5717081de34ab3e92cbf8068511e74476d2))
- **plugin-markdown-chart:** use scoped logger ([#1804](https://github.com/vuepress/ecosystem/issues/1804)) ([c6dc604](https://github.com/vuepress/ecosystem/commit/c6dc6042cbe268673395c4654f228c2baa7dd1c5))
- **plugin-markdown-math:** resolve client imports ([#1789](https://github.com/vuepress/ecosystem/issues/1789)) ([e5ecba8](https://github.com/vuepress/ecosystem/commit/e5ecba88ec7ddab1432ef6d2938377080461ac61))

### Documentation

- **plugin-markdown-chart:** document client helpers and Mermaid types ([#1688](https://github.com/vuepress/ecosystem/issues/1688)) ([f10967a](https://github.com/vuepress/ecosystem/commit/f10967ac742dc337ba3b04170d75753a1050a6c8))

### Miscellaneous Chores

- add missing markdown package entries ([#1805](https://github.com/vuepress/ecosystem/issues/1805)) ([106e1b2](https://github.com/vuepress/ecosystem/commit/106e1b29756c3b1ebcd823e559eb8c4e438f085c))

## [2.0.0-rc.144](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.143...v2.0.0-rc.144) (2026-12-08)

### 🐛 Bug Fixes

- **plugin-markdown-chart:** guard flowchart and mermaid renders ([#1435](https://github.com/vuepress/ecosystem/issues/1435)) ([d2e0b23](https://github.com/vuepress/ecosystem/commit/d2e0b238b0d7789d645ac90b5f45221b5c2d93f1))
- **plugin-markdown-chart:** hide chart container body tokens ([#1491](https://github.com/vuepress/ecosystem/issues/1491)) ([5ecd594](https://github.com/vuepress/ecosystem/commit/5ecd5948396a844ba1abe4269fff609f160380ec))
- **plugin-markdown-chart:** keep colons in the echarts fence title ([#1494](https://github.com/vuepress/ecosystem/issues/1494)) ([5cf4959](https://github.com/vuepress/ecosystem/commit/5cf4959f0c3e9852b1a101f5a9049fe905a8036c))
- **plugin-markdown-chart:** quote mermaid titles in the diagram frontmatter ([#1438](https://github.com/vuepress/ecosystem/issues/1438)) ([b7cab71](https://github.com/vuepress/ecosystem/commit/b7cab71c2aa8d18cc802cd9ebdc7f9b95c6d431b))
- **plugin-markdown-chart:** run the echarts setup once per config ([#1441](https://github.com/vuepress/ecosystem/issues/1441)) ([5077c01](https://github.com/vuepress/ecosystem/commit/5077c01092b4982beb09a77e788fc474f9ef41ee))

### Code Refactoring

- **plugin-markdown-chart:** extract the async render lifecycle ([#1464](https://github.com/vuepress/ecosystem/issues/1464)) ([0add67b](https://github.com/vuepress/ecosystem/commit/0add67b25ee0c4e23913b8c9670fc5a0fd7447fa))

## [2.0.0-rc.143](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.142...v2.0.0-rc.143) (2026-12-04)

### 🐛 Bug Fixes

- **plugin-markdown-chart:** drop the removed ref from the render guard ([#1253](https://github.com/vuepress/ecosystem/issues/1253)) ([1d89a8c](https://github.com/vuepress/ecosystem/commit/1d89a8cb46872f897420fb1961f73856c1fad6af))
- **plugin-markdown-chart:** skip the render after unmount ([#1222](https://github.com/vuepress/ecosystem/issues/1222)) ([cb1a771](https://github.com/vuepress/ecosystem/commit/cb1a771d6ec5f72c425ad9d1ccbc406364c77993))
- point package homepages at existing docs pages ([#1197](https://github.com/vuepress/ecosystem/issues/1197)) ([cb15afc](https://github.com/vuepress/ecosystem/commit/cb15afc8968df5e48e0b8e385d25fe85b41d6c26))

### Miscellaneous Chores

- **plugin-markdown-chart:** remove the unused chart element ref ([#1220](https://github.com/vuepress/ecosystem/issues/1220)) ([67bffac](https://github.com/vuepress/ecosystem/commit/67bffac04bf29bd54462faf566120523b620a85a))

## [2.0.0-rc.142](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.141...v2.0.0-rc.142) (2026-11-26)

**Note:** Version bump only for package @vuepress/plugin-markdown-chart

## [2.0.0-rc.139](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.138...v2.0.0-rc.139) (2026-11-21)

**Note:** Version bump only for package @vuepress/plugin-markdown-chart

## [2.0.0-rc.138](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.137...v2.0.0-rc.138) (2026-11-13)

### ✨ Features

- support rspack bundler and upgrade dependencies ([#1100](https://github.com/vuepress/ecosystem/issues/1100)) ([73269fc](https://github.com/vuepress/ecosystem/commit/73269fc84d3373a21298215eb59958bcaf9f3d80))

### Tests

- **plugin-markdown-chart:** add unit tests ([#966](https://github.com/vuepress/ecosystem/issues/966)) ([b21f562](https://github.com/vuepress/ecosystem/commit/b21f562e481e8c8dca8fabe12eab2470e51fc2dc))

### Build System

- bump non-major dependencies ([#1086](https://github.com/vuepress/ecosystem/issues/1086)) ([610d109](https://github.com/vuepress/ecosystem/commit/610d109648def86c7208ce8831b9f7f54b540d2b))
- **plugin-markdown-chart:** bump chart peer dependencies ([#1090](https://github.com/vuepress/ecosystem/issues/1090)) ([aac41b1](https://github.com/vuepress/ecosystem/commit/aac41b1c674ae0130bfd3fccb348eb73d960539a))
- update markmap to v1 ([#1089](https://github.com/vuepress/ecosystem/issues/1089)) ([1210750](https://github.com/vuepress/ecosystem/commit/1210750b4f27512bad4db2636ec4988f7a5ff505))

# [2.0.0-rc.137](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.136...v2.0.0-rc.137) (2026-09-28)

**Note:** Version bump only for package @vuepress/plugin-markdown-chart

# [2.0.0-rc.135](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.134...v2.0.0-rc.135) (2026-09-24)

### Features

- **plugin-markdown-chart:** support mermaid v12 ([#847](https://github.com/vuepress/ecosystem/issues/847)) ([81aaaa9](https://github.com/vuepress/ecosystem/commit/81aaaa9473762792300d45a47f98104bf78355af))

# [2.0.0-rc.134](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.133...v2.0.0-rc.134) (2026-09-07)

**Note:** Version bump only for package @vuepress/plugin-markdown-chart

# [2.0.0-rc.132](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.131...v2.0.0-rc.132) (2026-07-10)

**Note:** Version bump only for package @vuepress/plugin-markdown-chart

# [2.0.0-rc.131](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.130...v2.0.0-rc.131) (2026-07-01)

**Note:** Version bump only for package @vuepress/plugin-markdown-chart

# [2.0.0-rc.130](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.129...v2.0.0-rc.130) (2026-05-14)

**Note:** Version bump only for package @vuepress/plugin-markdown-chart

# [2.0.0-rc.128](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.127...v2.0.0-rc.128) (2026-04-02)

### Features

- **plugin-markdown-chart:** support 2 new charts in mermaid ([#660](https://github.com/vuepress/ecosystem/issues/660)) ([6f84147](https://github.com/vuepress/ecosystem/commit/6f84147e4e44b37cb285d48da6d1d3e2b96c5b32))

# [2.0.0-rc.127](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.126...v2.0.0-rc.127) (2026-03-31)

**Note:** Version bump only for package @vuepress/plugin-markdown-chart

# [2.0.0-rc.126](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.125...v2.0.0-rc.126) (2026-03-26)

### Features

- **plugin-markdown-chart:** support new mermaid charts ([22c4fb3](https://github.com/vuepress/ecosystem/commit/22c4fb3c98d0e5106548af5c2bf80cab1cfb066a))

# [2.0.0-rc.125](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.124...v2.0.0-rc.125) (2026-03-06)

**Note:** Version bump only for package @vuepress/plugin-markdown-chart

# [2.0.0-rc.124](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.123...v2.0.0-rc.124) (2026-03-02)

**Note:** Version bump only for package @vuepress/plugin-markdown-chart

# [2.0.0-rc.123](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.122...v2.0.0-rc.123) (2026-02-12)

**Note:** Version bump only for package @vuepress/plugin-markdown-chart

# [2.0.0-rc.122](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.121...v2.0.0-rc.122) (2026-02-01)

### Features

- add merging of markdown plugin options from `app.options.markdown` ([#594](https://github.com/vuepress/ecosystem/issues/594)) ([86242fb](https://github.com/vuepress/ecosystem/commit/86242fb393426902ff97558907c0ecf42768be38))

# [2.0.0-rc.121](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.120...v2.0.0-rc.121) (2025-12-13)

**Note:** Version bump only for package @vuepress/plugin-markdown-chart

# [2.0.0-rc.120](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.119...v2.0.0-rc.120) (2025-11-28)

### Performance Improvements

- **plugin-markdown-chart:** avoid echart being setup multiple times ([f73dd61](https://github.com/vuepress/ecosystem/commit/f73dd61e833a35fbfab3aaed56d0e438cb1e208c))

# [2.0.0-rc.118](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.117...v2.0.0-rc.118) (2025-10-31)

**Note:** Version bump only for package @vuepress/plugin-markdown-chart

# [2.0.0-rc.116](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.115...v2.0.0-rc.116) (2025-10-30)

**Note:** Version bump only for package @vuepress/plugin-markdown-chart

# [2.0.0-rc.115](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.114...v2.0.0-rc.115) (2025-10-20)

**Note:** Version bump only for package @vuepress/plugin-markdown-chart

# [2.0.0-rc.114](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.113...v2.0.0-rc.114) (2025-10-15)

**Note:** Version bump only for package @vuepress/plugin-markdown-chart

# [2.0.0-rc.113](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.112...v2.0.0-rc.113) (2025-10-15)

### Bug Fixes

- add declaration files and missing externals ([a28fe69](https://github.com/vuepress/ecosystem/commit/a28fe69a35400965cf2958e01ba95434f6344a14))

# [2.0.0-rc.112](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.111...v2.0.0-rc.112) (2025-07-09)

**Note:** Version bump only for package @vuepress/plugin-markdown-chart

# [2.0.0-rc.111](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.110...v2.0.0-rc.111) (2025-07-09)

### Bug Fixes

- **plugin-markdown-chart:** fix plantuml ([#547](https://github.com/vuepress/ecosystem/issues/547)) ([1ac8a86](https://github.com/vuepress/ecosystem/commit/1ac8a86eb4c1dc446cace3e8f23495ca2753d686))

### Features

- **plugin-markdown-chart:** support treemap chart ([#548](https://github.com/vuepress/ecosystem/issues/548)) ([ba7bb2e](https://github.com/vuepress/ecosystem/commit/ba7bb2e8c053f59475f11480c3d09a60ffd47451))

# [2.0.0-rc.110](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.109...v2.0.0-rc.110) (2025-06-19)

### Bug Fixes

- **plugin-markdown-chart:** fix wrong watching of id ([4a3b136](https://github.com/vuepress/ecosystem/commit/4a3b136bce82a18b3565ba571e442a93d2e8c2bc))

### Features

- **helper:** improve darkmode ([#540](https://github.com/vuepress/ecosystem/issues/540)) ([cc167e7](https://github.com/vuepress/ecosystem/commit/cc167e7bd2306ca5d548ab12268b2d4ad40d729f))

# [2.0.0-rc.109](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.108...v2.0.0-rc.109) (2025-06-17)

### Features

- add plugin-markdown-chart ([#249](https://github.com/vuepress/ecosystem/issues/249)) ([7f5fdff](https://github.com/vuepress/ecosystem/commit/7f5fdff8c26f865b21697b3c6d29bb49d9b20ba4))
- **plugin-markdown-chart:** remove mermaid theme default variables ([#538](https://github.com/vuepress/ecosystem/issues/538)) ([e211c68](https://github.com/vuepress/ecosystem/commit/e211c68e6d51812a9a48d8af8df7e7084051bb15))
