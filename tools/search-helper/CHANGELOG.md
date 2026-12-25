# Change Log

All notable changes to this project will be documented in this file. See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [2.0.0-rc.145](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.144...v2.0.0-rc.145) (2026-12-16)

### 🐛 Bug Fixes

- **highlighter-helper, search-helper, shiki-twoslash:** correct style declarations ([#1585](https://github.com/vuepress/ecosystem/issues/1585)) ([a48f574](https://github.com/vuepress/ecosystem/commit/a48f574f588c29f82e15375b3e18fb8baa6e1ffe))
- **search-helper:** decouple debounce delays ([#1597](https://github.com/vuepress/ecosystem/issues/1597)) ([2ebfadd](https://github.com/vuepress/ecosystem/commit/2ebfadd813b7621fe209f9a10630191a68936663))
- **search-helper:** dedupe search history entries ([#1603](https://github.com/vuepress/ecosystem/issues/1603)) ([6047944](https://github.com/vuepress/ecosystem/commit/60479440038406405d75a663b554014332c48f34))
- **search-helper:** ignore stale async search results ([#1577](https://github.com/vuepress/ecosystem/issues/1577)) ([95a477f](https://github.com/vuepress/ecosystem/commit/95a477fe95b51e38c0071b22ae32abd0abdfce23))
- **search-helper:** index excerpt content and markers ([#1568](https://github.com/vuepress/ecosystem/issues/1568)) ([7695146](https://github.com/vuepress/ecosystem/commit/7695146b5f3be9192911bdfb21d3717045e42e8d))

### 🚀 Performance Improvements

- **search-helper:** use segments.containing for matches ([#1601](https://github.com/vuepress/ecosystem/issues/1601)) ([cc4dc81](https://github.com/vuepress/ecosystem/commit/cc4dc811c0725bfa855a8c03b2f28c13d6e454f4))
- **search-helper:** use sets for tag tables ([#1598](https://github.com/vuepress/ecosystem/issues/1598)) ([561db31](https://github.com/vuepress/ecosystem/commit/561db31f67ef22f64961b019a58f735bc19799d3))

### Documentation

- add missing JSDoc comments to tool packages ([#1584](https://github.com/vuepress/ecosystem/issues/1584)) ([64143c4](https://github.com/vuepress/ecosystem/commit/64143c46e07c0b722c2c782bfded6ed82b4d1e56))
- **search-helper:** complete bilingual JSDoc for public APIs ([#1707](https://github.com/vuepress/ecosystem/issues/1707)) ([b7bb94b](https://github.com/vuepress/ecosystem/commit/b7bb94bc23a61489b39728df7976c5ba56d5cd39))

### Miscellaneous Chores

- **search-helper:** drop unused client config entry ([#1581](https://github.com/vuepress/ecosystem/issues/1581)) ([a5ee5c3](https://github.com/vuepress/ecosystem/commit/a5ee5c3b695cf24bae6c94fd8f17ec664e1783cb))

## [2.0.0-rc.144](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.143...v2.0.0-rc.144) (2026-12-08)

### ✨ Features

- **search-helper:** add idle timeout for the shared search worker ([#1398](https://github.com/vuepress/ecosystem/issues/1398)) ([5fb346c](https://github.com/vuepress/ecosystem/commit/5fb346c006a7e876be4f1c3f4d9b7a5bb602d22b))

### 🐛 Bug Fixes

- **search-helper:** add the uk-UA search locale ([#1345](https://github.com/vuepress/ecosystem/issues/1345)) ([0a70316](https://github.com/vuepress/ecosystem/commit/0a70316bf3f7384fc634cae649032676a3c09546))
- **search-helper:** create history storages lazily ([#1407](https://github.com/vuepress/ecosystem/issues/1407)) ([4fa1d5a](https://github.com/vuepress/ecosystem/commit/4fa1d5abad1cae10a3019fc2a03f74ee626c979b))
- **search-helper:** fix the search modal styles and result list a11y ([#1325](https://github.com/vuepress/ecosystem/issues/1325)) ([ba7b26f](https://github.com/vuepress/ecosystem/commit/ba7b26f085f3d23d5cd1903c09645f62e4b9644d))
- **search-helper:** restore the search modal scroll lock ([#1319](https://github.com/vuepress/ecosystem/issues/1319)) ([4f3d2f3](https://github.com/vuepress/ecosystem/commit/4f3d2f34495ca13d371751dd27ddeb4ebc1d6866))
- **search-helper:** skip custom field items without matched content ([#1336](https://github.com/vuepress/ecosystem/issues/1336)) ([9e27e08](https://github.com/vuepress/ecosystem/commit/9e27e0826d54f4b885d2ab42a1b4217f4cc8e937))

### 🚀 Performance Improvements

- **search-helper:** lazily share a single search worker ([#1352](https://github.com/vuepress/ecosystem/issues/1352)) ([31f2508](https://github.com/vuepress/ecosystem/commit/31f25087bbfd00ed8e6caab52de504cc19f694c2))

### Tests

- **search-helper:** drop source-text stylesheet assertions ([#1333](https://github.com/vuepress/ecosystem/issues/1333)) ([b0c2a33](https://github.com/vuepress/ecosystem/commit/b0c2a33ac2bf9f976b0846891b8d9fac14855c97))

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
