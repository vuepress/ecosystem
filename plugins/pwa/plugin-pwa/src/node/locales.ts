import type { DefaultLocaleInfo } from '@vuepress/helper'

import type { PwaPluginLocaleData } from '../shared/index.js'

/**
 * Default locale info of `@vuepress/plugin-pwa`
 *
 * `@vuepress/plugin-pwa` 的默认国际化配置
 */
export const pwaLocaleInfo: DefaultLocaleInfo<PwaPluginLocaleData> = [
  [
    ['en', 'en-US'],
    {
      install: 'Install',
      iOSInstall: "Tap the share button and then 'Add to Home Screen'",
      cancel: 'Cancel',
      close: 'Close',
      prevImage: 'Previous Image',
      nextImage: 'Next Image',
      desc: 'Description',
      feature: 'Key Features',
      explain:
        'This app can be installed on your PC or mobile device.  This will allow this web app to look and behave like any other installed app.  You will find it in your app lists and be able to pin it to your home screen, start menus or task bars.  This installed web app will also be able to safely interact with other apps and your operating system. ',
      hint: 'New content found.',
      update: 'New content is available.',
      gotIt: 'Got it!',
    },
  ],
  [
    ['zh', 'zh-CN', 'zh-Hans'],
    {
      install: '安装',
      iOSInstall: '点击分享按钮然后点击“添加到主屏幕”',
      cancel: '取消',
      close: '关闭',
      prevImage: '上一张图片',
      nextImage: '下一张图片',
      desc: '详情',
      feature: '主要特色',
      explain:
        '该应用可以安装在你的 PC 或移动设备上。这将使该 Web 应用程序外观和行为与其他应用程序相同。它将在出现在应用程序列表中，并可以固定到主屏幕，开始菜单或任务栏。此 Web 应用程序还将能够与其他应用程序和你的操作系统安全地进行交互。',
      hint: '发现新内容可用',
      update: '新内容已就绪',
      gotIt: '知道了',
    },
  ],
  [
    ['zh-TW', 'zh-Hant'],
    {
      install: '安裝',
      iOSInstall: '點擊分享按鈕然後點擊“添加到主畫面”',
      cancel: '取消',
      close: '關閉',
      prevImage: '上一張圖片',
      nextImage: '下一張圖片',
      desc: '詳情',
      feature: '主要特色',
      explain:
        '該應用可以安裝在你的 PC 或行動裝置上。這將使該 Web 應用程式外觀和行為與其他應用程式相同。它將在出現在應用程式列表中，並可以固定到主畫面，開始菜單或任務欄。此 Web 應用程式還將能夠與其他應用程式和你的操作系統安全地進行交互。',
      hint: '發現新內容可用',
      update: '新內容已就緒',
      gotIt: '知道了',
    },
  ],
  [
    ['de', 'de-DE'],
    {
      install: 'Installieren',
      iOSInstall: "Drucke den Share-Button und dann 'zu Homescreen hinzufügen'",
      cancel: 'Abbrechen',
      close: 'Schließen',
      prevImage: 'Vorheriges Bild',
      nextImage: 'Nächstes Bild',
      desc: 'Beschreibung',
      feature: 'Funktionen',
      explain:
        'Diese App kann auf Ihrem PC oder Mobilgerät installiert werden. Dadurch sieht diese Web-App aus und verhält sich wie jede andere installierte App. Sie finden sie in Ihren App-Listen und können sie an den Startbildschirm, die Startmenüs oder die Taskleisten anheften. Diese installierte Web-App kann auch sicher mit anderen Apps und Ihrem Betriebssystem interagieren.',
      hint: 'Neuer Inhalt gefunden.',
      update: 'Neue Inhalte sind verfügbar.',
      gotIt: 'Verstanden!',
    },
  ],
  [
    ['de-AT'],
    {
      install: 'Installieren',
      iOSInstall:
        'Tippen Sie auf die Teilen-Schaltfläche und dann auf „Zum Home-Bildschirm“',
      cancel: 'Abbrechen',
      close: 'Schließen',
      prevImage: 'Vorheriges Bild',
      nextImage: 'Nächstes Bild',
      desc: 'Beschreibung',
      feature: 'Hauptfunktionen',
      explain:
        'Diese App kann auf Ihrem PC oder Mobilgerät installiert werden. Dadurch verhält sich diese Web-App wie jede andere installierte App. Sie finden sie in der App-Liste und können sie auf dem Home-Bildschirm, im Startmenü oder in der Taskleiste anheften. Diese installierte Web-App kann auch sicher mit anderen Apps und Ihrem Betriebssystem zusammenarbeiten.',
      hint: 'Neuer Inhalt gefunden.',
      update: 'Neue Inhalte sind verfügbar.',
      gotIt: 'Verstanden!',
    },
  ],
  [
    ['vi', 'vi-VN'],
    {
      install: 'Tải về',
      iOSInstall: "Nhấn vào nút chia sẻ và sau đó 'Thêm vào Màn hình chính'",
      cancel: 'Huỷ bỏ',
      close: 'Đóng',
      prevImage: 'Hình ảnh trước đó',
      nextImage: 'Hình ảnh tiếp theo',
      desc: 'Sự miêu tả',
      feature: 'Các tính năng chính',
      explain:
        'Ứng dụng này có thể được cài đặt trên PC hoặc thiết bị di động của bạn. Điều này sẽ cho phép ứng dụng web này trông và hoạt động giống như bất kỳ ứng dụng đã cài đặt nào khác. Bạn sẽ tìm thấy nó trong danh sách ứng dụng của mình và có thể ghim nó vào màn hình chính, menu bắt đầu hoặc thanh tác vụ. Ứng dụng web đã cài đặt này cũng sẽ có thể tương tác an toàn với các ứng dụng khác và hệ điều hành của bạn.',
      hint: 'Nội dung mới được tìm thấy',
      update: 'Đã có nội dung mới',
      gotIt: 'Đã hiểu',
    },
  ],
  [
    ['uk', 'uk-UA'],
    {
      install: 'Встановити',
      iOSInstall:
        'Торкніться кнопки «Поділитися», а потім «Додати на головний екран»',
      cancel: 'Скасувати',
      close: 'Закрити',
      prevImage: 'Попереднє зображення',
      nextImage: 'Наступне зображення',
      desc: 'Опис',
      feature: 'Основні характеристики',
      explain:
        'Цю програму можна встановити на ПК або мобільний пристрій. Це дозволить цій веб-програмі виглядати та вести себе як будь-яка інша встановлена програма. Ви знайдете її у списках додатків і зможете закріпити на головному екрані, в меню «Пуск» або на панелі завдань. Ця встановлена веб-програма також зможе безпечно взаємодіяти з іншими програмами та вашою операційною системою. ',
      hint: 'Знайдено новий вміст',
      update: 'Доступний новий контент.',
      gotIt: 'Зрозуміло',
    },
  ],
  [
    ['ru', 'ru-RU'],
    {
      install: 'Установить',
      iOSInstall:
        'Нажмите кнопку «Поделиться», а затем «Добавить на главный экран»',
      cancel: 'Отменить',
      close: 'Закрыть',
      prevImage: 'Предыдущее изображение',
      nextImage: 'Следующее изображение',
      desc: 'Описание',
      feature: 'Основные функции',
      explain:
        'Это приложение может быть установлено на вашем компьютере или мобильном устройстве.  Это позволит веб-приложению выглядеть и вести себя как любое другое установленное приложение.  Вы найдете его в списках приложений и сможете закрепить его на домашнем экране, в меню пуск или на панели задач.  Установленное веб-приложение также сможет безопасно взаимодействовать с другими приложениями и операционной системой. ',
      hint: 'Найден новый контент',
      update: 'Доступен новый контент.',
      gotIt: 'Понятно',
    },
  ],
  [
    ['pt', 'pt-PT'],
    {
      install: 'Instalar',
      iOSInstall:
        'Toque no botão de partilha e depois em „Adicionar ao ecrã principal“',
      cancel: 'Cancelar',
      close: 'Fechar',
      prevImage: 'Imagem anterior',
      nextImage: 'Imagem seguinte',
      desc: 'Descrição',
      feature: 'Funcionalidades principais',
      explain:
        'Esta aplicação pode ser instalada no seu PC ou dispositivo móvel. Isso permite que esta aplicação web se apresente e se comporte como qualquer outra aplicação instalada. Vai encontrá-la na lista de aplicações e poderá fixá-la no ecrã principal, no menu Iniciar ou na barra de tarefas. Esta aplicação web instalada também poderá interagir em segurança com outras aplicações e com o seu sistema operativo.',
      hint: 'Novo conteúdo encontrado.',
      update: 'Está disponível novo conteúdo.',
      gotIt: 'Entendido',
    },
  ],
  [
    ['pt-BR'],
    {
      install: 'Instalar',
      iOSInstall:
        "Toque no botão de compartilhar e depois em 'Adicionar à Tela de Início'",
      cancel: 'Cancelar',
      close: 'Fechar',
      prevImage: 'Imagem anterior',
      nextImage: 'Próxima imagem',
      desc: 'Descrição',
      feature: 'Principais recursos',
      explain:
        'Este aplicativo pode ser instalado no seu PC ou dispositivo móvel. Isso permitirá que este aplicativo web se pareça e se comporte como qualquer outro aplicativo instalado. Você o encontrará na lista de aplicativos e poderá fixá-lo na tela inicial, no menu Iniciar ou na barra de tarefas. Este aplicativo web instalado também poderá interagir com segurança com outros aplicativos e com o seu sistema operacional.',
      hint: 'Novo conteúdo encontrado.',
      update: 'Novo conteúdo disponível.',
      gotIt: 'Entendi',
    },
  ],
  [
    ['pl', 'pl-PL'],
    {
      install: 'Zainstaluj',
      iOSInstall:
        'Stuknij przycisk udostępniania, a następnie „Dodaj do ekranu głównego”',
      cancel: 'Anuluj',
      close: 'Zamknij',
      prevImage: 'Poprzedni obrazek',
      nextImage: 'Następny obrazek',
      desc: 'Opis',
      feature: 'Kluczowe cechy',
      explain:
        'Tę aplikację można zainstalować na komputerze lub urządzeniu mobilnym. Dzięki temu ta aplikacja internetowa będzie wyglądać i zachowywać się jak każda inna zainstalowana aplikacja. Znajdziesz ją na listach aplikacji i będziesz mógł przypiąć go do ekranu głównego, menu startowego lub pasków zadań. Ta zainstalowana aplikacja internetowa będzie również mogła bezpiecznie komunikować się z innymi aplikacjami i systemem operacyjnym.',
      hint: 'Znaleziono nową zawartość.',
      update: 'Nowa zawartość jest dostępna.',
      gotIt: 'Rozumiem',
    },
  ],
  [
    ['sk', 'sk-SK'],
    {
      install: 'Inštalácia',
      iOSInstall:
        "Klikni na tlačidlo zdieľania a potom na 'Pridať na domovskú obrazovku'",
      cancel: 'Zrušiť',
      close: 'Zavrieť',
      prevImage: 'Predchádzajúci obrázok',
      nextImage: 'Ďalší obrázok',
      desc: 'Popis',
      feature: 'Kľúčové vlastnosti',
      explain:
        'Túto aplikáciu je možné nainštalovať na počítač alebo mobil. Toto umožní tejto webovej aplikácii správať sa ako každá iná nainštalovaná aplikácia. Nájdeš ju vo svojom zozname aplikácií a budeš si ju môcť pripnúť na domovskú obrazovku, do ponuky Štart alebo na panel úloh. Táto nainštalovaná webová aplikácia bude tiež môcť bezpečne komunikovať s ostatnými aplikáciami a operačným systémom.',
      hint: 'Nový obsah bol nájdený.',
      update: 'Nový obsah je dostupný.',
      gotIt: 'Rozumiem',
    },
  ],
  [
    ['fr', 'fr-FR'],
    {
      install: 'Installer',
      iOSInstall:
        "Appuyez sur le bouton partager puis 'Ajouter à l'écran d'accueil'",
      cancel: 'Annuler',
      close: 'Fermer',
      prevImage: 'Image précédente',
      nextImage: 'Image suivante',
      desc: 'Description',
      feature: 'Composants clés',
      explain:
        "Cette app peut être installée sur PC ou smartphone.  Cela permettra de rendre cette page web comme n'importe quelle autre application.  Vous la trouverez dans votre liste d'application et serez capable de la pin sur votre écran principal et divers menus.  L'application web installée sera capable d'interagir avec les autres applications et le système d'exploitation.",
      hint: 'Nouveau contenu trouvé.',
      update: 'De nouveaux contenus sont disponibles.',
      gotIt: 'Compris',
    },
  ],
  [
    ['es', 'es-ES'],
    {
      install: 'Instalar',
      iOSInstall:
        "Toque el botón compartir y luego 'Agregar a la pantalla de inicio'",
      cancel: 'Cancelar',
      close: 'Cerrar',
      prevImage: 'Imagen anterior',
      nextImage: 'Imagen siguiente',
      desc: 'Descripción',
      feature: 'Características clave',
      explain:
        'Esta aplicación se puede instalar en su PC o dispositivo móvil. Esto permitirá que esta aplicación web se vea y se comporte como cualquier otra aplicación instalada. Lo encontrará en su lista de aplicaciones y podrá fijarlo a su pantalla de inicio, menús de inicio o barras de tareas. Esta aplicación web instalada también podrá interactuar de manera segura con otras aplicaciones y su sistema operativo.',
      hint: 'Nuevo contenido encontrado.',
      update: 'Hay nuevo contenido disponible.',
      gotIt: 'Entendido',
    },
  ],
  [
    ['it', 'it-IT'],
    {
      install: 'Installa',
      iOSInstall:
        "Tocca il pulsante di condivisione e poi 'Aggiungi alla schermata Home'",
      cancel: 'Annulla',
      close: 'Chiudi',
      prevImage: 'Immagine precedente',
      nextImage: 'Immagine successiva',
      desc: 'Descrizione',
      feature: 'Funzionalità principali',
      explain:
        "Questa app può essere installata sul tuo PC o dispositivo mobile. In questo modo questa web app apparirà e si comporterà come qualsiasi altra app installata. La troverai nell'elenco delle app e potrai aggiungerla alla schermata Home, al menu Start o alla barra delle applicazioni. Questa web app installata potrà anche interagire in modo sicuro con altre app e con il tuo sistema operativo.",
      hint: 'Nuovo contenuto trovato.',
      update: 'È disponibile nuovo contenuto.',
      gotIt: 'Capito',
    },
  ],
  [
    ['ja', 'ja-JP'],
    {
      install: 'インストール',
      iOSInstall:
        '共有ボタンをタップし、「ホームスクリーンに追加」をタップします',
      cancel: 'キャンセル',
      close: '閉じる',
      prevImage: '前の画像',
      nextImage: '次の画像',
      desc: '詳細',
      feature: '主な特徴',
      explain:
        'このアプリは、PCまたはモバイルデバイスにインストールすることができます。 これにより、このウェブアプリは、インストールされている他のアプリと同様に表示され、動作するようになります。 アプリ一覧で見つけることができ、ホーム画面、スタートメニュー、タスクバーに固定することができます。 このインストールされたウェブアプリケーションは、他のアプリケーションやオペレーティングシステムと安全にやり取りすることもできます。',
      hint: '新しいコンテンツが見つかりました。',
      update: '新しいコンテンツが登場しました。',
      gotIt: 'わかりました',
    },
  ],
  [
    ['tr', 'tr-TR'],
    {
      install: 'Yükle',
      iOSInstall:
        "Paylaş düğmesine ve ardından 'Ana Ekrana Ekle' düğmesine basın",
      cancel: 'İptal',
      close: 'Kapat',
      prevImage: 'Önceki Resim',
      nextImage: 'Sonraki Resim',
      desc: 'Tanım',
      feature: 'Ana Özellikler',
      explain:
        "Bu uygulama PC'nize veya mobil cihazınıza yüklenebilir. Yüklenmesi bu web uygulamasının diğer yüklü uygulamalar gibi görünmesini ve davranmasını sağlar. Yüklenen web uygulamasını uygulama listenizde bulabilir ve ana ekranınıza, menülere veya görev çubuklarına sabitleyebilirsiniz. Aynı zamanda yüklenen web uygulaması, diğer uygulamalar ve işletim sisteminizle güvenli bir şekilde etkileşime girebilecektir.",
      hint: 'Yeni içerik bulundu.',
      update: 'Yeni içerik mevcut.',
      gotIt: 'Anladım',
    },
  ],
  [
    ['ko', 'ko-KR'],
    {
      install: '설치',
      iOSInstall: "공유 버튼을 누르고 '홈 화면에 추가'를 누르세요",
      cancel: '취소',
      close: '닫기',
      prevImage: '이전 이미지',
      nextImage: '다음 이미지',
      desc: '설명',
      feature: '주요 기능',
      explain:
        '이 앱은 PC 또는 모바일 장치에 설치할 수 있습니다. 이렇게 하면 이 웹 앱은 다른 설치된 앱과 마찬가지로 표시되고 작동합니다. 앱 목록에서 찾을 수 있으며 홈 화면, 시작 메뉴, 작업 표시줄에 고정할 수 있습니다. 설치된 웹 앱은 다른 앱과 안전하게 상호 작용할 수 있습니다.',
      hint: '새로운 콘텐츠를 찾았습니다.',
      update: '새로운 콘텐츠가 있습니다.',
      gotIt: '알겠습니다',
    },
  ],
  [
    ['fi', 'fi-FI'],
    {
      install: 'Asenna',
      iOSInstall: "Paina Jaa-painiketta ja sitten 'Lisää kotiin'-painiketta",
      cancel: 'Peruuta',
      close: 'Sulje',
      prevImage: 'Edellinen kuva',
      nextImage: 'Seuraava kuva',
      desc: 'Kuvaus',
      feature: 'Avainominaisuudet',
      explain:
        'Tämä sovellus on asennettavissa tietokoneelle tai mobiililaitteelle. Tämä mahdollistaa sovelluksen toiminnan tietokoneohjelmana. Löydät sen sovelluslistasta ja voit kiinnittää sen työpöydälle, kotinäytölle, tehtäväpalkkiin tai muulle listalle. Asennettu sovellus voi turvallisesti olla vuorovaikutuksessa muiden sovellusten ja käyttöjärjestelmäsi kanssa.',
      hint: 'Uutta sisältöä.',
      update: 'Uutta sisältöä on saatavilla.',
      gotIt: 'Selvä',
    },
  ],
  [
    ['hu', 'hu-HU'],
    {
      install: 'Telepítés',
      iOSInstall:
        "Nyomd meg a megosztás gombot, majd a 'Hozzáadás a kezdőképernyőhöz' opciót",
      cancel: 'Mégse',
      close: 'Bezárás',
      prevImage: 'Előző kép',
      nextImage: 'Következő kép',
      desc: 'Leírás',
      feature: 'Főbb jellemzők',
      explain:
        'Ez az alkalmazás telepíthető PC-re vagy mobil eszközre. Ez lehetővé teszi, hogy ez a webalkalmazás úgy nézzen ki és viselkedjen, mint bármely más telepített alkalmazás. Az alkalmazáslistában találod majd, és hozzáadhatod a kezdőképernyőhöz, indító menühöz vagy a feladatok sávjához. Az telepített webalkalmazás biztonságosan interakcióba léphet más alkalmazásokkal és az operációs rendszerrel.',
      hint: 'Új tartalom található.',
      update: 'Új tartalom érhető el.',
      gotIt: 'Értem',
    },
  ],
  [
    ['id', 'id-ID'],
    {
      install: 'Install',
      iOSInstall: "Ketuk tombol bagikan, lalu 'Tambahkan ke Layar Utama'",
      cancel: 'Batal',
      close: 'Tutup',
      prevImage: 'Gambar sebelumnya',
      nextImage: 'Gambar selanjutnya',
      desc: 'Keterangan',
      feature: 'Fitur',
      explain:
        'Aplikasi ini dapat diinstal di PC atau perangkat seluler Anda.  Ini akan memungkinkan aplikasi web ini terlihat seperti aplikasi terpasang lainnya.  Anda bisa menemukannya di daftar aplikasi dan dapat menyematkannya ke layar beranda, menu start, atau menu ke taskbar.  Aplikasi web yang terinstal ini juga dapat berinteraksi dengan aplikasi lain dan dengan sistem operasi yang Anda gunakan. ',
      hint: 'Konten baru ditemukan.',
      update: 'Konten baru telah tersedia.',
      gotIt: 'Mengerti',
    },
  ],
  [
    ['nl', 'nl-NL'],
    {
      install: 'Installeren',
      iOSInstall: "Druk op de share button en dan op 'Add to Home Screen'",
      cancel: 'Annuleren',
      close: 'Sluiten',
      prevImage: 'Vorige Foto',
      nextImage: 'Volgende Foto',
      desc: 'Beschrijving',
      feature: 'Belangrijkste mogelijkheden',
      explain:
        'Deze app kan op uw PC of mobiel toestel geïnstalleerd worden. Dit laat toe om deze webapp er uit te laten alsof het een normale app is. Je kan het terugvinden in jouw applijsten en kan het op je homescreen, start menu of taakbalk vastzetten. Deze geïnstalleerde webapp zal ook veilig samenwerken met andere apps en uw besturingssysteem. ',
      hint: 'Nieuwe inhoud gevonden.',
      update: 'Nieuwe inhoud is beschikbaar.',
      gotIt: 'Begrepen',
    },
  ],
]
