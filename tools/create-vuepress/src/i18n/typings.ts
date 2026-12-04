import type { PackageManager } from '../utils/index.js'

export type Lang = 'en' | 'zh'

export interface CreateLocaleOptions {
  flow: {
    getVersion: string
    createPackage: string
    generateTemplate: string
    install: string
    devServer: string
  }

  question: {
    i18n: string
    packageManager: string
    name: string
    version: string
    description: string
    license: string
    workflow: string
    bundler: string
    preset: string
    devServer: string
  }

  hint: {
    install: string
    finish: string
    corepack: (packageManager: PackageManager) => string
    pnpmSetup: (version: string) => string
    devServer: (packageManager: PackageManager) => string
  }

  error: {
    name: string
    version: string
    bundler: string
    preset: string
    theme: (themePackageName: string) => string
    unsupportedTheme: (themePackageName: string) => string
    dirMissing: (packageManager: PackageManager) => string
    dirNotEmpty: (targetDir: string) => string
  }
}
