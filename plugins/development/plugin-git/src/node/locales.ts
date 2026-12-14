import type { DefaultLocaleInfo } from '@vuepress/helper'

import type { GitLocaleData } from '../shared/index.js'

/**
 * Default locale data of the git plugin
 *
 * Git 插件的默认多语言配置
 */
export const gitLocaleInfo: DefaultLocaleInfo<GitLocaleData> = [
  [
    ['en', 'en-US'],
    {
      contributors: 'Contributors',
      changelog: 'Changelog',
      timeOn: 'on',
      viewChangelog: 'View All Changelog',
      latestUpdateAt: 'Last Updated',
    },
  ],
  [
    ['zh', 'zh-CN', 'zh-Hans'],
    {
      contributors: '贡献者',
      changelog: '更新日志',
      timeOn: '于',
      viewChangelog: '查看所有更新日志',
      latestUpdateAt: '最近更新',
    },
  ],
  [
    ['zh-TW', 'zh-Hant'],
    {
      contributors: '貢獻者',
      changelog: '更新日誌',
      timeOn: '於',
      viewChangelog: '查看所有更新日誌',
      latestUpdateAt: '最近更新',
    },
  ],
  [
    ['de', 'de-DE'],
    {
      contributors: 'Mitwirkende',
      changelog: 'Änderungen',
      timeOn: 'am',
      viewChangelog: 'Alle Änderungen anzeigen',
      latestUpdateAt: 'Zuletzt aktualisiert',
    },
  ],
  [
    ['de-AT'],
    {
      contributors: 'Mitwirkende',
      changelog: 'Änderungen',
      timeOn: 'am',
      viewChangelog: 'Alle Änderungen anzeigen',
      latestUpdateAt: 'Zuletzt aktualisiert',
    },
  ],
  [
    ['vi', 'vi-VN'],
    {
      contributors: 'Người tham gia',
      changelog: 'Lịch sử thay đổi',
      timeOn: 'vào',
      viewChangelog: 'Xem tất cả lịch sử thay đổi',
      latestUpdateAt: 'Cập nhật gần nhất',
    },
  ],
  [
    ['uk', 'uk-UA'],
    {
      contributors: 'Учасники',
      changelog: 'Історія змін',
      timeOn: 'в',
      viewChangelog: 'Показати всю історію змін',
      latestUpdateAt: 'Останнє оновлення',
    },
  ],
  [
    ['ru', 'ru-RU'],
    {
      contributors: 'Участники',
      changelog: 'История изменений',
      timeOn: 'в',
      viewChangelog: 'Показать всю историю изменений',
      latestUpdateAt: 'Последнее обновление',
    },
  ],
  [
    ['pt', 'pt-PT'],
    {
      contributors: 'Colaboradores',
      changelog: 'Registo de alterações',
      timeOn: 'em',
      viewChangelog: 'Ver todas as alterações',
      latestUpdateAt: 'Última atualização',
    },
  ],
  [
    ['pt-BR'],
    {
      contributors: 'Colaboradores',
      changelog: 'Log de alterações',
      timeOn: 'em',
      viewChangelog: 'Ver todas as alterações',
      latestUpdateAt: 'Atualizado em',
    },
  ],
  [
    ['pl', 'pl-PL'],
    {
      contributors: 'Współpracownicy',
      changelog: 'Zmiany',
      timeOn: 'w',
      viewChangelog: 'Zobacz wszystkie zmiany',
      latestUpdateAt: 'Ostatnio zaktualizowano',
    },
  ],
  [
    ['sk', 'sk-SK'],
    {
      contributors: 'Prispievatelia',
      changelog: 'Zmeny',
      timeOn: 'dňa',
      viewChangelog: 'Zobraziť všetky zmeny',
      latestUpdateAt: 'Posledná aktualizácia',
    },
  ],
  [
    ['fr', 'fr-FR'],
    {
      contributors: 'Contributeurs',
      changelog: 'Historique des modifications',
      timeOn: 'le',
      viewChangelog: "Voir tout l'historique des modifications",
      latestUpdateAt: 'Dernière mise à jour',
    },
  ],
  [
    ['es', 'es-ES'],
    {
      contributors: 'Colaboradores',
      changelog: 'Historial de cambios',
      timeOn: 'el',
      viewChangelog: 'Ver todo el historial de cambios',
      latestUpdateAt: 'Última actualización',
    },
  ],
  [
    ['it', 'it-IT'],
    {
      contributors: 'Collaboratori',
      changelog: 'Registro delle modifiche',
      timeOn: 'il',
      viewChangelog: 'Visualizza tutte le modifiche',
      latestUpdateAt: 'Ultimo aggiornamento',
    },
  ],
  [
    ['ja', 'ja-JP'],
    {
      contributors: '貢献者',
      changelog: '変更履歴',
      timeOn: '日',
      viewChangelog: '全ての変更履歴を表示',
      latestUpdateAt: '最終更新',
    },
  ],
  [
    ['tr', 'tr-TR'],
    {
      contributors: 'Katkıda bulunanlar',
      changelog: 'Değişiklik günlüğü',
      timeOn: 'de',
      viewChangelog: 'Tüm değişiklik günlüğünü göster',
      latestUpdateAt: 'Son güncelleme',
    },
  ],
  [
    ['ko', 'ko-KR'],
    {
      contributors: '기여자',
      changelog: '변경 기록',
      timeOn: '에서',
      viewChangelog: '전체 변경 기록 보기',
      latestUpdateAt: '최근 수정',
    },
  ],
  [
    ['fi', 'fi-FI'],
    {
      contributors: 'Osallistujat',
      changelog: 'Muutokset',
      timeOn: 'kun',
      viewChangelog: 'Näytä kaikki muutokset',
      latestUpdateAt: 'Viimeksi päivitetty',
    },
  ],
  [
    ['hu', 'hu-HU'],
    {
      contributors: 'Szerkesztők',
      changelog: 'Módosítások',
      timeOn: 'ben',
      viewChangelog: 'Minden módosítás megtekintése',
      latestUpdateAt: 'Legutóbbi frissítés',
    },
  ],
  [
    ['id', 'id-ID'],
    {
      contributors: 'Kontributor',
      changelog: 'Perubahan',
      timeOn: 'pada',
      viewChangelog: 'Lihat semua perubahan',
      latestUpdateAt: 'Terakhir diperbarui',
    },
  ],
  [
    ['nl', 'nl-NL'],
    {
      contributors: 'Bijdragers',
      changelog: 'Wijzigingen',
      timeOn: 'op',
      viewChangelog: 'Bekijk alle wijzigingen',
      latestUpdateAt: 'Laatst bijgewerkt',
    },
  ],
]
