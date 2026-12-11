// oxlint-disable no-unexpected-multiline
import type {
  DynamicImportLanguageRegistration,
  LanguageRegistration,
} from 'shiki'
import { bundledLanguages } from 'shiki'
import { runAsWorker } from 'synckit'

const resolveLang = async (lang: string): Promise<LanguageRegistration[]> =>
  (
    bundledLanguages as Record<
      string,
      DynamicImportLanguageRegistration | undefined
    >
  )
    [lang]?.()
    .then((mod) => mod.default) ?? []

runAsWorker(resolveLang)

/**
 * Resolve a Shiki language name into its registrations
 *
 * 将 Shiki 语言名称解析为其注册信息
 */
export type ShikiResolveLang = typeof resolveLang
