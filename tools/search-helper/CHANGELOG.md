# Change Log

All notable changes to this project will be documented in this file. See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [2.0.0-rc.143](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.142...v2.0.0-rc.143) (2026-12-04)

### 🐛 Bug Fixes

- **plugin-slimsearch:** use the locale tokenizer in the worker ([#1215](https://github.com/vuepress/ecosystem/issues/1215)) ([62cff49](https://github.com/vuepress/ecosystem/commit/62cff49e8acd615d46953d79a799a43488cc26b8))
- point package homepages at existing docs pages ([#1197](https://github.com/vuepress/ecosystem/issues/1197)) ([cb15afc](https://github.com/vuepress/ecosystem/commit/cb15afc8968df5e48e0b8e385d25fe85b41d6c26))
- **search-helper:** avoid repeated matches and keep heading text ([#1248](https://github.com/vuepress/ecosystem/issues/1248)) ([cb392ef](https://github.com/vuepress/ecosystem/commit/cb392efe562fdb516fb6d97e85f12e74e95ee65d))
- **search-helper:** guard history navigation on empty lists ([#1297](https://github.com/vuepress/ecosystem/issues/1297)) ([2115a71](https://github.com/vuepress/ecosystem/commit/2115a7121c7eb04524fa35eae5a88050bdac8fbc))
- **search-helper:** harden search box hotkeys, worker errors and result navigation ([#1250](https://github.com/vuepress/ecosystem/issues/1250)) ([a75d56b](https://github.com/vuepress/ecosystem/commit/a75d56bd6de4516109c32b6d7676a801414313c6))

### Documentation

- add pages for the helper tool packages ([#1198](https://github.com/vuepress/ecosystem/issues/1198)) ([cc34be7](https://github.com/vuepress/ecosystem/commit/cc34be7d7ced01bcbd255b36b0db580e94ae4c18))

### Styles

- fix linter ([013f492](https://github.com/vuepress/ecosystem/commit/013f4927b8d8603f367d09457b6ce2b6315926a8))

### Build System

- bump deps ([#1228](https://github.com/vuepress/ecosystem/issues/1228)) ([3489761](https://github.com/vuepress/ecosystem/commit/3489761ec096e13be505d06bae2a6ab0de737fcd))

## [2.0.0-rc.142](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.141...v2.0.0-rc.142) (2026-11-26)

**Note:** Version bump only for package @vuepress/search-helper

## [2.0.0-rc.139](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.138...v2.0.0-rc.139) (2026-11-21)

**Note:** Version bump only for package @vuepress/search-helper

## [2.0.0-rc.138](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.137...v2.0.0-rc.138) (2026-11-13)

### ⚠ BREAKING CHANGES

- rename search index fields to full names ([#938](https://github.com/vuepress/ecosystem/issues/938))

### ✨ Features

- add flexsearch plugin ([#934](https://github.com/vuepress/ecosystem/issues/934)) ([aee5b03](https://github.com/vuepress/ecosystem/commit/aee5b0334278ea1f21c5b0c0418f594524604eea))
- support rspack bundler and upgrade dependencies ([#1100](https://github.com/vuepress/ecosystem/issues/1100)) ([73269fc](https://github.com/vuepress/ecosystem/commit/73269fc84d3373a21298215eb59958bcaf9f3d80))

### 🐛 Bug Fixes

- make dev search worker work with webpack bundler ([#996](https://github.com/vuepress/ecosystem/issues/996)) ([3aa7e8c](https://github.com/vuepress/ecosystem/commit/3aa7e8ce413ad7fcb9af0c827c0f46abfdbfd41b))

### Code Refactoring

- rename search index fields to full names ([#938](https://github.com/vuepress/ecosystem/issues/938)) ([3ee16c5](https://github.com/vuepress/ecosystem/commit/3ee16c54e488267c869259eda02d9e0b0da503c1))

### Tests

- **search-helper:** add unit tests ([#993](https://github.com/vuepress/ecosystem/issues/993)) ([282bf47](https://github.com/vuepress/ecosystem/commit/282bf47cc866b68a61e0da969929839e68ffc71e))

### Build System

- bump deps ([#1022](https://github.com/vuepress/ecosystem/issues/1022)) ([baa6590](https://github.com/vuepress/ecosystem/commit/baa659098060469900be48ea471583a002173f21))
- bump non-major dependencies ([#1086](https://github.com/vuepress/ecosystem/issues/1086)) ([610d109](https://github.com/vuepress/ecosystem/commit/610d109648def86c7208ce8831b9f7f54b540d2b))
- update config and bump deps ([cb16411](https://github.com/vuepress/ecosystem/commit/cb1641182f3cefca632e77073571fa16a1743ca7))

# [2.0.0-rc.137](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.136...v2.0.0-rc.137) (2026-09-28)

### Features

- complete locale data for every plugin ([#918](https://github.com/vuepress/ecosystem/issues/918)) ([d876f56](https://github.com/vuepress/ecosystem/commit/d876f560f81ec5abf687116f672b16f66cb9f787))

# [2.0.0-rc.136](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.135...v2.0.0-rc.136) (2026-09-25)

### Features

- add search helper and an out-of-the-box Orama tokenizer ([#876](https://github.com/vuepress/ecosystem/issues/876)) ([993857b](https://github.com/vuepress/ecosystem/commit/993857bf1cca35b55a734ec03b233fe72a53f80f))
