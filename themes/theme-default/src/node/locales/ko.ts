import type { DefaultLocaleInfo } from '@vuepress/helper'

import type { ThemeI18n } from '../../shared/locales.js'

export const koI18n: DefaultLocaleInfo<ThemeI18n> = [
  [
    ['ko', 'ko-KR'],
    {
      darkModeSwitchLabel: '모양',
      lightModeSwitchTitle: '라이트 테마로 전환',
      darkModeSwitchTitle: '다크 테마로 전환',
      sidebarMenuLabel: '메뉴',
      returnToTopLabel: '맨 위로',
      langMenuLabel: '언어 변경',
      navMenuLabel: '주요 탐색',
      sidebarNavLabel: '사이드바 탐색',
      pagerLabel: '페이지 이동',
      mobileMenuLabel: '메뉴',
      extraMenuLabel: '추가 옵션',
      skipToContentLabel: '콘텐츠로 건너뛰기',
      editLinkText: '이 페이지 편집',
      lastUpdatedText: '최근 수정',
      contributorsText: '기여자',
      docFooterPrev: '이전 페이지',
      docFooterNext: '다음 페이지',
      outlineLabel: '이 페이지에서',
      notFoundTitle: '페이지를 찾을 수 없음',
      notFoundQuote:
        '하지만 방향을 바꾸지 않고 계속 찾는다면, 결국 가야 할 곳에 도착할지도 모릅니다.',
      notFoundLinkText: '집으로 데려다줘',
    },
  ],
]
