# Change Log

All notable changes to this project will be documented in this file. See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [2.0.0-rc.145](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.144...v2.0.0-rc.145) (2026-12-16)

### ⚠ BREAKING CHANGES

- **plugin-share:** services now defines the available services instead of
  the default buttons. Use defaultServices for the default buttons.

### ✨ Features

- **plugin-share:** treat services as available services ([#1760](https://github.com/vuepress/ecosystem/issues/1760)) ([cad9d57](https://github.com/vuepress/ecosystem/commit/cad9d57556ee00e1d6c2e7803bdfa0b6b73c97a0))

### 🐛 Bug Fixes

- **plugin-share:** close the popup when the button unmounts ([#1761](https://github.com/vuepress/ecosystem/issues/1761)) ([ed51c68](https://github.com/vuepress/ecosystem/commit/ed51c688e361c508bd445fdcc8c38c8095b1e501))
- **plugin-share:** resolve the share services once ([#1732](https://github.com/vuepress/ecosystem/issues/1732)) ([59c91b1](https://github.com/vuepress/ecosystem/commit/59c91b135b64ecf350d98a81b4c88d140f992d4c))
- **plugin-share:** track the popup nodes and the leave class ([#1737](https://github.com/vuepress/ecosystem/issues/1737)) ([cf3284f](https://github.com/vuepress/ecosystem/commit/cf3284f88a9dc2518e780ddd34708f5e147d6278))

### Documentation

- **features:** complete bilingual JSDoc for public APIs ([#1713](https://github.com/vuepress/ecosystem/issues/1713)) ([b0b8523](https://github.com/vuepress/ecosystem/commit/b0b8523e7ff62ef2da0b13da2d22605502bd1e23))

### Miscellaneous Chores

- **plugin-share:** drop the unused entry file ([#1739](https://github.com/vuepress/ecosystem/issues/1739)) ([5a2b7ea](https://github.com/vuepress/ecosystem/commit/5a2b7eaba029e7bae0d77e35c23ab5855ea7b220))

## [2.0.0-rc.144](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.143...v2.0.0-rc.144) (2026-12-08)

### 🐛 Bug Fixes

- **plugin-share:** read Open Graph meta tags from the property attribute ([#1456](https://github.com/vuepress/ecosystem/issues/1456)) ([d5b0e6f](https://github.com/vuepress/ecosystem/commit/d5b0e6f21f6be49a1b3b6438aaab61b861f9cb57))

## [2.0.0-rc.143](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.142...v2.0.0-rc.143) (2026-12-04)

### 🐛 Bug Fixes

- add noopener and noreferrer to opened links ([#1230](https://github.com/vuepress/ecosystem/issues/1230)) ([ea884d4](https://github.com/vuepress/ecosystem/commit/ea884d4f8080e2594f317e586519e45e7d0ce2d9))

## [2.0.0-rc.142](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.141...v2.0.0-rc.142) (2026-11-26)

**Note:** Version bump only for package @vuepress/plugin-share

## [2.0.0-rc.140](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.139...v2.0.0-rc.140) (2026-11-22)

### ✨ Features

- **plugin-share:** add share plugin ([#1132](https://github.com/vuepress/ecosystem/issues/1132)) ([fece6a8](https://github.com/vuepress/ecosystem/commit/fece6a8549c7a3571cbfd9595874e7738fe392dc))
- **plugin-share:** rename Twitter service to X ([#1135](https://github.com/vuepress/ecosystem/issues/1135)) ([0011843](https://github.com/vuepress/ecosystem/commit/00118431e950a0c05d649bdc3f5803ea6b85bc10))
