# Change Log

All notable changes to this project will be documented in this file. See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [2.0.0-rc.145](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.144...v2.0.0-rc.145) (2026-12-16)

### Documentation

- **search:** complete bilingual JSDoc for public APIs ([#1712](https://github.com/vuepress/ecosystem/issues/1712)) ([405fd1a](https://github.com/vuepress/ecosystem/commit/405fd1a1fd54db0558c6ee19c9c6b264d8e02632))

## [2.0.0-rc.144](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.143...v2.0.0-rc.144) (2026-12-08)

### ✨ Features

- **search-helper:** add idle timeout for the shared search worker ([#1398](https://github.com/vuepress/ecosystem/issues/1398)) ([5fb346c](https://github.com/vuepress/ecosystem/commit/5fb346c006a7e876be4f1c3f4d9b7a5bb602d22b))

## [2.0.0-rc.143](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.142...v2.0.0-rc.143) (2026-12-04)

### 🐛 Bug Fixes

- **plugin-slimsearch:** use the locale tokenizer in the worker ([#1215](https://github.com/vuepress/ecosystem/issues/1215)) ([62cff49](https://github.com/vuepress/ecosystem/commit/62cff49e8acd615d46953d79a799a43488cc26b8))

### Styles

- fix linter ([013f492](https://github.com/vuepress/ecosystem/commit/013f4927b8d8603f367d09457b6ce2b6315926a8))

### Miscellaneous Chores

- remove unused dependencies ([#1258](https://github.com/vuepress/ecosystem/issues/1258)) ([fe8d6af](https://github.com/vuepress/ecosystem/commit/fe8d6afa8b464262eb671c243184a6ad2eac9919))

### Build System

- bump deps ([#1228](https://github.com/vuepress/ecosystem/issues/1228)) ([3489761](https://github.com/vuepress/ecosystem/commit/3489761ec096e13be505d06bae2a6ab0de737fcd))

## [2.0.0-rc.142](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.141...v2.0.0-rc.142) (2026-11-26)

**Note:** Version bump only for package @vuepress/plugin-slimsearch

## [2.0.0-rc.139](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.138...v2.0.0-rc.139) (2026-11-21)

**Note:** Version bump only for package @vuepress/plugin-slimsearch

## [2.0.0-rc.138](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.137...v2.0.0-rc.138) (2026-11-13)

### ⚠ BREAKING CHANGES

- rename search index fields to full names ([#938](https://github.com/vuepress/ecosystem/issues/938))

### ✨ Features

- add flexsearch plugin ([#934](https://github.com/vuepress/ecosystem/issues/934)) ([aee5b03](https://github.com/vuepress/ecosystem/commit/aee5b0334278ea1f21c5b0c0418f594524604eea))
- support rspack bundler and upgrade dependencies ([#1100](https://github.com/vuepress/ecosystem/issues/1100)) ([73269fc](https://github.com/vuepress/ecosystem/commit/73269fc84d3373a21298215eb59958bcaf9f3d80))

### 🐛 Bug Fixes

- make dev search worker work with webpack bundler ([#996](https://github.com/vuepress/ecosystem/issues/996)) ([3aa7e8c](https://github.com/vuepress/ecosystem/commit/3aa7e8ce413ad7fcb9af0c827c0f46abfdbfd41b))
- **plugin-slimsearch:** guard dev hot reload and drop stale documents ([#936](https://github.com/vuepress/ecosystem/issues/936)) ([5bdc6c1](https://github.com/vuepress/ecosystem/commit/5bdc6c1b4b032ede051928942b522cb85a89d664))

### Code Refactoring

- rename search index fields to full names ([#938](https://github.com/vuepress/ecosystem/issues/938)) ([3ee16c5](https://github.com/vuepress/ecosystem/commit/3ee16c54e488267c869259eda02d9e0b0da503c1))

### Tests

- **plugin-slimsearch:** add unit tests ([#983](https://github.com/vuepress/ecosystem/issues/983)) ([ed51acc](https://github.com/vuepress/ecosystem/commit/ed51acc5b8af72953693c4e9ac313caed3ea6c94))
- **search-helper:** add unit tests ([#993](https://github.com/vuepress/ecosystem/issues/993)) ([282bf47](https://github.com/vuepress/ecosystem/commit/282bf47cc866b68a61e0da969929839e68ffc71e))

### Build System

- bump non-major dependencies ([#1086](https://github.com/vuepress/ecosystem/issues/1086)) ([610d109](https://github.com/vuepress/ecosystem/commit/610d109648def86c7208ce8831b9f7f54b540d2b))

# [2.0.0-rc.137](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.136...v2.0.0-rc.137) (2026-09-28)

**Note:** Version bump only for package @vuepress/plugin-slimsearch

# [2.0.0-rc.136](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.135...v2.0.0-rc.136) (2026-09-25)

### Features

- add search helper and an out-of-the-box Orama tokenizer ([#876](https://github.com/vuepress/ecosystem/issues/876)) ([993857b](https://github.com/vuepress/ecosystem/commit/993857bf1cca35b55a734ec03b233fe72a53f80f))

# [2.0.0-rc.135](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.134...v2.0.0-rc.135) (2026-09-24)

### Bug Fixes

- **plugin-slimsearch:** preserve inline whitespace in index ([#842](https://github.com/vuepress/ecosystem/issues/842)) ([22f548c](https://github.com/vuepress/ecosystem/commit/22f548cf42175c2374af5681ff3ca75dfadf98c3))
- **plugin-slimsearch:** preserve original case in search display ([3bafd11](https://github.com/vuepress/ecosystem/commit/3bafd11894c72939c2b37baab516f31530761b2c))

### Features

- **plugin-slimsearch:** offset highlights and gzip index ([4c5b41a](https://github.com/vuepress/ecosystem/commit/4c5b41ab156bd79db429ae10b6224505a8c11490))

# [2.0.0-rc.134](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.133...v2.0.0-rc.134) (2026-09-07)

### Bug Fixes

- **deps:** update dependency slimsearch to v3 ([#757](https://github.com/vuepress/ecosystem/issues/757)) ([c5c0839](https://github.com/vuepress/ecosystem/commit/c5c083962150f96e90973b8ca94db8c93ede4d09))

# [2.0.0-rc.131](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.130...v2.0.0-rc.131) (2026-07-01)

### Bug Fixes

- **plugin-slimsearch:** prevent search crash from broken options ([0bf0a99](https://github.com/vuepress/ecosystem/commit/0bf0a99f689af2da7f7319e53f91390bbf671cd4))

### Features

- **plugin-slimsearch:** better options handling ([d8aa98e](https://github.com/vuepress/ecosystem/commit/d8aa98e1c4f5e9460ca197ab754acdc2411e10c4))

# [2.0.0-rc.130](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.129...v2.0.0-rc.130) (2026-05-14)

### Bug Fixes

- **plugin-slimsearch:** fix build worker packing, closes [#653](https://github.com/vuepress/ecosystem/issues/653) ([#669](https://github.com/vuepress/ecosystem/issues/669)) ([0cb3f3e](https://github.com/vuepress/ecosystem/commit/0cb3f3e99c7851e6dad255278122b3cb0065f9ed))

# [2.0.0-rc.129](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.128...v2.0.0-rc.129) (2026-04-02)

### Bug Fixes

- **slimsearch:** ensure vuepress is inlined ([dea9212](https://github.com/vuepress/ecosystem/commit/dea9212e73fedbc0d31746466c3655ce18b9e93b))

# [2.0.0-rc.128](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.127...v2.0.0-rc.128) (2026-04-02)

### Bug Fixes

- **plugin-slimsearch:** correct worker file position ([#658](https://github.com/vuepress/ecosystem/issues/658)) ([dfcad1d](https://github.com/vuepress/ecosystem/commit/dfcad1d32a2432021b7ea0c27597558652c8c1e6))

### Features

- **plugin-slimsearch:** add preserveTags options and change default behavior ([#659](https://github.com/vuepress/ecosystem/issues/659)) ([62c98df](https://github.com/vuepress/ecosystem/commit/62c98df121d4ca4e9ab1fa459610db98607b7b6d))

# [2.0.0-rc.127](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.126...v2.0.0-rc.127) (2026-03-31)

### Bug Fixes

- **plugin-slimsearch:** fix prod worker bundle, close [#653](https://github.com/vuepress/ecosystem/issues/653) ([086b1a7](https://github.com/vuepress/ecosystem/commit/086b1a7bc23d67996df2d543190955f0440d240c))

# [2.0.0-rc.126](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.125...v2.0.0-rc.126) (2026-03-26)

### Features

- **plugin-slimsearch:** use new api to perform index hotReload ([#642](https://github.com/vuepress/ecosystem/issues/642)) ([a501f99](https://github.com/vuepress/ecosystem/commit/a501f99662c5941d2dedd069b58f409bcbe903a1))

### Performance Improvements

- use map-based store ([98e35d3](https://github.com/vuepress/ecosystem/commit/98e35d3ca63677d8de03137368a238c2d7a44870))

# [2.0.0-rc.125](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.124...v2.0.0-rc.125) (2026-03-06)

**Note:** Version bump only for package @vuepress/plugin-slimsearch

# [2.0.0-rc.124](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.123...v2.0.0-rc.124) (2026-03-02)

### Bug Fixes

- **helper:** fix excerpt generation with self-closing tags, close [#595](https://github.com/vuepress/ecosystem/issues/595) ([c25cf16](https://github.com/vuepress/ecosystem/commit/c25cf163fe0bade18cceb62dc5128f892f666c44))

# [2.0.0-rc.123](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.122...v2.0.0-rc.123) (2026-02-12)

**Note:** Version bump only for package @vuepress/plugin-slimsearch

# [2.0.0-rc.122](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.121...v2.0.0-rc.122) (2026-02-01)

**Note:** Version bump only for package @vuepress/plugin-slimsearch

# [2.0.0-rc.121](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.120...v2.0.0-rc.121) (2025-12-13)

### Bug Fixes

- **plugin-slimsearch:** prevent issue when locale is not defined ([e2dec26](https://github.com/vuepress/ecosystem/commit/e2dec26468e44fb5a78b95abf5c5f32fe626cae8))

# [2.0.0-rc.120](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.119...v2.0.0-rc.120) (2025-11-28)

### Features

- **plugin-slimsearch:** improve default querySplitter ([e83e96f](https://github.com/vuepress/ecosystem/commit/e83e96f7f4adf27d5923bb47c48a29da660b522d))
- **plugin-slimsearch:** improve default tokenizer ([b1d7327](https://github.com/vuepress/ecosystem/commit/b1d7327605aec884960cda7d329324e560b7f41c))

# [2.0.0-rc.118](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.117...v2.0.0-rc.118) (2025-10-31)

**Note:** Version bump only for package @vuepress/plugin-slimsearch

# [2.0.0-rc.116](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.115...v2.0.0-rc.116) (2025-10-30)

**Note:** Version bump only for package @vuepress/plugin-slimsearch

# [2.0.0-rc.115](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.114...v2.0.0-rc.115) (2025-10-20)

**Note:** Version bump only for package @vuepress/plugin-slimsearch

# [2.0.0-rc.114](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.113...v2.0.0-rc.114) (2025-10-15)

**Note:** Version bump only for package @vuepress/plugin-slimsearch

# [2.0.0-rc.113](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.112...v2.0.0-rc.113) (2025-10-15)

### Bug Fixes

- fix ua detect issue ([5a49bd6](https://github.com/vuepress/ecosystem/commit/5a49bd6184696371739b1a5e32cdec908300b206))

# [2.0.0-rc.112](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.111...v2.0.0-rc.112) (2025-07-09)

**Note:** Version bump only for package @vuepress/plugin-slimsearch

# [2.0.0-rc.111](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.110...v2.0.0-rc.111) (2025-07-09)

**Note:** Version bump only for package @vuepress/plugin-slimsearch

# [2.0.0-rc.110](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.109...v2.0.0-rc.110) (2025-06-19)

### Features

- use chokidar v4 ([#535](https://github.com/vuepress/ecosystem/issues/535)) ([a7627e2](https://github.com/vuepress/ecosystem/commit/a7627e266ed10f04ffe6d877eb99dbebf56b73a6))

# [2.0.0-rc.109](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.108...v2.0.0-rc.109) (2025-06-17)

**Note:** Version bump only for package @vuepress/plugin-slimsearch

# [2.0.0-rc.108](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.107...v2.0.0-rc.108) (2025-06-04)

**Note:** Version bump only for package @vuepress/plugin-slimsearch

# [2.0.0-rc.107](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.106...v2.0.0-rc.107) (2025-06-04)

**Note:** Version bump only for package @vuepress/plugin-slimsearch

# [2.0.0-rc.106](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.105...v2.0.0-rc.106) (2025-05-26)

**Note:** Version bump only for package @vuepress/plugin-slimsearch

# [2.0.0-rc.105](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.104...v2.0.0-rc.105) (2025-05-16)

**Note:** Version bump only for package @vuepress/plugin-slimsearch

# [2.0.0-rc.104](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.103...v2.0.0-rc.104) (2025-05-13)

**Note:** Version bump only for package @vuepress/plugin-slimsearch

# [2.0.0-rc.103](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.102...v2.0.0-rc.103) (2025-05-08)

**Note:** Version bump only for package @vuepress/plugin-slimsearch

# [2.0.0-rc.102](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.101...v2.0.0-rc.102) (2025-05-07)

**Note:** Version bump only for package @vuepress/plugin-slimsearch

# [2.0.0-rc.99](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.98...v2.0.0-rc.99) (2025-05-01)

**Note:** Version bump only for package @vuepress/plugin-slimsearch

# [2.0.0-rc.98](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.97...v2.0.0-rc.98) (2025-04-28)

**Note:** Version bump only for package @vuepress/plugin-slimsearch

# [2.0.0-rc.97](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.96...v2.0.0-rc.97) (2025-04-28)

### Bug Fixes

- **plugin-slimsearch:** fix dev server worker, close [#439](https://github.com/vuepress/ecosystem/issues/439) ([4c405cf](https://github.com/vuepress/ecosystem/commit/4c405cf8300278d75e81453137c7fa3f1601eb28))

# [2.0.0-rc.94](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.93...v2.0.0-rc.94) (2025-04-12)

**Note:** Version bump only for package @vuepress/plugin-slimsearch

# [2.0.0-rc.93](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.92...v2.0.0-rc.93) (2025-04-12)

**Note:** Version bump only for package @vuepress/plugin-slimsearch

# [2.0.0-rc.92](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.91...v2.0.0-rc.92) (2025-04-09)

### Performance Improvements

- **plugin-slimsearch:** improve worker file tree-shake ([e58cf3f](https://github.com/vuepress/ecosystem/commit/e58cf3fb4e4031a20ca3b39c4c29cd8bbb2e8a85))

# [2.0.0-rc.91](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.90...v2.0.0-rc.91) (2025-04-01)

### Bug Fixes

- **plugin-slimsearch:** fix worker bundle ([83796f7](https://github.com/vuepress/ecosystem/commit/83796f7695575c9f908a45f5d021bf5b1fccf99c))

# [2.0.0-rc.90](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.89...v2.0.0-rc.90) (2025-03-28)

### Features

- **plugin-slimsearch:** add title and label for reset button ([a34a44b](https://github.com/vuepress/ecosystem/commit/a34a44b1c7693f55bb9667059adc5eb579f72796))
- **plugin-slimsearch:** improve a11y, close [#411](https://github.com/vuepress/ecosystem/issues/411) ([#415](https://github.com/vuepress/ecosystem/issues/415)) ([ffda2e6](https://github.com/vuepress/ecosystem/commit/ffda2e63f6e7a16a929f49e7e19b3a625fe41dca))

# [2.0.0-rc.86](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.85...v2.0.0-rc.86) (2025-03-23)

### Bug Fixes

- **plugin-slimsearch:** fix search box, close [#408](https://github.com/vuepress/ecosystem/issues/408) ([a803e7f](https://github.com/vuepress/ecosystem/commit/a803e7f83d912fe5cbfaa5d28033a0a8b78d7d75))

### Features

- **create-vuepress:** handle versions automatically, close [#407](https://github.com/vuepress/ecosystem/issues/407) ([dd02f6b](https://github.com/vuepress/ecosystem/commit/dd02f6b650742f9597d533af2658483d8f5905ed))

# [2.0.0-rc.85](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.84...v2.0.0-rc.85) (2025-03-17)

**Note:** Version bump only for package @vuepress/plugin-slimsearch

# [2.0.0-rc.83](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.82...v2.0.0-rc.83) (2025-03-11)

### Bug Fixes

- **plugin-slimsearch:** fix active state, close [#395](https://github.com/vuepress/ecosystem/issues/395) ([3990e39](https://github.com/vuepress/ecosystem/commit/3990e39dfdf78d95be537094007d9402566bb886))

# [2.0.0-rc.82](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.81...v2.0.0-rc.82) (2025-03-06)

**Note:** Version bump only for package @vuepress/plugin-slimsearch

# [2.0.0-rc.81](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.80...v2.0.0-rc.81) (2025-03-04)

### Features

- prefer rem unit ([869e08c](https://github.com/vuepress/ecosystem/commit/869e08cdd9a31924663be1000048358e8110b92b))

# [2.0.0-rc.80](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.79...v2.0.0-rc.80) (2025-02-24)

**Note:** Version bump only for package @vuepress/plugin-slimsearch

# [2.0.0-rc.79](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.78...v2.0.0-rc.79) (2025-02-23)

**Note:** Version bump only for package @vuepress/plugin-slimsearch

# [2.0.0-rc.78](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.77...v2.0.0-rc.78) (2025-02-17)

**Note:** Version bump only for package @vuepress/plugin-slimsearch

# [2.0.0-rc.77](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.76...v2.0.0-rc.77) (2025-02-16)

**Note:** Version bump only for package @vuepress/plugin-slimsearch

# [2.0.0-rc.74](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.73...v2.0.0-rc.74) (2025-01-24)

**Note:** Version bump only for package @vuepress/plugin-slimsearch

# [2.0.0-rc.73](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.72...v2.0.0-rc.73) (2025-01-16)

**Note:** Version bump only for package @vuepress/plugin-slimsearch

# [2.0.0-rc.71](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.70...v2.0.0-rc.71) (2025-01-15)

**Note:** Version bump only for package @vuepress/plugin-slimsearch

# [2.0.0-rc.70](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.69...v2.0.0-rc.70) (2025-01-13)

**Note:** Version bump only for package @vuepress/plugin-slimsearch

# [2.0.0-rc.69](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.68...v2.0.0-rc.69) (2025-01-07)

### Bug Fixes

- fix zh-TW locale ([764a18c](https://github.com/vuepress/ecosystem/commit/764a18cf07638d77d932e8d43cf854f540ecb2ca))

### Features

- remove de-AT if possible ([#324](https://github.com/vuepress/ecosystem/issues/324)) ([3c44f45](https://github.com/vuepress/ecosystem/commit/3c44f4500713fb309324fa50ebd7a5ddf6ce3eb9))

# [2.0.0-rc.68](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.67...v2.0.0-rc.68) (2024-12-27)

### Features

- rebuild built-in locale data ([#315](https://github.com/vuepress/ecosystem/issues/315)) ([5308fb4](https://github.com/vuepress/ecosystem/commit/5308fb48310d3f0c6af4adc1a98f2e6747c85f33))

# [2.0.0-rc.67](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.66...v2.0.0-rc.67) (2024-12-16)

### Bug Fixes

- fix define getter ([#304](https://github.com/vuepress/ecosystem/issues/304)) ([a11237c](https://github.com/vuepress/ecosystem/commit/a11237cdc2fdfd286e408e43b0e31251f602b1a6))

### Features

- **plugin-slimsearch:** improve default querySplitter, close [#299](https://github.com/vuepress/ecosystem/issues/299) ([715dde1](https://github.com/vuepress/ecosystem/commit/715dde192c94bad49c5e3b0d5a75743b74f5d097))

# [2.0.0-rc.66](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.65...v2.0.0-rc.66) (2024-12-13)

**Note:** Version bump only for package @vuepress/plugin-slimsearch

# [2.0.0-rc.65](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.64...v2.0.0-rc.65) (2024-12-09)

### Bug Fixes

- **plugin-slimsearch:** fix hotkey without suggestions, close [#298](https://github.com/vuepress/ecosystem/issues/298) ([51373fd](https://github.com/vuepress/ecosystem/commit/51373fd00c05b404ec1da09b6f8046680d0c2317))

# [2.0.0-rc.63](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.62...v2.0.0-rc.63) (2024-12-06)

**Note:** Version bump only for package @vuepress/plugin-slimsearch

# [2.0.0-rc.62](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.61...v2.0.0-rc.62) (2024-12-06)

**Note:** Version bump only for package @vuepress/plugin-slimsearch

# [2.0.0-rc.61](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.60...v2.0.0-rc.61) (2024-11-23)

### Features

- add slimsearch plugin ([#288](https://github.com/vuepress/ecosystem/issues/288)) ([513bca7](https://github.com/vuepress/ecosystem/commit/513bca75d9f8d4e48a0876815adf64493e80c200))
