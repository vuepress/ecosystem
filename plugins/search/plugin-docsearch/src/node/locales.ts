/* oxlint-disable max-lines */
import type { DefaultLocaleInfo } from '@vuepress/helper'

import type { DocSearchLocaleData } from '../shared/index.js'

export const docSearchLocaleInfo: DefaultLocaleInfo<DocSearchLocaleData> = [
  // @ts-expect-error: en locale is built-in supported
  [['en', 'en-US'], {}],
  [
    ['zh', 'zh-CN', 'zh-Hans'],
    {
      placeholder: '搜索文档',
      translations: {
        button: {
          buttonText: '搜索文档',
          buttonAriaLabel: '搜索文档',
        },
        modal: {
          // @ts-expect-error: enterKeyHint do not need to be provided per locale
          searchBox: {
            clearButtonTitle: '清除查询条件',
            clearButtonAriaLabel: '清除查询条件',
            closeButtonText: '关闭',
            closeButtonAriaLabel: '关闭',
            placeholderText: '搜索文档',
            searchInputLabel: '搜索',
          },
          footer: {
            selectText: '选择',
            submitQuestionText: '提交问题',
            selectKeyAriaLabel: '回车键',
            navigateText: '切换',
            navigateUpKeyAriaLabel: '上箭头',
            navigateDownKeyAriaLabel: '下箭头',
            closeText: '关闭',
            backToSearchText: '返回搜索',
            closeKeyAriaLabel: 'ESC 键',
            poweredByText: '搜索提供者',
          },
          facets: {
            defaultValueLabel: '全部',
            facetMenuTriggerAriaLabel: '筛选条件',
            clearAllLabel: '清除全部',
            facetsAriaLabel: '搜索筛选条件',
            selectedFacetsAriaLabel: '已选搜索筛选条件',
            clearFacetAriaLabel: '清除筛选条件：',
          },
          startScreen: {
            recentConversationsTitle: '最近对话',
            removeRecentConversationButtonTitle: '移除对话',
            recentSearchesTitle: '搜索历史',
            noRecentSearchesText: '没有搜索历史',
            saveRecentSearchButtonTitle: '保存至搜索历史',
            removeRecentSearchButtonTitle: '从搜索历史中移除',
            favoriteSearchesTitle: '收藏',
            removeFavoriteSearchButtonTitle: '从收藏中移除',
          },
          errorScreen: {
            titleText: '无法获取结果',
            helpText: '你可能需要检查你的网络连接',
          },
          noResultsScreen: {
            noResultsText: '无法找到相关结果为',
            suggestedQueryText: '你可以尝试查询',
            reportMissingResultsText: '你认为该查询应该有结果？',
            reportMissingResultsLinkText: '告知我们',
          },
        },
      },
    },
  ],
  [
    ['zh-TW', 'zh-Hant'],
    {
      placeholder: '搜尋文件',
      translations: {
        button: {
          buttonText: '搜尋文件',
          buttonAriaLabel: '搜尋文件',
        },
        modal: {
          // @ts-expect-error: enterKeyHint do not need to be provided per locale
          searchBox: {
            searchInputLabel: '搜尋',
            clearButtonTitle: '清除查詢條件',
            clearButtonAriaLabel: '清除查詢條件',
            closeButtonText: '關閉',
            closeButtonAriaLabel: '關閉',
            placeholderText: '搜尋文件',
          },
          footer: {
            selectText: '選擇',
            submitQuestionText: '提交問題',
            selectKeyAriaLabel: '回車鍵',
            navigateText: '切換',
            navigateUpKeyAriaLabel: '上箭頭',
            navigateDownKeyAriaLabel: '下箭頭',
            closeText: '關閉',
            backToSearchText: '返回搜尋',
            closeKeyAriaLabel: 'ESC 鍵',
            poweredByText: '搜尋提供者',
          },
          facets: {
            defaultValueLabel: '全部',
            facetMenuTriggerAriaLabel: '篩選條件',
            clearAllLabel: '清除全部',
            facetsAriaLabel: '搜尋篩選條件',
            selectedFacetsAriaLabel: '已選搜尋篩選條件',
            clearFacetAriaLabel: '清除篩選條件：',
          },
          startScreen: {
            recentConversationsTitle: '最近對話',
            removeRecentConversationButtonTitle: '移除對話',
            recentSearchesTitle: '搜尋歷史',
            noRecentSearchesText: '沒有搜尋歷史',
            saveRecentSearchButtonTitle: '保存至搜尋歷史',
            removeRecentSearchButtonTitle: '從搜尋歷史中移除',
            favoriteSearchesTitle: '收藏',
            removeFavoriteSearchButtonTitle: '從收藏中移除',
          },
          errorScreen: {
            titleText: '無法獲取結果',
            helpText: '你可能需要檢查你的網絡連接',
          },
          noResultsScreen: {
            noResultsText: '無法找到相關結果',
            suggestedQueryText: '你可以嘗試查詢',
            reportMissingResultsText: '你認為該查詢應該有結果？',
            reportMissingResultsLinkText: '點擊反饋',
          },
        },
      },
    },
  ],
  [
    ['de', 'de-DE'],
    {
      placeholder: 'Durchsuchen der Dokumentation',
      translations: {
        button: {
          buttonText: 'Durchsuchen',
          buttonAriaLabel: 'Durchsuchen',
        },
        modal: {
          // @ts-expect-error: enterKeyHint do not need to be provided per locale
          searchBox: {
            searchInputLabel: 'Suche',
            clearButtonTitle: 'Suchkriterien zurücksetzen',
            clearButtonAriaLabel: 'Suchkriterien zurücksetzen',
            closeButtonText: 'Schließen',
            closeButtonAriaLabel: 'Schließen',
            placeholderText: 'Dokumentation durchsuchen',
          },
          footer: {
            selectText: 'Auswählen',
            submitQuestionText: 'Frage senden',
            selectKeyAriaLabel: 'Eingabetaste',
            navigateText: 'Navigieren',
            navigateUpKeyAriaLabel: 'Nach oben Pfeil',
            navigateDownKeyAriaLabel: 'Nach unten Pfeil',
            closeText: 'Schließen',
            backToSearchText: 'Zurück zur Suche',
            closeKeyAriaLabel: 'ESC-Taste',
            poweredByText: 'Suchanbieter',
          },
          facets: {
            defaultValueLabel: 'Alle',
            facetMenuTriggerAriaLabel: 'Filter',
            clearAllLabel: 'Alle löschen',
            facetsAriaLabel: 'Suchfilter',
            selectedFacetsAriaLabel: 'Ausgewählte Suchfilter',
            clearFacetAriaLabel: 'Filter löschen:',
          },
          startScreen: {
            recentConversationsTitle: 'Letzte Gespräche',
            removeRecentConversationButtonTitle: 'Gespräch entfernen',
            recentSearchesTitle: 'Letzte Suchen',
            noRecentSearchesText: 'Keine letzten Suchen',
            saveRecentSearchButtonTitle: 'Zu den letzten Suchen hinzufügen',
            removeRecentSearchButtonTitle: 'Aus den letzten Suchen entfernen',
            favoriteSearchesTitle: 'Favoriten',
            removeFavoriteSearchButtonTitle: 'Aus den Favoriten entfernen',
          },
          errorScreen: {
            titleText: 'Keine Ergebnisse gefunden',
            helpText: 'Überprüfen Sie Ihre Netzwerkverbindung',
          },
          noResultsScreen: {
            noResultsText: 'Keine relevanten Ergebnisse gefunden',
            suggestedQueryText:
              'Versuchen Sie es mit einer anderen Suchanfrage',
            reportMissingResultsText: 'Sie denken, es sollte Ergebnisse geben?',
            reportMissingResultsLinkText: 'Feedback geben',
          },
        },
      },
    },
  ],
  [
    ['de-AT'],
    {
      placeholder: 'Durchsuchen der Dokumentation',
      translations: {
        button: {
          buttonText: 'Durchsuchen',
          buttonAriaLabel: 'Durchsuchen',
        },
        modal: {
          // @ts-expect-error: enterKeyHint do not need to be provided per locale
          searchBox: {
            searchInputLabel: 'Suche',
            clearButtonTitle: 'Suchkriterien zurücksetzen',
            clearButtonAriaLabel: 'Suchkriterien zurücksetzen',
            closeButtonText: 'Schließen',
            closeButtonAriaLabel: 'Schließen',
            placeholderText: 'Dokumentation durchsuchen',
          },
          footer: {
            selectText: 'Auswählen',
            submitQuestionText: 'Frage senden',
            selectKeyAriaLabel: 'Eingabetaste',
            navigateText: 'Navigieren',
            navigateUpKeyAriaLabel: 'Nach oben Pfeil',
            navigateDownKeyAriaLabel: 'Nach unten Pfeil',
            closeText: 'Schließen',
            backToSearchText: 'Zurück zur Suche',
            closeKeyAriaLabel: 'ESC-Taste',
            poweredByText: 'Suchanbieter',
          },
          facets: {
            defaultValueLabel: 'Alle',
            facetMenuTriggerAriaLabel: 'Filter',
            clearAllLabel: 'Alle löschen',
            facetsAriaLabel: 'Suchfilter',
            selectedFacetsAriaLabel: 'Ausgewählte Suchfilter',
            clearFacetAriaLabel: 'Filter löschen:',
          },
          startScreen: {
            recentConversationsTitle: 'Letzte Gespräche',
            removeRecentConversationButtonTitle: 'Gespräch entfernen',
            recentSearchesTitle: 'Letzte Suchen',
            noRecentSearchesText: 'Keine letzten Suchen',
            saveRecentSearchButtonTitle: 'Zu den letzten Suchen hinzufügen',
            removeRecentSearchButtonTitle: 'Aus den letzten Suchen entfernen',
            favoriteSearchesTitle: 'Favoriten',
            removeFavoriteSearchButtonTitle: 'Aus den Favoriten entfernen',
          },
          errorScreen: {
            titleText: 'Keine Ergebnisse gefunden',
            helpText: 'Überprüfen Sie Ihre Netzwerkverbindung',
          },
          noResultsScreen: {
            noResultsText: 'Keine relevanten Ergebnisse gefunden',
            suggestedQueryText:
              'Versuchen Sie es mit einer anderen Suchanfrage',
            reportMissingResultsText: 'Sie denken, es sollte Ergebnisse geben?',
            reportMissingResultsLinkText: 'Feedback geben',
          },
        },
      },
    },
  ],
  [
    ['vi', 'vi-VN'],
    {
      placeholder: 'Tìm kiếm tài liệu',
      translations: {
        button: {
          buttonText: 'Tìm kiếm',
          buttonAriaLabel: 'Tìm kiếm',
        },
        modal: {
          // @ts-expect-error: enterKeyHint do not need to be provided per locale
          searchBox: {
            searchInputLabel: 'Tìm kiếm',
            clearButtonTitle: 'Xóa điều kiện tìm kiếm',
            clearButtonAriaLabel: 'Xóa điều kiện tìm kiếm',
            closeButtonText: 'Đóng',
            closeButtonAriaLabel: 'Đóng',
            placeholderText: 'Tìm kiếm tài liệu',
          },
          footer: {
            selectText: 'Chọn',
            submitQuestionText: 'Gửi câu hỏi',
            selectKeyAriaLabel: 'Phím Enter',
            navigateText: 'Chuyển đến',
            navigateUpKeyAriaLabel: 'Mũi tên lên',
            navigateDownKeyAriaLabel: 'Mũi tên xuống',
            closeText: 'Đóng',
            backToSearchText: 'Quay lại tìm kiếm',
            closeKeyAriaLabel: 'Phím ESC',
            poweredByText: 'Nhà cung cấp tìm kiếm',
          },
          facets: {
            defaultValueLabel: 'Tất cả',
            facetMenuTriggerAriaLabel: 'Bộ lọc',
            clearAllLabel: 'Xóa tất cả',
            facetsAriaLabel: 'Bộ lọc tìm kiếm',
            selectedFacetsAriaLabel: 'Các bộ lọc tìm kiếm đã chọn',
            clearFacetAriaLabel: 'Xóa bộ lọc:',
          },
          startScreen: {
            recentConversationsTitle: 'Cuộc trò chuyện gần đây',
            removeRecentConversationButtonTitle: 'Xóa cuộc trò chuyện',
            recentSearchesTitle: 'Lịch sử tìm kiếm',
            noRecentSearchesText: 'Không có lịch sử tìm kiếm',
            saveRecentSearchButtonTitle: 'Lưu vào lịch sử tìm kiếm',
            removeRecentSearchButtonTitle: 'Xóa khỏi lịch sử tìm kiếm',
            favoriteSearchesTitle: 'Yêu thích',
            removeFavoriteSearchButtonTitle: 'Xóa khỏi yêu thích',
          },
          errorScreen: {
            titleText: 'Không tìm thấy kết quả',
            helpText: 'Bạn có thể cần kiểm tra kết nối mạng của mình',
          },
          noResultsScreen: {
            noResultsText: 'Không tìm thấy kết quả liên quan',
            suggestedQueryText: 'Bạn có thể thử tìm kiếm khác',
            reportMissingResultsText: 'Bạn nghĩ rằng nên có kết quả?',
            reportMissingResultsLinkText: 'Gửi phản hồi',
          },
        },
      },
    },
  ],
  [
    ['uk', 'uk-UA'],
    {
      placeholder: 'Пошук документації',
      translations: {
        button: {
          buttonText: 'Пошук',
          buttonAriaLabel: 'Пошук',
        },
        modal: {
          // @ts-expect-error: enterKeyHint do not need to be provided per locale
          searchBox: {
            searchInputLabel: 'Пошук',
            clearButtonTitle: 'Скинути умови пошуку',
            clearButtonAriaLabel: 'Скинути умови пошуку',
            closeButtonText: 'Закрити',
            closeButtonAriaLabel: 'Закрити',
            placeholderText: 'Пошук документації',
          },
          footer: {
            selectText: 'Вибрати',
            submitQuestionText: 'Надіслати запитання',
            selectKeyAriaLabel: 'Клавіша Enter',
            navigateText: 'Перейти',
            navigateUpKeyAriaLabel: 'Стрілка вгору',
            navigateDownKeyAriaLabel: 'Стрілка вниз',
            closeText: 'Закрити',
            backToSearchText: 'Назад до пошуку',
            closeKeyAriaLabel: 'ESC',
            poweredByText: 'Постачальник пошуку',
          },
          facets: {
            defaultValueLabel: 'Усі',
            facetMenuTriggerAriaLabel: 'Фільтри',
            clearAllLabel: 'Очистити все',
            facetsAriaLabel: 'Фільтри пошуку',
            selectedFacetsAriaLabel: 'Обрані фільтри пошуку',
            clearFacetAriaLabel: 'Очистити фільтр:',
          },
          startScreen: {
            recentConversationsTitle: 'Останні розмови',
            removeRecentConversationButtonTitle: 'Видалити розмову',
            recentSearchesTitle: 'Останні пошуки',
            noRecentSearchesText: 'Немає останніх пошуків',
            saveRecentSearchButtonTitle: 'Зберегти в останні пошуки',
            removeRecentSearchButtonTitle: 'Видалити з останніх пошуків',
            favoriteSearchesTitle: 'Обране',
            removeFavoriteSearchButtonTitle: 'Видалити з обраного',
          },
          errorScreen: {
            titleText: 'Немає результатів',
            helpText: 'Можливо, вам потрібно перевірити підключення до мережі',
          },
          noResultsScreen: {
            noResultsText: 'Не знайдено відповідних результатів',
            suggestedQueryText: 'Спробуйте інший запит',
            reportMissingResultsText: 'Ви вважаєте, що має бути результат?',
            reportMissingResultsLinkText: 'Надіслати відгук',
          },
        },
      },
    },
  ],
  [
    ['ru', 'ru-RU'],
    {
      placeholder: 'Поиск документации',
      translations: {
        button: {
          buttonText: 'Поиск',
          buttonAriaLabel: 'Поиск',
        },
        modal: {
          // @ts-expect-error: enterKeyHint do not need to be provided per locale
          searchBox: {
            searchInputLabel: 'Поиск',
            clearButtonTitle: 'Сбросить условия поиска',
            clearButtonAriaLabel: 'Сбросить условия поиска',
            closeButtonText: 'Закрыть',
            closeButtonAriaLabel: 'Закрыть',
            placeholderText: 'Поиск документации',
          },
          footer: {
            selectText: 'Выбрать',
            submitQuestionText: 'Отправить вопрос',
            selectKeyAriaLabel: 'Клавиша Enter',
            navigateText: 'Перейти',
            navigateUpKeyAriaLabel: 'Стрелка вверх',
            navigateDownKeyAriaLabel: 'Стрелка вниз',
            closeText: 'Закрыть',
            backToSearchText: 'Назад к поиску',
            closeKeyAriaLabel: 'ESC',
            poweredByText: 'Поставщик поиска',
          },
          facets: {
            defaultValueLabel: 'Все',
            facetMenuTriggerAriaLabel: 'Фильтры',
            clearAllLabel: 'Очистить всё',
            facetsAriaLabel: 'Фильтры поиска',
            selectedFacetsAriaLabel: 'Выбранные фильтры поиска',
            clearFacetAriaLabel: 'Очистить фильтр:',
          },
          startScreen: {
            recentConversationsTitle: 'Недавние беседы',
            removeRecentConversationButtonTitle: 'Удалить беседу',
            recentSearchesTitle: 'Последние запросы',
            noRecentSearchesText: 'Нет последних запросов',
            saveRecentSearchButtonTitle: 'Сохранить в последние запросы',
            removeRecentSearchButtonTitle: 'Удалить из последних запросов',
            favoriteSearchesTitle: 'Избранное',
            removeFavoriteSearchButtonTitle: 'Удалить из избранного',
          },
          errorScreen: {
            titleText: 'Нет результатов',
            helpText: 'Возможно, вам стоит проверить подключение к сети',
          },
          noResultsScreen: {
            noResultsText: 'Не найдено соответствующих результатов',
            suggestedQueryText: 'Попробуйте другой запрос',
            reportMissingResultsText: 'Вы считаете, что должен быть результат?',
            reportMissingResultsLinkText: 'Отправить отзыв',
          },
        },
      },
    },
  ],
  [
    ['pt', 'pt-PT'],
    {
      placeholder: 'Pesquisar na documentação',
      translations: {
        button: {
          buttonText: 'Pesquisar',
          buttonAriaLabel: 'Pesquisar',
        },
        modal: {
          // @ts-expect-error: enterKeyHint do not need to be provided per locale
          searchBox: {
            searchInputLabel: 'Pesquisar',
            clearButtonTitle: 'Repor os critérios de pesquisa',
            clearButtonAriaLabel: 'Repor os critérios de pesquisa',
            closeButtonText: 'Fechar',
            closeButtonAriaLabel: 'Fechar',
            placeholderText: 'Pesquisar na documentação',
          },
          footer: {
            selectText: 'Selecionar',
            submitQuestionText: 'Enviar pergunta',
            selectKeyAriaLabel: 'Tecla Enter',
            navigateText: 'Navegar',
            navigateUpKeyAriaLabel: 'Seta para cima',
            navigateDownKeyAriaLabel: 'Seta para baixo',
            closeText: 'Fechar',
            backToSearchText: 'Voltar à pesquisa',
            closeKeyAriaLabel: 'Tecla Esc',
            poweredByText: 'Fornecedor de pesquisa',
          },
          facets: {
            defaultValueLabel: 'Todos',
            facetMenuTriggerAriaLabel: 'Filtros',
            clearAllLabel: 'Limpar tudo',
            facetsAriaLabel: 'Filtros de pesquisa',
            selectedFacetsAriaLabel: 'Filtros de pesquisa selecionados',
            clearFacetAriaLabel: 'Limpar filtro:',
          },
          startScreen: {
            recentConversationsTitle: 'Conversas recentes',
            removeRecentConversationButtonTitle: 'Remover conversa',
            recentSearchesTitle: 'Pesquisas recentes',
            noRecentSearchesText: 'Sem pesquisas recentes',
            saveRecentSearchButtonTitle: 'Guardar nas pesquisas recentes',
            removeRecentSearchButtonTitle: 'Remover das pesquisas recentes',
            favoriteSearchesTitle: 'Favoritos',
            removeFavoriteSearchButtonTitle: 'Remover dos favoritos',
          },
          errorScreen: {
            titleText: 'Não foi possível obter resultados',
            helpText: 'Talvez deva verificar a sua ligação à rede',
          },
          noResultsScreen: {
            noResultsText: 'Não foram encontrados resultados para',
            suggestedQueryText: 'Pode tentar pesquisar',
            reportMissingResultsText: 'Acha que deveria haver resultados?',
            reportMissingResultsLinkText: 'Comunique-nos',
          },
        },
      },
    },
  ],
  [
    ['pt-BR'],
    {
      placeholder: 'Pesquisar documentação',
      translations: {
        button: {
          buttonText: 'Pesquisar',
          buttonAriaLabel: 'Pesquisar',
        },
        modal: {
          // @ts-expect-error: enterKeyHint do not need to be provided per locale
          searchBox: {
            searchInputLabel: 'Pesquisar',
            clearButtonTitle: 'Limpar critérios de pesquisa',
            clearButtonAriaLabel: 'Limpar critérios de pesquisa',
            closeButtonText: 'Fechar',
            closeButtonAriaLabel: 'Fechar',
            placeholderText: 'Pesquisar documentação',
          },
          footer: {
            selectText: 'Selecionar',
            submitQuestionText: 'Enviar pergunta',
            selectKeyAriaLabel: 'Tecla Enter',
            navigateText: 'Navegar',
            navigateUpKeyAriaLabel: 'Seta para cima',
            navigateDownKeyAriaLabel: 'Seta para baixo',
            closeText: 'Fechar',
            backToSearchText: 'Voltar para a pesquisa',
            closeKeyAriaLabel: 'Tecla ESC',
            poweredByText: 'Provedor de pesquisa',
          },
          facets: {
            defaultValueLabel: 'Todos',
            facetMenuTriggerAriaLabel: 'Filtros',
            clearAllLabel: 'Limpar todos',
            facetsAriaLabel: 'Filtros de pesquisa',
            selectedFacetsAriaLabel: 'Filtros de pesquisa selecionados',
            clearFacetAriaLabel: 'Limpar filtro:',
          },
          startScreen: {
            recentConversationsTitle: 'Conversas recentes',
            removeRecentConversationButtonTitle: 'Remover conversa',
            recentSearchesTitle: 'Pesquisas recentes',
            noRecentSearchesText: 'Nenhuma pesquisa recente',
            saveRecentSearchButtonTitle: 'Salvar nas pesquisas recentes',
            removeRecentSearchButtonTitle: 'Remover das pesquisas recentes',
            favoriteSearchesTitle: 'Favoritos',
            removeFavoriteSearchButtonTitle: 'Remover dos favoritos',
          },
          errorScreen: {
            titleText: 'Nenhum resultado encontrado',
            helpText: 'Você pode precisar verificar sua conexão de rede',
          },
          noResultsScreen: {
            noResultsText: 'Nenhum resultado relevante encontrado',
            suggestedQueryText: 'Você pode tentar pesquisar',
            reportMissingResultsText: 'Você acha que deveria haver resultados?',
            reportMissingResultsLinkText: 'Enviar feedback',
          },
        },
      },
    },
  ],
  [
    ['pl', 'pl-PL'],
    {
      placeholder: 'Szukaj dokumentacji',
      translations: {
        button: {
          buttonText: 'Szukaj',
          buttonAriaLabel: 'Szukaj',
        },
        modal: {
          // @ts-expect-error: enterKeyHint do not need to be provided per locale
          searchBox: {
            searchInputLabel: 'Szukaj',
            clearButtonTitle: 'Wyczyść kryteria wyszukiwania',
            clearButtonAriaLabel: 'Wyczyść kryteria wyszukiwania',
            closeButtonText: 'Zamknij',
            closeButtonAriaLabel: 'Zamknij',
            placeholderText: 'Szukaj dokumentacji',
          },
          footer: {
            selectText: 'Wybierz',
            submitQuestionText: 'Wyślij pytanie',
            selectKeyAriaLabel: 'Klawisz Enter',
            navigateText: 'Przejdź',
            navigateUpKeyAriaLabel: 'Strzałka w górę',
            navigateDownKeyAriaLabel: 'Strzałka w dół',
            closeText: 'Zamknij',
            backToSearchText: 'Wróć do wyszukiwania',
            closeKeyAriaLabel: 'Klucz ESC',
            poweredByText: 'Dostawca wyszukiwania',
          },
          facets: {
            defaultValueLabel: 'Wszystkie',
            facetMenuTriggerAriaLabel: 'Filtry',
            clearAllLabel: 'Wyczyść wszystko',
            facetsAriaLabel: 'Filtry wyszukiwania',
            selectedFacetsAriaLabel: 'Wybrane filtry wyszukiwania',
            clearFacetAriaLabel: 'Wyczyść filtr:',
          },
          startScreen: {
            recentConversationsTitle: 'Ostatnie rozmowy',
            removeRecentConversationButtonTitle: 'Usuń rozmowę',
            recentSearchesTitle: 'Ostatnie wyszukiwania',
            noRecentSearchesText: 'Brak ostatnich wyszukiwań',
            saveRecentSearchButtonTitle: 'Zapisz w ostatnich wyszukiwaniach',
            removeRecentSearchButtonTitle: 'Usuń z ostatnich wyszukiwań',
            favoriteSearchesTitle: 'Ulubione',
            removeFavoriteSearchButtonTitle: 'Usuń z ulubionych',
          },
          errorScreen: {
            titleText: 'Brak wyników',
            helpText: 'Może warto sprawdzić połączenie sieciowe',
          },
          noResultsScreen: {
            noResultsText: 'Nie znaleziono odpowiednich wyników',
            suggestedQueryText: 'Możesz spróbować innego zapytania',
            reportMissingResultsText: 'Uważasz, że powinny być wyniki?',
            reportMissingResultsLinkText: 'Wyślij opinię',
          },
        },
      },
    },
  ],
  [
    ['sk', 'sk-SK'],
    {
      placeholder: 'Hľadať dokumentáciu',
      translations: {
        button: {
          buttonText: 'Hľadať',
          buttonAriaLabel: 'Hľadať',
        },
        modal: {
          // @ts-expect-error: enterKeyHint do not need to be provided per locale
          searchBox: {
            searchInputLabel: 'Hľadať',
            clearButtonTitle: 'Vymazať kritériá vyhľadávania',
            clearButtonAriaLabel: 'Vymazať kritériá vyhľadávania',
            closeButtonText: 'Zavrieť',
            closeButtonAriaLabel: 'Zavrieť',
            placeholderText: 'Hľadať dokumentáciu',
          },
          footer: {
            selectText: 'Vybrať',
            submitQuestionText: 'Odoslať otázku',
            selectKeyAriaLabel: 'Kláves Enter',
            navigateText: 'Prejsť',
            navigateUpKeyAriaLabel: 'Šípka nahor',
            navigateDownKeyAriaLabel: 'Šípka nadol',
            closeText: 'Zavrieť',
            backToSearchText: 'Späť na vyhľadávanie',
            closeKeyAriaLabel: 'Kláves ESC',
            poweredByText: 'Poskytovateľ vyhľadávania',
          },
          facets: {
            defaultValueLabel: 'Všetky',
            facetMenuTriggerAriaLabel: 'Filtre',
            clearAllLabel: 'Vyčistiť všetko',
            facetsAriaLabel: 'Filtre vyhľadávania',
            selectedFacetsAriaLabel: 'Vybrané filtre vyhľadávania',
            clearFacetAriaLabel: 'Vyčistiť filter:',
          },
          startScreen: {
            recentConversationsTitle: 'Nedávne konverzácie',
            removeRecentConversationButtonTitle: 'Odstrániť konverzáciu',
            recentSearchesTitle: 'Nedávne vyhľadávania',
            noRecentSearchesText: 'Žiadne nedávne vyhľadávania',
            saveRecentSearchButtonTitle: 'Uložiť do nedávnych vyhľadávaní',
            removeRecentSearchButtonTitle: 'Odstrániť z nedávnych vyhľadávaní',
            favoriteSearchesTitle: 'Obľúbené',
            removeFavoriteSearchButtonTitle: 'Odstrániť z obľúbených',
          },
          errorScreen: {
            titleText: 'Žiadne výsledky',
            helpText: 'Možno by ste mali skontrolovať pripojenie k sieti',
          },
          noResultsScreen: {
            noResultsText: 'Nenašli sa žiadne relevantné výsledky',
            suggestedQueryText: 'Skúste iný dotaz',
            reportMissingResultsText: 'Myslíte si, že by mal byť výsledok?',
            reportMissingResultsLinkText: 'Odoslať spätnú väzbu',
          },
        },
      },
    },
  ],
  [
    ['fr', 'fr-FR'],
    {
      placeholder: 'Rechercher la documentation',
      translations: {
        button: {
          buttonText: 'Rechercher',
          buttonAriaLabel: 'Rechercher',
        },
        modal: {
          // @ts-expect-error: enterKeyHint do not need to be provided per locale
          searchBox: {
            searchInputLabel: 'Rechercher',
            clearButtonTitle: 'Réinitialiser les critères de recherche',
            clearButtonAriaLabel: 'Réinitialiser les critères de recherche',
            closeButtonText: 'Fermer',
            closeButtonAriaLabel: 'Fermer',
            placeholderText: 'Rechercher dans la documentation',
          },
          footer: {
            selectText: 'Sélectionner',
            submitQuestionText: 'Envoyer la question',
            selectKeyAriaLabel: 'Touche Entrée',
            navigateText: 'Naviguer',
            navigateUpKeyAriaLabel: 'Flèche vers le haut',
            navigateDownKeyAriaLabel: 'Flèche vers le bas',
            closeText: 'Fermer',
            backToSearchText: 'Retour à la recherche',
            closeKeyAriaLabel: 'Touche ÉCHAP',
            poweredByText: 'Fournisseur de recherche',
          },
          facets: {
            defaultValueLabel: 'Tous',
            facetMenuTriggerAriaLabel: 'Filtres',
            clearAllLabel: 'Tout effacer',
            facetsAriaLabel: 'Filtres de recherche',
            selectedFacetsAriaLabel: 'Filtres de recherche sélectionnés',
            clearFacetAriaLabel: 'Effacer le filtre :',
          },
          startScreen: {
            recentConversationsTitle: 'Conversations récentes',
            removeRecentConversationButtonTitle: 'Supprimer la conversation',
            recentSearchesTitle: 'Recherches récentes',
            noRecentSearchesText: 'Aucune recherche récente',
            saveRecentSearchButtonTitle:
              'Enregistrer dans les recherches récentes',
            removeRecentSearchButtonTitle: 'Supprimer des recherches récentes',
            favoriteSearchesTitle: 'Favoris',
            removeFavoriteSearchButtonTitle: 'Supprimer des favoris',
          },
          errorScreen: {
            titleText: 'Aucun résultat',
            helpText: 'Vous devriez peut-être vérifier votre connexion réseau',
          },
          noResultsScreen: {
            noResultsText: 'Aucun résultat pertinent trouvé',
            suggestedQueryText: 'Vous pouvez essayer une autre requête',
            reportMissingResultsText:
              "Vous pensez qu'il devrait y avoir des résultats ?",
            reportMissingResultsLinkText: 'Envoyer des commentaires',
          },
        },
      },
    },
  ],
  [
    ['es', 'es-ES'],
    {
      placeholder: 'Buscar documentación',
      translations: {
        button: {
          buttonText: 'Buscar',
          buttonAriaLabel: 'Buscar',
        },
        modal: {
          // @ts-expect-error: enterKeyHint do not need to be provided per locale
          searchBox: {
            searchInputLabel: 'Buscar',
            clearButtonTitle: 'Restablecer criterios de búsqueda',
            clearButtonAriaLabel: 'Restablecer criterios de búsqueda',
            closeButtonText: 'Cerrar',
            closeButtonAriaLabel: 'Cerrar',
            placeholderText: 'Buscar documentación',
          },
          footer: {
            selectText: 'Seleccionar',
            submitQuestionText: 'Enviar pregunta',
            selectKeyAriaLabel: 'Tecla Enter',
            navigateText: 'Navegar',
            navigateUpKeyAriaLabel: 'Flecha hacia arriba',
            navigateDownKeyAriaLabel: 'Flecha hacia abajo',
            closeText: 'Cerrar',
            backToSearchText: 'Volver a la búsqueda',
            closeKeyAriaLabel: 'Tecla ESC',
            poweredByText: 'Proveedor de búsqueda',
          },
          facets: {
            defaultValueLabel: 'Todos',
            facetMenuTriggerAriaLabel: 'Filtros',
            clearAllLabel: 'Borrar todo',
            facetsAriaLabel: 'Filtros de búsqueda',
            selectedFacetsAriaLabel: 'Filtros de búsqueda seleccionados',
            clearFacetAriaLabel: 'Borrar filtro:',
          },
          startScreen: {
            recentConversationsTitle: 'Conversaciones recientes',
            removeRecentConversationButtonTitle: 'Eliminar conversación',
            recentSearchesTitle: 'Búsquedas recientes',
            noRecentSearchesText: 'No hay búsquedas recientes',
            saveRecentSearchButtonTitle: 'Guardar en búsquedas recientes',
            removeRecentSearchButtonTitle: 'Eliminar de búsquedas recientes',
            favoriteSearchesTitle: 'Favoritos',
            removeFavoriteSearchButtonTitle: 'Eliminar de favoritos',
          },
          errorScreen: {
            titleText: 'No se encontraron resultados',
            helpText: 'Quizás debas verificar tu conexión de red',
          },
          noResultsScreen: {
            noResultsText: 'No se encontraron resultados relevantes',
            suggestedQueryText: 'Puedes intentar con otra consulta',
            reportMissingResultsText: '¿Crees que debería haber resultados?',
            reportMissingResultsLinkText: 'Enviar comentarios',
          },
        },
      },
    },
  ],
  [
    ['it', 'it-IT'],
    {
      placeholder: 'Cerca nella documentazione',
      translations: {
        button: {
          buttonText: 'Cerca',
          buttonAriaLabel: 'Cerca',
        },
        modal: {
          // @ts-expect-error: enterKeyHint do not need to be provided per locale
          searchBox: {
            searchInputLabel: 'Cerca',
            clearButtonTitle: 'Reimposta i criteri di ricerca',
            clearButtonAriaLabel: 'Reimposta i criteri di ricerca',
            closeButtonText: 'Chiudi',
            closeButtonAriaLabel: 'Chiudi',
            placeholderText: 'Cerca nella documentazione',
          },
          footer: {
            selectText: 'Seleziona',
            submitQuestionText: 'Invia domanda',
            selectKeyAriaLabel: 'Tasto Invio',
            navigateText: 'Naviga',
            navigateUpKeyAriaLabel: 'Freccia su',
            navigateDownKeyAriaLabel: 'Freccia giù',
            closeText: 'Chiudi',
            backToSearchText: 'Torna alla ricerca',
            closeKeyAriaLabel: 'Tasto ESC',
            poweredByText: 'Provider di ricerca',
          },
          facets: {
            defaultValueLabel: 'Tutti',
            facetMenuTriggerAriaLabel: 'Filtri',
            clearAllLabel: 'Cancella tutto',
            facetsAriaLabel: 'Filtri di ricerca',
            selectedFacetsAriaLabel: 'Filtri di ricerca selezionati',
            clearFacetAriaLabel: 'Cancella filtro:',
          },
          startScreen: {
            recentConversationsTitle: 'Conversazioni recenti',
            removeRecentConversationButtonTitle: 'Rimuovi conversazione',
            recentSearchesTitle: 'Ricerche recenti',
            noRecentSearchesText: 'Nessuna ricerca recente',
            saveRecentSearchButtonTitle: 'Salva nelle ricerche recenti',
            removeRecentSearchButtonTitle: 'Rimuovi dalle ricerche recenti',
            favoriteSearchesTitle: 'Preferiti',
            removeFavoriteSearchButtonTitle: 'Rimuovi dai preferiti',
          },
          errorScreen: {
            titleText: 'Impossibile ottenere risultati',
            helpText:
              'Potrebbe essere necessario verificare la connessione di rete',
          },
          noResultsScreen: {
            noResultsText: 'Nessun risultato trovato per',
            suggestedQueryText: 'Puoi provare a cercare',
            reportMissingResultsText:
              'Pensi che dovrebbero esserci dei risultati?',
            reportMissingResultsLinkText: 'Facci sapere',
          },
        },
      },
    },
  ],
  [
    ['ja', 'ja-JP'],
    {
      placeholder: 'ドキュメントを検索',
      translations: {
        button: {
          buttonText: '検索',
          buttonAriaLabel: '検索',
        },
        modal: {
          // @ts-expect-error: enterKeyHint do not need to be provided per locale
          searchBox: {
            searchInputLabel: '検索',
            clearButtonTitle: '検索条件をリセット',
            clearButtonAriaLabel: '検索条件をリセット',
            closeButtonText: '閉じる',
            closeButtonAriaLabel: '閉じる',
            placeholderText: 'ドキュメントを検索',
          },
          footer: {
            selectText: '選択',
            submitQuestionText: '質問を送信',
            selectKeyAriaLabel: 'Enter キー',
            navigateText: '移動',
            navigateUpKeyAriaLabel: '上矢印',
            navigateDownKeyAriaLabel: '下矢印',
            closeText: '閉じる',
            backToSearchText: '検索に戻る',
            closeKeyAriaLabel: 'ESCキー',
            poweredByText: '検索プロバイダ',
          },
          facets: {
            defaultValueLabel: 'すべて',
            facetMenuTriggerAriaLabel: 'フィルター',
            clearAllLabel: 'すべてクリア',
            facetsAriaLabel: '検索フィルター',
            selectedFacetsAriaLabel: '選択した検索フィルター',
            clearFacetAriaLabel: 'フィルターをクリア：',
          },
          startScreen: {
            recentConversationsTitle: '最近の会話',
            removeRecentConversationButtonTitle: '会話を削除',
            recentSearchesTitle: '最近の検索',
            noRecentSearchesText: '最近の検索はありません',
            saveRecentSearchButtonTitle: '最近の検索に保存',
            removeRecentSearchButtonTitle: '最近の検索から削除',
            favoriteSearchesTitle: 'お気に入り',
            removeFavoriteSearchButtonTitle: 'お気に入りから削除',
          },
          errorScreen: {
            titleText: '結果が見つかりません',
            helpText: 'ネットワーク接続を確認してください',
          },
          noResultsScreen: {
            noResultsText: '関連する結果が見つかりません',
            suggestedQueryText: '別のクエリを試してみてください',
            reportMissingResultsText: '結果があるはずですか？',
            reportMissingResultsLinkText: 'フィードバックを送信',
          },
        },
      },
    },
  ],
  [
    ['tr', 'tr-TR'],
    {
      placeholder: 'Belgeleri ara',
      translations: {
        button: {
          buttonText: 'Ara',
          buttonAriaLabel: 'Ara',
        },
        modal: {
          // @ts-expect-error: enterKeyHint do not need to be provided per locale
          searchBox: {
            searchInputLabel: 'Ara',
            clearButtonTitle: 'Arama kriterlerini sıfırla',
            clearButtonAriaLabel: 'Arama kriterlerini sıfırla',
            closeButtonText: 'Kapat',
            closeButtonAriaLabel: 'Kapat',
            placeholderText: 'Belgeleri ara',
          },
          footer: {
            selectText: 'Seç',
            submitQuestionText: 'Soruyu gönder',
            selectKeyAriaLabel: 'Enter tuşu',
            navigateText: 'Gezin',
            navigateUpKeyAriaLabel: 'Yukarı ok',
            navigateDownKeyAriaLabel: 'Aşağı ok',
            closeText: 'Kapat',
            backToSearchText: 'Aramaya geri dön',
            closeKeyAriaLabel: 'ESC tuşu',
            poweredByText: 'Arama sağlayıcısı',
          },
          facets: {
            defaultValueLabel: 'Tümü',
            facetMenuTriggerAriaLabel: 'Filtreler',
            clearAllLabel: 'Tümünü temizle',
            facetsAriaLabel: 'Arama filtreleri',
            selectedFacetsAriaLabel: 'Seçilen arama filtreleri',
            clearFacetAriaLabel: 'Filtreyi temizle:',
          },
          startScreen: {
            recentConversationsTitle: 'Son sohbetler',
            removeRecentConversationButtonTitle: 'Sohbeti kaldır',
            recentSearchesTitle: 'Son Aramalar',
            noRecentSearchesText: 'Son aramalar yok',
            saveRecentSearchButtonTitle: 'Son aramalara kaydet',
            removeRecentSearchButtonTitle: 'Son aramalardan kaldır',
            favoriteSearchesTitle: 'Favoriler',
            removeFavoriteSearchButtonTitle: 'Favorilerden kaldır',
          },
          errorScreen: {
            titleText: 'Sonuç bulunamadı',
            helpText: 'Ağ bağlantınızı kontrol etmelisiniz',
          },
          noResultsScreen: {
            noResultsText: 'İlgili sonuç bulunamadı',
            suggestedQueryText: 'Başka bir sorgu deneyin',
            reportMissingResultsText:
              'Sonuç olması gerektiğini düşünüyor musunuz?',
            reportMissingResultsLinkText: 'Geri bildirim gönder',
          },
        },
      },
    },
  ],
  [
    ['ko', 'ko-KR'],
    {
      placeholder: '문서 검색',
      translations: {
        button: {
          buttonText: '검색',
          buttonAriaLabel: '검색',
        },
        modal: {
          // @ts-expect-error: enterKeyHint do not need to be provided per locale
          searchBox: {
            searchInputLabel: '검색',
            clearButtonTitle: '검색 조건 초기화',
            clearButtonAriaLabel: '검색 조건 초기화',
            closeButtonText: '닫기',
            closeButtonAriaLabel: '닫기',
            placeholderText: '문서 검색',
          },
          footer: {
            selectText: '선택',
            submitQuestionText: '질문 제출',
            selectKeyAriaLabel: 'Enter 키',
            navigateText: '이동',
            navigateUpKeyAriaLabel: '위쪽 화살표',
            navigateDownKeyAriaLabel: '아래쪽 화살표',
            closeText: '닫기',
            backToSearchText: '검색으로 돌아가기',
            closeKeyAriaLabel: 'ESC 키',
            poweredByText: '검색 제공업체',
          },
          facets: {
            defaultValueLabel: '모두',
            facetMenuTriggerAriaLabel: '필터',
            clearAllLabel: '모두 지우기',
            facetsAriaLabel: '검색 필터',
            selectedFacetsAriaLabel: '선택한 검색 필터',
            clearFacetAriaLabel: '필터 지우기:',
          },
          startScreen: {
            recentConversationsTitle: '최근 대화',
            removeRecentConversationButtonTitle: '대화 삭제',
            recentSearchesTitle: '최근 검색',
            noRecentSearchesText: '최근 검색 기록이 없습니다',
            saveRecentSearchButtonTitle: '최근 검색에 저장',
            removeRecentSearchButtonTitle: '최근 검색에서 제거',
            favoriteSearchesTitle: '즐겨찾기',
            removeFavoriteSearchButtonTitle: '즐겨찾기에서 제거',
          },
          errorScreen: {
            titleText: '결과를 찾을 수 없습니다',
            helpText: '네트워크 연결을 확인해보세요',
          },
          noResultsScreen: {
            noResultsText: '관련 결과를 찾을 수 없습니다',
            suggestedQueryText: '다른 검색어를 시도해보세요',
            reportMissingResultsText: '결과가 있어야 한다고 생각하시나요?',
            reportMissingResultsLinkText: '피드백 보내기',
          },
        },
      },
    },
  ],
  [
    ['fi', 'fi-FI'],
    {
      placeholder: 'Hae dokumentaatiosta',
      translations: {
        button: {
          buttonText: 'Hae',
          buttonAriaLabel: 'Hae',
        },
        modal: {
          // @ts-expect-error: enterKeyHint do not need to be provided per locale
          searchBox: {
            searchInputLabel: 'Hae',
            clearButtonTitle: 'Nollaa hakuehdot',
            clearButtonAriaLabel: 'Nollaa hakuehdot',
            closeButtonText: 'Sulje',
            closeButtonAriaLabel: 'Sulje',
            placeholderText: 'Hae dokumentaatiosta',
          },
          footer: {
            selectText: 'Valitse',
            submitQuestionText: 'Lähetä kysymys',
            selectKeyAriaLabel: 'Enter-näppäin',
            navigateText: 'Siirry',
            navigateUpKeyAriaLabel: 'Ylös nuoli',
            navigateDownKeyAriaLabel: 'Alas nuoli',
            closeText: 'Sulje',
            backToSearchText: 'Takaisin hakuun',
            closeKeyAriaLabel: 'ESC-näppäin',
            poweredByText: 'Hakupalveluntarjoaja',
          },
          facets: {
            defaultValueLabel: 'Kaikki',
            facetMenuTriggerAriaLabel: 'Suodattimet',
            clearAllLabel: 'Tyhjennä kaikki',
            facetsAriaLabel: 'Hakusuodattimet',
            selectedFacetsAriaLabel: 'Valitut hakusuodattimet',
            clearFacetAriaLabel: 'Tyhjennä suodatin:',
          },
          startScreen: {
            recentConversationsTitle: 'Viimeisimmät keskustelut',
            removeRecentConversationButtonTitle: 'Poista keskustelu',
            recentSearchesTitle: 'Viimeisimmät haut',
            noRecentSearchesText: 'Ei viimeisimpiä hakuja',
            saveRecentSearchButtonTitle: 'Tallenna viimeisimpiin hakuin',
            removeRecentSearchButtonTitle: 'Poista viimeisimmistä hauista',
            favoriteSearchesTitle: 'Suosikit',
            removeFavoriteSearchButtonTitle: 'Poista suosikeista',
          },
          errorScreen: {
            titleText: 'Ei tuloksia',
            helpText: 'Voisit tarkistaa verkkoyhteytesi',
          },
          noResultsScreen: {
            noResultsText: 'Ei löytynyt vastaavia tuloksia',
            suggestedQueryText: 'Kokeile toista hakua',
            reportMissingResultsText: 'Luulet, että tuloksia pitäisi olla?',
            reportMissingResultsLinkText: 'Lähetä palautetta',
          },
        },
      },
    },
  ],
  [
    ['hu', 'hu-HU'],
    {
      placeholder: 'Dokumentáció keresése',
      translations: {
        button: {
          buttonText: 'Keresés',
          buttonAriaLabel: 'Keresés',
        },
        modal: {
          // @ts-expect-error: enterKeyHint do not need to be provided per locale
          searchBox: {
            searchInputLabel: 'Keresés',
            clearButtonTitle: 'Keresési feltételek visszaállítása',
            clearButtonAriaLabel: 'Keresési feltételek visszaállítása',
            closeButtonText: 'Bezárás',
            closeButtonAriaLabel: 'Bezárás',
            placeholderText: 'Dokumentáció keresése',
          },
          footer: {
            selectText: 'Kiválasztás',
            submitQuestionText: 'Kérdés elküldése',
            selectKeyAriaLabel: 'Enter billentyű',
            navigateText: 'Ugrás',
            navigateUpKeyAriaLabel: 'Felfelé mutató nyíl',
            navigateDownKeyAriaLabel: 'Lefelé mutató nyíl',
            closeText: 'Bezárás',
            backToSearchText: 'Vissza a kereséshez',
            closeKeyAriaLabel: 'ESC gomb',
            poweredByText: 'Keresési szolgáltató',
          },
          facets: {
            defaultValueLabel: 'Mind',
            facetMenuTriggerAriaLabel: 'Szűrők',
            clearAllLabel: 'Összes törlése',
            facetsAriaLabel: 'Keresési szűrők',
            selectedFacetsAriaLabel: 'Kiválasztott keresési szűrők',
            clearFacetAriaLabel: 'Szűrő törlése:',
          },
          startScreen: {
            recentConversationsTitle: 'Legutóbbi beszélgetések',
            removeRecentConversationButtonTitle: 'Beszélgetés eltávolítása',
            recentSearchesTitle: 'Legutóbbi keresések',
            noRecentSearchesText: 'Nincs legutóbbi keresés',
            saveRecentSearchButtonTitle: 'Mentés a legutóbbi keresések közé',
            removeRecentSearchButtonTitle:
              'Eltávolítás a legutóbbi keresésekből',
            favoriteSearchesTitle: 'Kedvencek',
            removeFavoriteSearchButtonTitle: 'Eltávolítás a kedvencekből',
          },
          errorScreen: {
            titleText: 'Nincs találat',
            helpText: 'Lehet, hogy ellenőriznie kell a hálózati kapcsolatát',
          },
          noResultsScreen: {
            noResultsText: 'Nem találhatóak releváns találatok',
            suggestedQueryText: 'Próbáljon más keresést',
            reportMissingResultsText:
              'Szerinted eredményeknek kellene lenniük?',
            reportMissingResultsLinkText: 'Visszajelzés küldése',
          },
        },
      },
    },
  ],
  [
    ['id', 'id-ID'],
    {
      placeholder: 'Cari dokumentasi',
      translations: {
        button: {
          buttonText: 'Cari',
          buttonAriaLabel: 'Cari',
        },
        modal: {
          // @ts-expect-error: enterKeyHint do not need to be provided per locale
          searchBox: {
            searchInputLabel: 'Cari',
            clearButtonTitle: 'Atur ulang kriteria pencarian',
            clearButtonAriaLabel: 'Atur ulang kriteria pencarian',
            closeButtonText: 'Tutup',
            closeButtonAriaLabel: 'Tutup',
            placeholderText: 'Cari dokumentasi',
          },
          footer: {
            selectText: 'Pilih',
            submitQuestionText: 'Kirim pertanyaan',
            selectKeyAriaLabel: 'Tombol Enter',
            navigateText: 'Navigasi',
            navigateUpKeyAriaLabel: 'Panah atas',
            navigateDownKeyAriaLabel: 'Panah bawah',
            closeText: 'Tutup',
            backToSearchText: 'Kembali ke pencarian',
            closeKeyAriaLabel: 'Tombol ESC',
            poweredByText: 'Penyedia pencarian',
          },
          facets: {
            defaultValueLabel: 'Semua',
            facetMenuTriggerAriaLabel: 'Filter',
            clearAllLabel: 'Hapus semua',
            facetsAriaLabel: 'Filter pencarian',
            selectedFacetsAriaLabel: 'Filter pencarian yang dipilih',
            clearFacetAriaLabel: 'Hapus filter:',
          },
          startScreen: {
            recentConversationsTitle: 'Percakapan terbaru',
            removeRecentConversationButtonTitle: 'Hapus percakapan',
            recentSearchesTitle: 'Pencarian terbaru',
            noRecentSearchesText: 'Tidak ada pencarian terbaru',
            saveRecentSearchButtonTitle: 'Simpan dalam pencarian terbaru',
            removeRecentSearchButtonTitle: 'Hapus dari pencarian terbaru',
            favoriteSearchesTitle: 'Favorit',
            removeFavoriteSearchButtonTitle: 'Hapus dari favorit',
          },
          errorScreen: {
            titleText: 'Tidak ada hasil',
            helpText: 'Anda mungkin perlu memeriksa koneksi jaringan Anda',
          },
          noResultsScreen: {
            noResultsText: 'Tidak dapat menemukan hasil yang relevan',
            suggestedQueryText: 'Anda dapat mencoba pencarian lain',
            reportMissingResultsText: 'Anda berpikir harus ada hasil?',
            reportMissingResultsLinkText: 'Kirim umpan balik',
          },
        },
      },
    },
  ],
  [
    ['nl', 'nl-NL'],
    {
      placeholder: 'Documentatie doorzoeken',
      translations: {
        button: {
          buttonText: 'Zoeken',
          buttonAriaLabel: 'Zoeken',
        },
        modal: {
          // @ts-expect-error: enterKeyHint do not need to be provided per locale
          searchBox: {
            searchInputLabel: 'Zoeken',
            clearButtonTitle: 'Zoekcriteria resetten',
            clearButtonAriaLabel: 'Zoekcriteria resetten',
            closeButtonText: 'Sluiten',
            closeButtonAriaLabel: 'Sluiten',
            placeholderText: 'Documentatie doorzoeken',
          },
          footer: {
            selectText: 'Selecteren',
            submitQuestionText: 'Vraag verzenden',
            selectKeyAriaLabel: 'Enter-toets',
            navigateText: 'Navigeren',
            navigateUpKeyAriaLabel: 'Omhoog pijltje',
            navigateDownKeyAriaLabel: 'Omlaag pijltje',
            closeText: 'Sluiten',
            backToSearchText: 'Terug naar zoeken',
            closeKeyAriaLabel: 'ESC-toets',
            poweredByText: 'Zoekprovider',
          },
          facets: {
            defaultValueLabel: 'Alle',
            facetMenuTriggerAriaLabel: 'Filters',
            clearAllLabel: 'Alles wissen',
            facetsAriaLabel: 'Zoekfilters',
            selectedFacetsAriaLabel: 'Geselecteerde zoekfilters',
            clearFacetAriaLabel: 'Filter wissen:',
          },
          startScreen: {
            recentConversationsTitle: 'Recente gesprekken',
            removeRecentConversationButtonTitle: 'Gesprek verwijderen',
            recentSearchesTitle: 'Recente zoekopdrachten',
            noRecentSearchesText: 'Geen recente zoekopdrachten',
            saveRecentSearchButtonTitle: 'Opslaan in recente zoekopdrachten',
            removeRecentSearchButtonTitle:
              'Verwijderen uit recente zoekopdrachten',
            favoriteSearchesTitle: 'Favorieten',
            removeFavoriteSearchButtonTitle: 'Verwijderen uit favorieten',
          },
          errorScreen: {
            titleText: 'Geen resultaten gevonden',
            helpText: 'Controleer uw netwerkverbinding',
          },
          noResultsScreen: {
            noResultsText: 'Geen relevante resultaten gevonden',
            suggestedQueryText: 'U kunt proberen te zoeken',
            reportMissingResultsText: 'Denkt u dat er resultaten moeten zijn?',
            reportMissingResultsLinkText: 'Feedback verzenden',
          },
        },
      },
    },
  ],
]
