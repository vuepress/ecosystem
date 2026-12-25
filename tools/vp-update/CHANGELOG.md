# Change Log

All notable changes to this project will be documented in this file. See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [2.0.0-rc.145](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.144...v2.0.0-rc.145) (2026-12-16)

### 🐛 Bug Fixes

- **vp-update:** correct the deprecated package warning message ([#1587](https://github.com/vuepress/ecosystem/issues/1587)) ([4b3d074](https://github.com/vuepress/ecosystem/commit/4b3d07476ee98404104d778910a2fdde61fd6180))
- **vp-update:** update official tool packages ([#1570](https://github.com/vuepress/ecosystem/issues/1570)) ([6cffb0f](https://github.com/vuepress/ecosystem/commit/6cffb0f013f73b8e8982fb627eff94f9d5dcb692))

### Documentation

- **vp-update:** explain how official packages are upgraded ([#1599](https://github.com/vuepress/ecosystem/issues/1599)) ([d032798](https://github.com/vuepress/ecosystem/commit/d0327980895428bcfd0539fd04a3d80c012671d1))

### Miscellaneous Chores

- upgrade dependencies ([#1747](https://github.com/vuepress/ecosystem/issues/1747)) ([3a87613](https://github.com/vuepress/ecosystem/commit/3a87613a2d1d5c5b9326699037c48559eee0bf9a))

## [2.0.0-rc.144](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.143...v2.0.0-rc.144) (2026-12-08)

### 🐛 Bug Fixes

- **helper:** cache a negative package manager detection ([#1321](https://github.com/vuepress/ecosystem/issues/1321)) ([da64b28](https://github.com/vuepress/ecosystem/commit/da64b28bc6e18664ea01972b2104ef6e66f37543))
- **helper:** detect the Bun text lock file as well ([#1323](https://github.com/vuepress/ecosystem/issues/1323)) ([225d58c](https://github.com/vuepress/ecosystem/commit/225d58c9faa00e095e88ea0009c154d015129dbc))
- **helper:** prefer maintained package managers when detecting from lock files ([#1395](https://github.com/vuepress/ecosystem/issues/1395)) ([bb00349](https://github.com/vuepress/ecosystem/commit/bb00349fdf3479abd3b6f9048614109dc081ab76))
- **vp-update:** fall back when the next registry tag is missing ([#1318](https://github.com/vuepress/ecosystem/issues/1318)) ([b23d26e](https://github.com/vuepress/ecosystem/commit/b23d26ee3eeec4d6fca7c15b7eef1131d7fd9374))
- **vp-update:** request registry versions with a timeout ([#1339](https://github.com/vuepress/ecosystem/issues/1339)) ([0a6599c](https://github.com/vuepress/ecosystem/commit/0a6599c2def5d5f7026081052a02b1fae8735c16))

### 🚀 Performance Improvements

- **vp-update:** memoize the registry probe ([#1320](https://github.com/vuepress/ecosystem/issues/1320)) ([543036f](https://github.com/vuepress/ecosystem/commit/543036fd54c58c99bd84f6738c68ca3e561f51eb))

### Code Refactoring

- **helper:** deduplicate package manager utilities ([#1355](https://github.com/vuepress/ecosystem/issues/1355)) ([cfc38c0](https://github.com/vuepress/ecosystem/commit/cfc38c0533df6d212eb555077e1c2d73a9dd8a7a))

## [2.0.0-rc.143](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.142...v2.0.0-rc.143) (2026-12-04)

### 🐛 Bug Fixes

- **helper:** search parent directories for the package manager ([#1194](https://github.com/vuepress/ecosystem/issues/1194)) ([20d6846](https://github.com/vuepress/ecosystem/commit/20d68467996e9958f1bedf2d5502a90684c0f55d))
- **vp-update:** avoid the Windows shell warning and versionless yarn ([#1310](https://github.com/vuepress/ecosystem/issues/1310)) ([a33c4b1](https://github.com/vuepress/ecosystem/commit/a33c4b1dfee4c6a3a986aa7a7da061ffa93612fe))
- **vp-update:** run the commands in the target dir ([#1208](https://github.com/vuepress/ecosystem/issues/1208)) ([701e64b](https://github.com/vuepress/ecosystem/commit/701e64b153946e06b73f0695dea9b2cec99d98da))
- **vp-update:** validate the package manager setting and support Yarn Classic ([#1295](https://github.com/vuepress/ecosystem/issues/1295)) ([2dbb160](https://github.com/vuepress/ecosystem/commit/2dbb160622474f5b0fe3709e016d3c1e8a8a0a37))

## [2.0.0-rc.138](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.137...v2.0.0-rc.138) (2026-11-13)

### ✨ Features

- support rspack bundler and upgrade dependencies ([#1100](https://github.com/vuepress/ecosystem/issues/1100)) ([73269fc](https://github.com/vuepress/ecosystem/commit/73269fc84d3373a21298215eb59958bcaf9f3d80))

### Build System

- bump non-major dependencies ([#1086](https://github.com/vuepress/ecosystem/issues/1086)) ([610d109](https://github.com/vuepress/ecosystem/commit/610d109648def86c7208ce8831b9f7f54b540d2b))

# [2.0.0-rc.134](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.133...v2.0.0-rc.134) (2026-09-07)

**Note:** Version bump only for package vp-update

# [2.0.0-rc.131](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.130...v2.0.0-rc.131) (2026-07-01)

### Performance Improvements

- improve io performance ([cdf840c](https://github.com/vuepress/ecosystem/commit/cdf840cde9436abbfb20c63365b4c91551d3d77e))

# [2.0.0-rc.130](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.129...v2.0.0-rc.130) (2026-05-14)

**Note:** Version bump only for package vp-update

# [2.0.0-rc.127](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.126...v2.0.0-rc.127) (2026-03-31)

**Note:** Version bump only for package vp-update

# [2.0.0-rc.126](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.125...v2.0.0-rc.126) (2026-03-26)

### Performance Improvements

- **vp-update:** read registry from env variables first ([#628](https://github.com/vuepress/ecosystem/issues/628)) ([fc634c3](https://github.com/vuepress/ecosystem/commit/fc634c3100808ff5c99f84e4c7e84defbc888c06))

# [2.0.0-rc.125](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.124...v2.0.0-rc.125) (2026-03-06)

**Note:** Version bump only for package vp-update

# [2.0.0-rc.124](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.123...v2.0.0-rc.124) (2026-03-02)

**Note:** Version bump only for package vp-update

# [2.0.0-rc.123](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.122...v2.0.0-rc.123) (2026-02-12)

**Note:** Version bump only for package vp-update

# [2.0.0-rc.122](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.121...v2.0.0-rc.122) (2026-02-01)

**Note:** Version bump only for package vp-update

# [2.0.0-rc.118](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.117...v2.0.0-rc.118) (2025-10-31)

**Note:** Version bump only for package vp-update

# [2.0.0-rc.116](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.115...v2.0.0-rc.116) (2025-10-30)

**Note:** Version bump only for package vp-update

# [2.0.0-rc.114](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.113...v2.0.0-rc.114) (2025-10-15)

**Note:** Version bump only for package vp-update

# [2.0.0-rc.113](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.112...v2.0.0-rc.113) (2025-10-15)

**Note:** Version bump only for package vp-update

# [2.0.0-rc.112](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.111...v2.0.0-rc.112) (2025-07-09)

**Note:** Version bump only for package vp-update

# [2.0.0-rc.111](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.110...v2.0.0-rc.111) (2025-07-09)

**Note:** Version bump only for package vp-update

# [2.0.0-rc.106](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.105...v2.0.0-rc.106) (2025-05-26)

**Note:** Version bump only for package vp-update

# [2.0.0-rc.105](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.104...v2.0.0-rc.105) (2025-05-16)

**Note:** Version bump only for package vp-update

# [2.0.0-rc.103](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.102...v2.0.0-rc.103) (2025-05-08)

**Note:** Version bump only for package vp-update

# [2.0.0-rc.98](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.97...v2.0.0-rc.98) (2025-04-28)

**Note:** Version bump only for package vp-update

# [2.0.0-rc.94](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.93...v2.0.0-rc.94) (2025-04-12)

**Note:** Version bump only for package vp-update

# [2.0.0-rc.91](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.90...v2.0.0-rc.91) (2025-04-01)

**Note:** Version bump only for package vp-update

# [2.0.0-rc.76](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.75...v2.0.0-rc.76) (2025-02-10)

**Note:** Version bump only for package vp-update

# [2.0.0-rc.74](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.73...v2.0.0-rc.74) (2025-01-24)

**Note:** Version bump only for package vp-update

# [2.0.0-rc.71](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.70...v2.0.0-rc.71) (2025-01-15)

**Note:** Version bump only for package vp-update

# [2.0.0-rc.70](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.69...v2.0.0-rc.70) (2025-01-13)

### Features

- replace cac with commander ([#334](https://github.com/vuepress/ecosystem/issues/334)) ([f14cb3d](https://github.com/vuepress/ecosystem/commit/f14cb3d5acb8a776afe42d7d55b671440571eda9))

# [2.0.0-rc.68](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.67...v2.0.0-rc.68) (2024-12-27)

### Features

- **vp-update:** bump sass related packages ([52557d7](https://github.com/vuepress/ecosystem/commit/52557d7d4c412e7e7e367d5a26f794148c85249b))

# [2.0.0-rc.63](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.62...v2.0.0-rc.63) (2024-12-06)

**Note:** Version bump only for package vp-update

# [2.0.0-rc.52](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.51...v2.0.0-rc.52) (2024-09-30)

### Features

- use rollup to bundle files ([#267](https://github.com/vuepress/ecosystem/issues/267)) ([164252d](https://github.com/vuepress/ecosystem/commit/164252d350b73a9d6d7cbe0e713be4ee2be47c08))

# [2.0.0-rc.43](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.42...v2.0.0-rc.43) (2024-09-12)

**Note:** Version bump only for package vp-update

# [2.0.0-rc.42](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.41...v2.0.0-rc.42) (2024-08-22)

**Note:** Version bump only for package vp-update

# [2.0.0-rc.39](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.38...v2.0.0-rc.39) (2024-07-19)

**Note:** Version bump only for package vp-update

# [2.0.0-rc.38](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.37...v2.0.0-rc.38) (2024-07-13)

**Note:** Version bump only for package vp-update

# [2.0.0-rc.30](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.29...v2.0.0-rc.30) (2024-05-16)

### Bug Fixes

- **vp-update:** fix yarn berry registry command ([4298469](https://github.com/vuepress/ecosystem/commit/4298469921ea5361a8e5f6650349888286721796))

# [2.0.0-rc.28](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.27...v2.0.0-rc.28) (2024-05-08)

**Note:** Version bump only for package vp-update

# [2.0.0-rc.18](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.17...v2.0.0-rc.18) (2024-02-29)

**Note:** Version bump only for package vp-update

# [2.0.0-rc.15](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.14...v2.0.0-rc.15) (2024-02-19)

### Bug Fixes

- **vp-update:** fix getRegistry ([3dda81f](https://github.com/vuepress/ecosystem/commit/3dda81f2eedfc9fcc96d588a8a5172219036db99))

# [2.0.0-rc.14](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.13...v2.0.0-rc.14) (2024-02-08)

**Note:** Version bump only for package vp-update

# [2.0.0-rc.7](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.6...v2.0.0-rc.7) (2024-02-02)

### Features

- **vp-update:** add vp-update package ([#51](https://github.com/vuepress/ecosystem/issues/51)) ([c0f94d6](https://github.com/vuepress/ecosystem/commit/c0f94d6ec43609fd88c7fea2ad65521579a92f7f))
