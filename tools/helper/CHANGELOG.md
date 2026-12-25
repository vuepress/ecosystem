# Change Log

All notable changes to this project will be documented in this file. See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [2.0.0-rc.145](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.144...v2.0.0-rc.145) (2026-12-16)

### ⚠ BREAKING CHANGES

- **helper:** `#message-container` is now `#vp-message-container` and `.message-item` is now `.vp-message-item`. Custom styles must use the new selectors; no compatibility alias is provided.
- **highlighter-helper:** prefix code block CSS classes and color variables ([#1602](https://github.com/vuepress/ecosystem/issues/1602))

### ✨ Features

- **helper:** add a composable for guarded async initialization ([#1561](https://github.com/vuepress/ecosystem/issues/1561)) ([645c09b](https://github.com/vuepress/ecosystem/commit/645c09be87653d2fa86dbfb8a2637c1f8f51c1e3))
- **helper:** add createLimiter concurrency utility ([#1660](https://github.com/vuepress/ecosystem/issues/1660)) ([0b6bb66](https://github.com/vuepress/ecosystem/commit/0b6bb66c37af8ed64ac1decc1c816a96ef402112))
- **highlighter-helper:** prefix code block CSS classes and color variables ([#1602](https://github.com/vuepress/ecosystem/issues/1602)) ([cc1c26b](https://github.com/vuepress/ecosystem/commit/cc1c26bc90b608b1a30f5a676b96436104b52560))

### 🐛 Bug Fixes

- **helper:** avoid header mutation, bare logger prefix and locale typo ([#1582](https://github.com/vuepress/ecosystem/issues/1582)) ([b64cdfd](https://github.com/vuepress/ecosystem/commit/b64cdfdd7e83b84d89e608f683d031bc36c22cca))
- **helper:** fix loading icon variable and transition styles ([#1578](https://github.com/vuepress/ecosystem/issues/1578)) ([3adb84b](https://github.com/vuepress/ecosystem/commit/3adb84bfacd782082df063a8e024c3c364111317))
- **helper:** guard dark mode subscription by scope ([#1586](https://github.com/vuepress/ecosystem/issues/1586)) ([83bd943](https://github.com/vuepress/ecosystem/commit/83bd943bf596b827df66d0afb84807d60d3fcee5))
- **helper:** key package manager cache by depth ([#1567](https://github.com/vuepress/ecosystem/issues/1567)) ([7b75370](https://github.com/vuepress/ecosystem/commit/7b753700a8cfc50eeb526b1202ebaf6367a5c87b))
- **helper:** match page DOM by class tokens and separate block text ([#1572](https://github.com/vuepress/ecosystem/issues/1572)) ([51699c8](https://github.com/vuepress/ecosystem/commit/51699c8311456de9b14e7107bc792768674bb18d))
- **helper:** normalize a bare README path to index.html ([#1573](https://github.com/vuepress/ecosystem/issues/1573)) ([7961238](https://github.com/vuepress/ecosystem/commit/796123816b28dbb6d010bd4d541d0b285c9992d8))
- **helper:** prefix message classes with vp ([#1588](https://github.com/vuepress/ecosystem/issues/1588)) ([2ed310e](https://github.com/vuepress/ecosystem/commit/2ed310e185183e115b4aff4e275409c931ff0b60))
- **helper:** skip excerpt parsing when separator is absent ([#1591](https://github.com/vuepress/ecosystem/issues/1591)) ([7ffa02c](https://github.com/vuepress/ecosystem/commit/7ffa02c4e5105fb6e2be3ba1e6903a9f533470f2))
- **helper:** unblock page clicks and harden toast close ([#1575](https://github.com/vuepress/ecosystem/issues/1575)) ([e74e2d3](https://github.com/vuepress/ecosystem/commit/e74e2d3d55abb4edcf6ba4551cb6f8801ad26112))

### 🚀 Performance Improvements

- **helper:** use a set for removed tags in page text ([#1593](https://github.com/vuepress/ecosystem/issues/1593)) ([3398cfb](https://github.com/vuepress/ecosystem/commit/3398cfb048401689cd4719b42c301ef37b5e6d69))

### Documentation

- **helper:** complete bilingual JSDoc for public APIs ([#1703](https://github.com/vuepress/ecosystem/issues/1703)) ([3691248](https://github.com/vuepress/ecosystem/commit/36912481d83cb3ee0fd6e2886f359aaa0fc496a5))
- **helper:** complete bilingual JSDoc for public exports ([#1580](https://github.com/vuepress/ecosystem/issues/1580)) ([88e0c85](https://github.com/vuepress/ecosystem/commit/88e0c8586cce37e054a2fd0f99dfd7d8002732be))

### Miscellaneous Chores

- upgrade dependencies ([#1747](https://github.com/vuepress/ecosystem/issues/1747)) ([3a87613](https://github.com/vuepress/ecosystem/commit/3a87613a2d1d5c5b9326699037c48559eee0bf9a))

## [2.0.0-rc.144](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.143...v2.0.0-rc.144) (2026-12-08)

### ⚠ BREAKING CHANGES

- **helper:** remove unused base parameter and duplicate tag ([#1369](https://github.com/vuepress/ecosystem/issues/1369))

### ✨ Features

- **helper:** add tolerant decode helpers ([#1411](https://github.com/vuepress/ecosystem/issues/1411)) ([fd67936](https://github.com/vuepress/ecosystem/commit/fd67936f67b9162aacf90ea5d54bedf1d57b01fe))

### 🐛 Bug Fixes

- **helper:** add a path containment check that survives windows volumes ([#1551](https://github.com/vuepress/ecosystem/issues/1551)) ([e441448](https://github.com/vuepress/ecosystem/commit/e441448decda5baaeb5338502f639e46fd41d8c0))
- **helper:** cache a negative package manager detection ([#1321](https://github.com/vuepress/ecosystem/issues/1321)) ([da64b28](https://github.com/vuepress/ecosystem/commit/da64b28bc6e18664ea01972b2104ef6e66f37543))
- **helper:** collapse horizontal transitions along the width ([#1335](https://github.com/vuepress/ecosystem/issues/1335)) ([c19bb01](https://github.com/vuepress/ecosystem/commit/c19bb014be5061992423e160152faaacb2ed01b4))
- **helper:** deep clone new objects in deepAssign ([#1327](https://github.com/vuepress/ecosystem/issues/1327)) ([1e9f3af](https://github.com/vuepress/ecosystem/commit/1e9f3afc0e19007bf80d368a86c3d78574e980fb))
- **helper:** detect editable regions in isFocusingTextControl ([#1342](https://github.com/vuepress/ecosystem/issues/1342)) ([047b730](https://github.com/vuepress/ecosystem/commit/047b7303353dabfa68427604d30d9df320a767eb))
- **helper:** detect the Bun text lock file as well ([#1323](https://github.com/vuepress/ecosystem/issues/1323)) ([225d58c](https://github.com/vuepress/ecosystem/commit/225d58c9faa00e095e88ea0009c154d015129dbc))
- **helper:** handle date boundaries in getDate and dateSorter ([#1328](https://github.com/vuepress/ecosystem/issues/1328)) ([733ab23](https://github.com/vuepress/ecosystem/commit/733ab2325d0be5a9447f4921274c6779abc3cac7))
- **helper:** keep query and hash in normalizePath ([#1330](https://github.com/vuepress/ecosystem/issues/1330)) ([9a7e6e4](https://github.com/vuepress/ecosystem/commit/9a7e6e473573791a7071c7e19bbd62413d2da339))
- **helper:** observe dark mode lazily with consumers ([#1368](https://github.com/vuepress/ecosystem/issues/1368)) ([ed1b953](https://github.com/vuepress/ecosystem/commit/ed1b953441aa6be9f9c2afd9715c28d8c3b6bbcd))
- **helper:** prefer maintained package managers when detecting from lock files ([#1395](https://github.com/vuepress/ecosystem/issues/1395)) ([bb00349](https://github.com/vuepress/ecosystem/commit/bb00349fdf3479abd3b6f9048614109dc081ab76))
- **helper:** preserve heading content and strip code fence markers in excerpts ([#1326](https://github.com/vuepress/ecosystem/issues/1326)) ([c11ca5f](https://github.com/vuepress/ecosystem/commit/c11ca5f008ef8a1dc836eeefe60b87c81d9e456d))
- **helper:** reject out-of-range dates instead of returning invalid ones ([#1553](https://github.com/vuepress/ecosystem/issues/1553)) ([827e1b9](https://github.com/vuepress/ecosystem/commit/827e1b99b2f65bde17be784c43af0c0dd673d27c))
- **helper:** remove messages without a close animation ([#1354](https://github.com/vuepress/ecosystem/issues/1354)) ([712bc41](https://github.com/vuepress/ecosystem/commit/712bc41a0d7e74cd3f984f786f415966f5dae7aa))
- **helper:** treat an empty module name as unavailable ([#1341](https://github.com/vuepress/ecosystem/issues/1341)) ([95ef4a6](https://github.com/vuepress/ecosystem/commit/95ef4a6e2827824f629dcb6fd0cf7421ede1cf67))
- **helper:** use the config returned by bundler hooks ([#1343](https://github.com/vuepress/ecosystem/issues/1343)) ([d5970a4](https://github.com/vuepress/ecosystem/commit/d5970a43fb71529ee5ac48fb4e11ebc2e4204d9b))
- keep code content LTR on RTL pages ([#1353](https://github.com/vuepress/ecosystem/issues/1353)) ([df64585](https://github.com/vuepress/ecosystem/commit/df64585448f62ade3231819c095c8803b309f48c))
- **theme-default:** keep a registered Badge component ([#1388](https://github.com/vuepress/ecosystem/issues/1388)) ([51e5ced](https://github.com/vuepress/ecosystem/commit/51e5ced7f9c0b7aa859cbb846cc28f69d963cc71))

### Miscellaneous Chores

- **deps:** refresh dependency and lockfile versions ([#1399](https://github.com/vuepress/ecosystem/issues/1399)) ([316ebf8](https://github.com/vuepress/ecosystem/commit/316ebf83f0c0c81065d508d5fc597707b61deff7))
- **helper:** bump lodash in package manager fixtures ([#1417](https://github.com/vuepress/ecosystem/issues/1417)) ([22ce17e](https://github.com/vuepress/ecosystem/commit/22ce17e48926b53e59daa3cd192ad3a7c739c08e))

### Code Refactoring

- **helper:** deduplicate package manager utilities ([#1355](https://github.com/vuepress/ecosystem/issues/1355)) ([cfc38c0](https://github.com/vuepress/ecosystem/commit/cfc38c0533df6d212eb555077e1c2d73a9dd8a7a))
- **helper:** remove unused base parameter and duplicate tag ([#1369](https://github.com/vuepress/ecosystem/issues/1369)) ([55dc9ca](https://github.com/vuepress/ecosystem/commit/55dc9cae4e797ca899ae225f577d6ee3d4bc4de1))
- **helper:** share HTML escaping utilities ([#1521](https://github.com/vuepress/ecosystem/issues/1521)) ([02bfdb9](https://github.com/vuepress/ecosystem/commit/02bfdb945e99e4e195ccd8bd544eff72d7ed7e1f))

## [2.0.0-rc.143](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.142...v2.0.0-rc.143) (2026-12-04)

### 🐛 Bug Fixes

- **helper:** add SVG namespace before percent-encoding ([#1263](https://github.com/vuepress/ecosystem/issues/1263)) ([9388d4e](https://github.com/vuepress/ecosystem/commit/9388d4e5a60289391c00ecbb48d73e88a4f19608))
- **helper:** preserve readonly arrays in DeepRequired ([#1267](https://github.com/vuepress/ecosystem/issues/1267)) ([985ffdd](https://github.com/vuepress/ecosystem/commit/985ffdd8eb101fbe432267d7c4f72facd5d5f9e3))
- **helper:** prevent message id collisions and unsafe close ([#1264](https://github.com/vuepress/ecosystem/issues/1264)) ([787c6b4](https://github.com/vuepress/ecosystem/commit/787c6b4f977f0666efedbe81179adf753166226c))
- **helper:** search parent directories for the package manager ([#1194](https://github.com/vuepress/ecosystem/issues/1194)) ([20d6846](https://github.com/vuepress/ecosystem/commit/20d68467996e9958f1bedf2d5502a90684c0f55d))
- **helper:** stop page text at the resolved length ([#1298](https://github.com/vuepress/ecosystem/issues/1298)) ([b60d446](https://github.com/vuepress/ecosystem/commit/b60d4468abe8310943d870fadf671589b6500240))
- **vp-update:** avoid the Windows shell warning and versionless yarn ([#1310](https://github.com/vuepress/ecosystem/issues/1310)) ([a33c4b1](https://github.com/vuepress/ecosystem/commit/a33c4b1dfee4c6a3a986aa7a7da061ffa93612fe))
- **vp-update:** validate the package manager setting and support Yarn Classic ([#1295](https://github.com/vuepress/ecosystem/issues/1295)) ([2dbb160](https://github.com/vuepress/ecosystem/commit/2dbb160622474f5b0fe3709e016d3c1e8a8a0a37))

### Code Refactoring

- **helper:** share the filename and throttle helpers ([#1291](https://github.com/vuepress/ecosystem/issues/1291)) ([60add81](https://github.com/vuepress/ecosystem/commit/60add81edfb307cdc02824d8814e27a91415377b))

### Tests

- **helper:** guard the POSIX module paths ([#1195](https://github.com/vuepress/ecosystem/issues/1195)) ([62f174c](https://github.com/vuepress/ecosystem/commit/62f174ca60f908e65d581a04abf69b01241e8fd0))

### Build System

- bump deps ([#1189](https://github.com/vuepress/ecosystem/issues/1189)) ([1f6809c](https://github.com/vuepress/ecosystem/commit/1f6809c1db3c664fbc4089a0aa1a521ba03d82dd))
- bump deps ([#1228](https://github.com/vuepress/ecosystem/issues/1228)) ([3489761](https://github.com/vuepress/ecosystem/commit/3489761ec096e13be505d06bae2a6ab0de737fcd))

## [2.0.0-rc.142](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.141...v2.0.0-rc.142) (2026-11-26)

### Miscellaneous Chores

- **deps:** update oxc ([#1154](https://github.com/vuepress/ecosystem/issues/1154)) ([9212c8b](https://github.com/vuepress/ecosystem/commit/9212c8ba669622578fd08c522c95a049c21f9e65))

### Build System

- **deps:** bump vuepress to 2.0.0-rc.33 and non-major dependencies ([#1155](https://github.com/vuepress/ecosystem/issues/1155)) ([56acc9b](https://github.com/vuepress/ecosystem/commit/56acc9b9764ca29d0eb6e185756f9304a72002ed))

## [2.0.0-rc.139](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.138...v2.0.0-rc.139) (2026-11-21)

### 🐛 Bug Fixes

- **helper:** support string locale data in getFullLocaleConfig ([#1105](https://github.com/vuepress/ecosystem/issues/1105)) ([7df5acc](https://github.com/vuepress/ecosystem/commit/7df5accbec6d32f59b33ffc4e0594e6afcd0aeac))

### Code Refactoring

- **helper:** simplify locale data types ([#1126](https://github.com/vuepress/ecosystem/issues/1126)) ([e9204c0](https://github.com/vuepress/ecosystem/commit/e9204c04f8ef3509b41ba0d929ba29b677c9ed96))

## [2.0.0-rc.138](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.137...v2.0.0-rc.138) (2026-11-13)

### ✨ Features

- support rspack bundler and upgrade dependencies ([#1100](https://github.com/vuepress/ecosystem/issues/1100)) ([73269fc](https://github.com/vuepress/ecosystem/commit/73269fc84d3373a21298215eb59958bcaf9f3d80))

### Tests

- **helper:** add unit tests ([#991](https://github.com/vuepress/ecosystem/issues/991)) ([6a89a87](https://github.com/vuepress/ecosystem/commit/6a89a87a91830a27f59e991a0880f15eaa93407a))

### Build System

- bump deps ([#1022](https://github.com/vuepress/ecosystem/issues/1022)) ([baa6590](https://github.com/vuepress/ecosystem/commit/baa659098060469900be48ea471583a002173f21))
- bump deps ([#1041](https://github.com/vuepress/ecosystem/issues/1041)) ([8a511ce](https://github.com/vuepress/ecosystem/commit/8a511ce43fed3e4945105267616c4a3a71491f5f))
- bump deps ([#997](https://github.com/vuepress/ecosystem/issues/997)) ([ea624fd](https://github.com/vuepress/ecosystem/commit/ea624fd42d8890363d0f6f30001d5c24ad232137))
- bump non-major dependencies ([#1086](https://github.com/vuepress/ecosystem/issues/1086)) ([610d109](https://github.com/vuepress/ecosystem/commit/610d109648def86c7208ce8831b9f7f54b540d2b))

# [2.0.0-rc.135](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.134...v2.0.0-rc.135) (2026-09-24)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.134](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.133...v2.0.0-rc.134) (2026-09-07)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.131](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.130...v2.0.0-rc.131) (2026-07-01)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.130](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.129...v2.0.0-rc.130) (2026-05-14)

### Features

- extract normalizePath to helper ([#671](https://github.com/vuepress/ecosystem/issues/671)) ([0d2830e](https://github.com/vuepress/ecosystem/commit/0d2830ed66baf0de56112397ec32b0e45ca2f631))

# [2.0.0-rc.128](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.127...v2.0.0-rc.128) (2026-04-02)

### Features

- **plugin-slimsearch:** add preserveTags options and change default behavior ([#659](https://github.com/vuepress/ecosystem/issues/659)) ([62c98df](https://github.com/vuepress/ecosystem/commit/62c98df121d4ca4e9ab1fa459610db98607b7b6d))

# [2.0.0-rc.127](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.126...v2.0.0-rc.127) (2026-03-31)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.126](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.125...v2.0.0-rc.126) (2026-03-26)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.125](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.124...v2.0.0-rc.125) (2026-03-06)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.124](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.123...v2.0.0-rc.124) (2026-03-02)

### Bug Fixes

- **helper:** fix excerpt generation with self-closing tags, close [#595](https://github.com/vuepress/ecosystem/issues/595) ([c25cf16](https://github.com/vuepress/ecosystem/commit/c25cf163fe0bade18cceb62dc5128f892f666c44))

### Features

- **helper:** add sass helper ([#199](https://github.com/vuepress/ecosystem/issues/199)) ([c4e5476](https://github.com/vuepress/ecosystem/commit/c4e5476d5b1f70a7ecd125a1da5df1098e70a772))

# [2.0.0-rc.123](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.122...v2.0.0-rc.123) (2026-02-12)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.122](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.121...v2.0.0-rc.122) (2026-02-01)

### Features

- **helper:** add scss helper ([40a9da9](https://github.com/vuepress/ecosystem/commit/40a9da976934896d54a56cfe2465139eca267626))

# [2.0.0-rc.121](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.120...v2.0.0-rc.121) (2025-12-13)

### Features

- **helper:** always try to return a valid locale config ([56387e7](https://github.com/vuepress/ecosystem/commit/56387e77218c043a124222bb31ebb23ca0b3f92e))

# [2.0.0-rc.120](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.119...v2.0.0-rc.120) (2025-11-28)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.118](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.117...v2.0.0-rc.118) (2025-10-31)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.116](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.115...v2.0.0-rc.116) (2025-10-30)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.115](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.114...v2.0.0-rc.115) (2025-10-20)

### Features

- **helper:** improve env ([#567](https://github.com/vuepress/ecosystem/issues/567)) ([0217b03](https://github.com/vuepress/ecosystem/commit/0217b03fba98aacdfa08bd224eb2c58e1327310c))

# [2.0.0-rc.114](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.113...v2.0.0-rc.114) (2025-10-15)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.113](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.112...v2.0.0-rc.113) (2025-10-15)

### Features

- **helper:** improve env detection ([dad84fd](https://github.com/vuepress/ecosystem/commit/dad84fd5deded7ff1841ee6d90902cabe76ffd49))

# [2.0.0-rc.112](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.111...v2.0.0-rc.112) (2025-07-09)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.111](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.110...v2.0.0-rc.111) (2025-07-09)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.110](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.109...v2.0.0-rc.110) (2025-06-19)

### Features

- **helper:** improve darkmode ([#540](https://github.com/vuepress/ecosystem/issues/540)) ([cc167e7](https://github.com/vuepress/ecosystem/commit/cc167e7bd2306ca5d548ab12268b2d4ad40d729f))

# [2.0.0-rc.109](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.108...v2.0.0-rc.109) (2025-06-17)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.108](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.107...v2.0.0-rc.108) (2025-06-04)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.107](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.106...v2.0.0-rc.107) (2025-06-04)

### Features

- **helper:** remove deprecated methods and improve jsdoc ([#523](https://github.com/vuepress/ecosystem/issues/523)) ([6b5e471](https://github.com/vuepress/ecosystem/commit/6b5e47165f7e7285580fe9fe0a140445db6164b6))

# [2.0.0-rc.106](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.105...v2.0.0-rc.106) (2025-05-26)

### Features

- **helper:** add isSlotContentEmpty function ([#474](https://github.com/vuepress/ecosystem/issues/474)) ([6782d7e](https://github.com/vuepress/ecosystem/commit/6782d7ed15a7d70cc2e41b2cffcb2712dda2eb02))

# [2.0.0-rc.105](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.104...v2.0.0-rc.105) (2025-05-16)

### Features

- add plugin-llms ([#466](https://github.com/vuepress/ecosystem/issues/466)) ([0de62e5](https://github.com/vuepress/ecosystem/commit/0de62e588f53d33a06c6ec9a3708c6b1b7a5be18))
- improve style ([#469](https://github.com/vuepress/ecosystem/issues/469)) ([f89110e](https://github.com/vuepress/ecosystem/commit/f89110e9f363eb9d05e64b0524a9acd6e3bdf7ad))

# [2.0.0-rc.104](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.103...v2.0.0-rc.104) (2025-05-13)

### Features

- **helper:** improve slot type ([744b5a2](https://github.com/vuepress/ecosystem/commit/744b5a2213441bc32317307ac38f12b5f1d50423))

# [2.0.0-rc.103](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.102...v2.0.0-rc.103) (2025-05-08)

### Features

- **helper:** add `RequiredSlot` type ([d504309](https://github.com/vuepress/ecosystem/commit/d5043095d4b8c4c3a4fa7a08f26d66e2c6d428fc))
- **helper:** improve slot types ([a156c84](https://github.com/vuepress/ecosystem/commit/a156c84833b1c43296c0b24de8d2dea39f9ea19f))

# [2.0.0-rc.102](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.101...v2.0.0-rc.102) (2025-05-07)

### Features

- **helper:** provide slot types ([#453](https://github.com/vuepress/ecosystem/issues/453)) ([618ad70](https://github.com/vuepress/ecosystem/commit/618ad70c165385978f2c163dce434c38abd8106c))

# [2.0.0-rc.99](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.98...v2.0.0-rc.99) (2025-05-01)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.98](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.97...v2.0.0-rc.98) (2025-04-28)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.97](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.96...v2.0.0-rc.97) (2025-04-28)

### Bug Fixes

- **helper:** fix heading normalize style ([0242dcc](https://github.com/vuepress/ecosystem/commit/0242dccbe16c161d3b5a79a2936db188d26e290b))

# [2.0.0-rc.94](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.93...v2.0.0-rc.94) (2025-04-12)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.93](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.92...v2.0.0-rc.93) (2025-04-12)

### Features

- **helper:** add RenderDefault component ([ad9d080](https://github.com/vuepress/ecosystem/commit/ad9d080c198c7080a3e5ec9ff2289b996b63f692))

# [2.0.0-rc.92](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.91...v2.0.0-rc.92) (2025-04-09)

### Features

- **helper:** add `!important` into transition properties ([#427](https://github.com/vuepress/ecosystem/issues/427)) ([8cfb4ac](https://github.com/vuepress/ecosystem/commit/8cfb4ac7054abce3e79d1230c36d71c730764264))
- **helper:** add DeepRequired type helper ([3e78f08](https://github.com/vuepress/ecosystem/commit/3e78f081f4e236370db506f4200f5041e0b7e3d9))

# [2.0.0-rc.91](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.90...v2.0.0-rc.91) (2025-04-01)

### Bug Fixes

- **helper:** conditionally apply `mode` prop in `FadeInExpandTransition` ([#423](https://github.com/vuepress/ecosystem/issues/423)) ([36a4d71](https://github.com/vuepress/ecosystem/commit/36a4d7113b2f40e0a20e4b7ce95d47366b15141b))

### Features

- **helper:** add `!important` to transition ([#419](https://github.com/vuepress/ecosystem/issues/419)) ([212345d](https://github.com/vuepress/ecosystem/commit/212345de6281ee74f229bd4e95db0054c6d797ba))

# [2.0.0-rc.90](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.89...v2.0.0-rc.90) (2025-03-28)

### Features

- **helper:** add Message class to handle message ([#417](https://github.com/vuepress/ecosystem/issues/417)) ([48aa1c4](https://github.com/vuepress/ecosystem/commit/48aa1c46034a63b501cc83ae5b51df707cdf4e78))
- **helper:** add transition helpers with components and styles ([#413](https://github.com/vuepress/ecosystem/issues/413)) ([73b05ea](https://github.com/vuepress/ecosystem/commit/73b05ea3ae6a26626eea5d1fada7ae5d69ac610a))

# [2.0.0-rc.86](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.85...v2.0.0-rc.86) (2025-03-23)

### Features

- **create-vuepress:** handle versions automatically, close [#407](https://github.com/vuepress/ecosystem/issues/407) ([dd02f6b](https://github.com/vuepress/ecosystem/commit/dd02f6b650742f9597d533af2658483d8f5905ed))

# [2.0.0-rc.85](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.84...v2.0.0-rc.85) (2025-03-17)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.83](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.82...v2.0.0-rc.83) (2025-03-11)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.82](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.81...v2.0.0-rc.82) (2025-03-06)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.81](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.80...v2.0.0-rc.81) (2025-03-04)

### Bug Fixes

- **helper:** fix a11y issue with normalize ([81d451b](https://github.com/vuepress/ecosystem/commit/81d451bdbe297397e082499b432e39e74d7e61ba))

### Features

- improve rtl support ([#388](https://github.com/vuepress/ecosystem/issues/388)) ([c2a95d4](https://github.com/vuepress/ecosystem/commit/c2a95d4840571996fc9b5504a91dfbecaede4a71))
- **plugin-git:** add built-in component `<Contributors/>` `<Changelog/>`, close [#375](https://github.com/vuepress/ecosystem/issues/375) ([#384](https://github.com/vuepress/ecosystem/issues/384)) ([56cece7](https://github.com/vuepress/ecosystem/commit/56cece7f085b761724a3a338a0237a22dde92bb4))

# [2.0.0-rc.80](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.79...v2.0.0-rc.80) (2025-02-24)

### Features

- **helper:** add useHeaders composables and improve header type ([3470520](https://github.com/vuepress/ecosystem/commit/3470520aa7d17324768d197a8ba81b847313bd01))

# [2.0.0-rc.79](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.78...v2.0.0-rc.79) (2025-02-23)

### Features

- **helper:** support ref in useLocaleConfig ([97a0975](https://github.com/vuepress/ecosystem/commit/97a0975f7c2ec0bea09b11407a8631d06e0dc293))

# [2.0.0-rc.78](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.77...v2.0.0-rc.78) (2025-02-17)

### Bug Fixes

- **helper:** fix useDarkmode in SSG ([7122dd3](https://github.com/vuepress/ecosystem/commit/7122dd3dbc8436c78f7b44f4879b35c9da87f407))

# [2.0.0-rc.77](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.76...v2.0.0-rc.77) (2025-02-16)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.74](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.73...v2.0.0-rc.74) (2025-01-24)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.73](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.72...v2.0.0-rc.73) (2025-01-16)

### Bug Fixes

- **helper:** fix getHeaders function ([#342](https://github.com/vuepress/ecosystem/issues/342)) ([df653e7](https://github.com/vuepress/ecosystem/commit/df653e780c101150c114c47b3269a4b2af7cbe45))

# [2.0.0-rc.71](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.70...v2.0.0-rc.71) (2025-01-15)

### Features

- **helper:** rebuild loading icon ([0321a54](https://github.com/vuepress/ecosystem/commit/0321a546ac59125affd7e61f8870a7675eaceb9f))

# [2.0.0-rc.70](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.69...v2.0.0-rc.70) (2025-01-13)

### Features

- **helper:** add isLinkRelative ([0568a46](https://github.com/vuepress/ecosystem/commit/0568a46c98c536fca8ff53a5d8451e96ab98e3c9))

# [2.0.0-rc.69](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.68...v2.0.0-rc.69) (2025-01-07)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.68](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.67...v2.0.0-rc.68) (2024-12-27)

### Features

- rebuild built-in locale data ([#315](https://github.com/vuepress/ecosystem/issues/315)) ([5308fb4](https://github.com/vuepress/ecosystem/commit/5308fb48310d3f0c6af4adc1a98f2e6747c85f33))

# [2.0.0-rc.66](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.65...v2.0.0-rc.66) (2024-12-13)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.65](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.64...v2.0.0-rc.65) (2024-12-09)

### Bug Fixes

- **helper:** `.sr-only` clip ([#297](https://github.com/vuepress/ecosystem/issues/297)) ([0c79df6](https://github.com/vuepress/ecosystem/commit/0c79df69d29644e78438e2e92cc17773f915b081))

# [2.0.0-rc.63](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.62...v2.0.0-rc.63) (2024-12-06)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.62](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.61...v2.0.0-rc.62) (2024-12-06)

### Features

- **helper:** add sr-only style ([04b856d](https://github.com/vuepress/ecosystem/commit/04b856deffe8beb3e1b6d42e2a760013eafeea55))

# [2.0.0-rc.61](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.60...v2.0.0-rc.61) (2024-11-23)

### Features

- **helper:** add env helpers ([13daf7e](https://github.com/vuepress/ecosystem/commit/13daf7efbdc34fae2f1287bfcff40d3858660172))
- **helper:** ensure fallback exists in getLocaleConfig ([9648e50](https://github.com/vuepress/ecosystem/commit/9648e507125fd7b70ee51b7db05bcacdce0ebcbc))

# [2.0.0-rc.60](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.58...v2.0.0-rc.60) (2024-11-06)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.57](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.56...v2.0.0-rc.57) (2024-10-24)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.56](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.55...v2.0.0-rc.56) (2024-10-21)

### Features

- bump deps and avoid using [@import](https://github.com/import) ([#276](https://github.com/vuepress/ecosystem/issues/276)) ([1e57813](https://github.com/vuepress/ecosystem/commit/1e57813485998670eb2e0c8ba6edb8775475bc51))

# [2.0.0-rc.55](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.54...v2.0.0-rc.55) (2024-10-13)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.54](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.53...v2.0.0-rc.54) (2024-10-10)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.52](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.51...v2.0.0-rc.52) (2024-09-30)

### Features

- **helper:** improve header anchor normalize ([ef2c444](https://github.com/vuepress/ecosystem/commit/ef2c444dd432b89dd49655e11bd678f3d73400bd))
- **helper:** sync mergeViteConfig with vite ([6e17c80](https://github.com/vuepress/ecosystem/commit/6e17c809daf6cd5f633051fbd29b1988e14e82df))
- use rollup to bundle files ([#267](https://github.com/vuepress/ecosystem/issues/267)) ([164252d](https://github.com/vuepress/ecosystem/commit/164252d350b73a9d6d7cbe0e713be4ee2be47c08))

# [2.0.0-rc.47](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.46...v2.0.0-rc.47) (2024-09-22)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.46](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.45...v2.0.0-rc.46) (2024-09-20)

### Features

- **helper:** add LoadingIcon and useDarkmode ([06584ba](https://github.com/vuepress/ecosystem/commit/06584bacd6566d1109bdc1fe19afe4948ba2ba86))
- **helper:** improve normalize ([5c7a902](https://github.com/vuepress/ecosystem/commit/5c7a9028a52d61d58f346c3f9857bd2bd7be9432))
- **theme-default:** improve palette ([36db48e](https://github.com/vuepress/ecosystem/commit/36db48ec46312c2777edb32785ed0a29ef3fc704))

# [2.0.0-rc.45](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.44...v2.0.0-rc.45) (2024-09-20)

### Bug Fixes

- **helper:** fix grey text color ([f804b9b](https://github.com/vuepress/ecosystem/commit/f804b9b2cdf7e9ba1b86928973f52e8923b69963))
- **helper:** fix table style normalize ([7bf684d](https://github.com/vuepress/ecosystem/commit/7bf684dd46fc9052e1af018b5f7924fc4e3c308f))
- **helper:** improve code text contrast ([bbddb62](https://github.com/vuepress/ecosystem/commit/bbddb62e98899d2857e2ee3e1cac33dc533775f0))

### Features

- **plugin-markdown-hint:** rebuild styles ([3b08611](https://github.com/vuepress/ecosystem/commit/3b08611963bf63e21fafa6721557d95f3e4f8ed2))
- **theme-default:** improve badge appearance ([37b13ad](https://github.com/vuepress/ecosystem/commit/37b13adcb716a12e9b488c5e42439940f9a33c1f))

# [2.0.0-rc.44](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.43...v2.0.0-rc.44) (2024-09-18)

### Features

- improve default normalize with guideline ([f239706](https://github.com/vuepress/ecosystem/commit/f2397065a50508a05fc28a94500c301111999ee5))

# [2.0.0-rc.43](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.42...v2.0.0-rc.43) (2024-09-12)

### Bug Fixes

- fix code and table color normalize, close [#243](https://github.com/vuepress/ecosystem/issues/243) ([bbd69e0](https://github.com/vuepress/ecosystem/commit/bbd69e053c15cda1b14837ad64ac6da4e827ff8d))

# [2.0.0-rc.42](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.41...v2.0.0-rc.42) (2024-08-22)

### Features

- init guidelines ([#198](https://github.com/vuepress/ecosystem/issues/198)) ([e8258c1](https://github.com/vuepress/ecosystem/commit/e8258c1b663ad218b1607a2619c02fccaf7d9831))

# [2.0.0-rc.41](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.40...v2.0.0-rc.41) (2024-08-14)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.40](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.39...v2.0.0-rc.40) (2024-07-24)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.39](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.38...v2.0.0-rc.39) (2024-07-19)

### Features

- **helper:** improve body normalize ([adfa670](https://github.com/vuepress/ecosystem/commit/adfa6707c64a7c8f81a2706d51927ddf36e14d27))
- **helper:** improve normalize with motion reduce ([29058bc](https://github.com/vuepress/ecosystem/commit/29058bc9471700f590753a553135a5288833fac8))
- make styles built-in for highlighter plugins ([#217](https://github.com/vuepress/ecosystem/issues/217)) ([25e1ea2](https://github.com/vuepress/ecosystem/commit/25e1ea2c755bb7858b397a93982d6b92ec8d18c5))

# [2.0.0-rc.38](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.37...v2.0.0-rc.38) (2024-07-13)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.37](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.36...v2.0.0-rc.37) (2024-06-21)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.36](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.35...v2.0.0-rc.36) (2024-06-18)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.34](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.33...v2.0.0-rc.34) (2024-06-04)

### Features

- **helper:** add `getHeaders()` ([#189](https://github.com/vuepress/ecosystem/issues/189)) ([421fece](https://github.com/vuepress/ecosystem/commit/421fece35335278b6c77af636b4a3d200b1104ea))

# [2.0.0-rc.33](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.32...v2.0.0-rc.33) (2024-05-30)

### Features

- **helper:** add normalize.css ([#158](https://github.com/vuepress/ecosystem/issues/158)) ([47b9007](https://github.com/vuepress/ecosystem/commit/47b9007b6f1c9d08d96e255bb2c9e10f964881e0))
- **helper:** normalize tab-size in pre ([4867254](https://github.com/vuepress/ecosystem/commit/486725428a95ead5ffd3f99ae14c0cb2037f284c))

# [2.0.0-rc.31](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.30...v2.0.0-rc.31) (2024-05-27)

### Features

- support vuepress2 rc12 ([#156](https://github.com/vuepress/ecosystem/issues/156)) ([6a5b916](https://github.com/vuepress/ecosystem/commit/6a5b9161eb74eb44e40111257fdf11a616f5ee91))

# [2.0.0-rc.30](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.29...v2.0.0-rc.30) (2024-05-16)

### Features

- update to latest vuepress rc ([#144](https://github.com/vuepress/ecosystem/issues/144)) ([129d05d](https://github.com/vuepress/ecosystem/commit/129d05d6d6da0565a7b443f5d2265d27a4d40893))

# [2.0.0-rc.28](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.27...v2.0.0-rc.28) (2024-05-08)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.27](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.26...v2.0.0-rc.27) (2024-05-06)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.26](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.25...v2.0.0-rc.26) (2024-04-21)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.24](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.23...v2.0.0-rc.24) (2024-04-06)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.23](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.22...v2.0.0-rc.23) (2024-04-02)

### Bug Fixes

- **helper:** fix import path ([d7ece9f](https://github.com/vuepress/ecosystem/commit/d7ece9f8301ee4afa1b5d78ff0ca5c7cf62b7b86))
- **theme-default:** fix PageNav relative url ([966525e](https://github.com/vuepress/ecosystem/commit/966525e63ccab141f071917f6ef649ff448897ab))

# [2.0.0-rc.22](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.21...v2.0.0-rc.22) (2024-04-01)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.21](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.20...v2.0.0-rc.21) (2024-03-25)

### Features

- **plugin-seo:** use excerpt content as description if present ([0aa59c8](https://github.com/vuepress/ecosystem/commit/0aa59c8f269de814e201d44f63c7fae7e0105592))

# [2.0.0-rc.19](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.18...v2.0.0-rc.19) (2024-03-10)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.18](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.17...v2.0.0-rc.18) (2024-02-29)

### Bug Fixes

- **plugin-seo:** only generate description when page has content ([63471d3](https://github.com/vuepress/ecosystem/commit/63471d30f6d78d91889e7d4d388551a27adc6397))

# [2.0.0-rc.17](https://github.com/vuepress/ecosystem/compare/v2.0.0-ci-test.0...v2.0.0-rc.17) (2024-02-21)

### Features

- **helper:** add wait utils ([75a409a](https://github.com/vuepress/ecosystem/commit/75a409ac992ebfbb581febd4a500dc009915a8f3))

# [2.0.0-rc.15](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.14...v2.0.0-rc.15) (2024-02-19)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.14](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.13...v2.0.0-rc.14) (2024-02-08)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.12](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.11...v2.0.0-rc.12) (2024-02-06)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.11](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.10...v2.0.0-rc.11) (2024-02-05)

**Note:** Version bump only for package @vuepress/helper

# [2.0.0-rc.10](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.9...v2.0.0-rc.10) (2024-02-05)

### Features

- compatible with visual routes ([#57](https://github.com/vuepress/ecosystem/issues/57)) ([f1281be](https://github.com/vuepress/ecosystem/commit/f1281be141b9a5cb71d80048a2042b669cd4823e))

### Reverts

- "test: update snapshots" ([8cf90fb](https://github.com/vuepress/ecosystem/commit/8cf90fbcc050232ab63927da0b810d0472f4a4ef))

# [2.0.0-rc.9](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.8...v2.0.0-rc.9) (2024-02-03)

### Bug Fixes

- **helper:** fix getPageExcerpt in edge case ([8004b12](https://github.com/vuepress/ecosystem/commit/8004b12d2c13d1cdd4ff7b635745fe3cd972c6c8))

# [2.0.0-rc.7](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.6...v2.0.0-rc.7) (2024-02-02)

### Bug Fixes

- **helper:** ensure rootNodes ([afc6f9d](https://github.com/vuepress/ecosystem/commit/afc6f9d697885b112194ad5cd12fe2371ad9f903))

### Features

- **helper:** add bun support ([ebedb81](https://github.com/vuepress/ecosystem/commit/ebedb81564d2817d7bfbd0a564ca6f33b558948d))

# [2.0.0-rc.6](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.5...v2.0.0-rc.6) (2024-01-31)

### Features

- **helper:** add hasGlobalComponent ([#46](https://github.com/vuepress/ecosystem/issues/46)) ([2472fce](https://github.com/vuepress/ecosystem/commit/2472fce4b1d4482cb5120f736e3c3e0fe4157736))
- **helper:** export slash related functions ([4268fdc](https://github.com/vuepress/ecosystem/commit/4268fdc9a7599f84cbd6b24c12ff9400d3340b7f))
- **helper:** improve getDate utils ([efb5b2e](https://github.com/vuepress/ecosystem/commit/efb5b2e55a5edfcac7db0d31c69079ff2ac64f2b))
- **helper:** improve vite optimizeDeps ([8973871](https://github.com/vuepress/ecosystem/commit/89738718f61b6ed955df89317ab078f0c06a7030))

# [2.0.0-rc.5](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.4...v2.0.0-rc.5) (2024-01-31)

### Bug Fixes

- **helper:** improve types of useLocaleConfig ([0fcc7f6](https://github.com/vuepress/ecosystem/commit/0fcc7f6bdb5f1a18899ad6e74849003d5e0e70e3))

### Features

- **helper:** add data utils ([#43](https://github.com/vuepress/ecosystem/issues/43)) ([ebd6f63](https://github.com/vuepress/ecosystem/commit/ebd6f630652a1d8ee858ff2e9a3f260014d1353e))
- **helper:** add locales helper ([#44](https://github.com/vuepress/ecosystem/issues/44)) ([f1be46f](https://github.com/vuepress/ecosystem/commit/f1be46f1c80a3a373da49852d6cb96967c2c74d3))

# [2.0.0-rc.4](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.3...v2.0.0-rc.4) (2024-01-31)

### Features

- **helper:** add shared export ([da50bcf](https://github.com/vuepress/ecosystem/commit/da50bcf7fe18ff743696092ca5aa78a45d518657))

# [2.0.0-rc.3](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.2...v2.0.0-rc.3) (2024-01-31)

### Bug Fixes

- **helper:** add missing export ([049da22](https://github.com/vuepress/ecosystem/commit/049da224a22e0ce0a1927df2f24c3764d97f4f5b))
- **helper:** add missing exports ([2dc8ea5](https://github.com/vuepress/ecosystem/commit/2dc8ea53493b5e625ed8d8e5fbe701d0a8ccf9d5))

### Features

- **helper:** add date helper ([20e5e46](https://github.com/vuepress/ecosystem/commit/20e5e46e4b5f2e321dae7b4943454626cdb1e5dc))
- **helper:** add getPageText ([#39](https://github.com/vuepress/ecosystem/issues/39)) ([d666d1b](https://github.com/vuepress/ecosystem/commit/d666d1bcc55122e0ebcff386b6190d0c9d7ddb67))
- **helper:** add helper package ([#33](https://github.com/vuepress/ecosystem/issues/33)) ([fadf122](https://github.com/vuepress/ecosystem/commit/fadf1225c643ab0bf9c4c0f46d0b3b3f1aa15ac6))
- **helper:** add logger utils ([#35](https://github.com/vuepress/ecosystem/issues/35)) ([a92c710](https://github.com/vuepress/ecosystem/commit/a92c710298a07dbbce5434c18a504cade47effe4))
