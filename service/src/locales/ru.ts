import type en from './en';

export default {
  // Username errors (Profile, AuthModal)
  USERNAME_ERRORS: {
    empty: 'Введите имя пользователя',
    short: 'Минимум {{min}} символа',
    long: 'Длина имени — до {{max}} символов',
    spaces: 'Уберите пробелы из имени',
    underscore: 'Подчёркивание (_) недопустимо',
    emoji: 'Эмодзи недопустимы',
    special: 'Спецсимволы недопустимы',
    characters: 'Используйте только латинские буквы и цифры',
    taken: 'Это имя уже занято',
  },

  // Auth titles (AuthModal)
  AUTH_TITLES: {
    login: 'Вход',
    register: 'Регистрация',
    forgot: 'Сброс пароля',
  },

  // Auth subtitles (AuthModal)
  AUTH_SUBTITLES: {
    login: 'Нет аккаунта?',
    register: 'Уже есть аккаунт?',
    forgot: 'Вспомнили пароль?',
  },

  // Auth link phrases (AuthModal)
  AUTH_PHRASES: {
    register: ['создать аккаунт', 'зарегистрироваться', 'присоединиться'],
    login: ['войти в аккаунт', 'с возвращением', 'вернуться ко входу'],
    forgot: ['сбросить пароль', 'восстановить доступ', 'забыли пароль?'],
    resend: ['запросить код', 'код не пришёл?', 'отправить снова'],
  },

  // Auth errors (useAuthForm, OAuthCallback)
  AUTH_ERRORS: {
    invalid_credentials: 'Неверная почта или пароль',
    email_not_verified: 'Почта ещё не подтверждена',
    email_taken: 'Эта почта уже зарегистрирована',
    send_limit: 'Слишком много запросов. Попробуйте позже',
    mail_delivery_failed: 'Не удалось отправить код. Попробуйте ещё раз',
    invalid_code: 'Код неверный или устарел',
    too_many_attempts: 'Слишком много попыток. Запросите новый код',
    username_taken: 'Это имя уже занято',
    invalid_reset_token: 'Ссылка недействительна или устарела. Введите почту, чтобы получить новую',
    invalid_request: 'Проверьте поля и попробуйте ещё раз',
    network: 'Сервер недоступен. Проверьте подключение',
    invalid_google_token: 'Не удалось войти через Google',
    google_email_unverified: 'Ваша почта Google не подтверждена',
    oauth_disabled: 'Вход через Google временно недоступен',
  },

  // Google sign-in (OAuthCallback)
  OAUTH_CALLBACK: {
    loading: 'Выполняем вход',
    failed: 'Не удалось войти через Google',
    denied: 'Вход через Google отменён',
    backToLogin: 'Вернуться ко входу',
  },

  // Catalog errors (Home, SearchModal, TestPage, TestResult)
  LOAD_ERROR: {
    title: 'Тесты временно недоступны',
    text: 'Не удалось связаться с сервером. Попробуйте чуть позже',
    action: 'Повторить',
  },

  // Test introduction (TestPage)
  TEST_INTRO: {
    choose: 'Выберите вариант ответа',
    practice: 'Попробуйте выбрать любой вариант. Ваши ответы начнут учитываться со следующего вопроса.',
    scale: 'Выберите точку между двумя подписями. Чем ближе круг к краю, тем точнее эта подпись описывает ваш ответ.',
    title: 'Передвиньте круг, чтобы ответить.',
    text: 'Полностью согласны? Скорее да? Не уверены? Остановите круг в любой точке шкалы.',
  },

  // Profile errors (Profile, AvatarPicker)
  PROFILE_ERRORS: {
    username_taken: 'Это имя уже занято',
    invalid_request: 'Используйте только латинские буквы и цифры',
    network: 'Сервер недоступен. Проверьте подключение',
  },

  // Profile settings (Profile, AvatarPicker, NavBar)
  PROFILE_TEXTS: {
    subscribed: 'Premium',
    subscriberProfile: 'Профиль, подписка активна',
    retrySubscription: 'Проверить подписку ещё раз',
    title: 'Профиль',
    changeAvatar: 'Изменить',
    chooseAvatar: 'Выбрать аватар',
    chooseBackground: 'Выбрать фон',
    avatarPicker: 'Настройка аватара',
    avatarControls:
      'Проведите или нажмите стрелки вверх и вниз для выбора аватара, влево и вправо для выбора фона. Изменения сохраняются автоматически. Нажмите Escape, чтобы закрыть.',
    retryAvatar: 'Повторить',
    name: 'Имя',
    email: 'Почта',
    resetPassword: 'Сбросить пароль',
    saved: 'Сохранённое',
    savedUnavailable: 'Сохранённые тесты появятся позже',
    aiConsent: 'Разрешить ИИ-разбор',
    aiDetails:
      'Разрешите Balb передавать ваши ответы и баллы внешнему поставщику ИИ для анализа. Разрешение можно отозвать в любой момент.',
    aiSaveError: 'Не удалось сохранить настройку. Попробуйте ещё раз.',
    aiSyncError: 'Настройка сохранена. Перезагрузите страницу для обновления сессии.',
    backToResult: 'К результату',
    exit: 'Выйти',
    save: 'Сохранить',
    cancel: 'Отмена',
    saveError: 'Что-то пошло не так. Попробуйте ещё раз',
  },

  // Test interface (TestPage, AnswerSlider, TestProgress, TestResult)
  TEST_TEXTS: {
    updated: 'Тест изменился',
    updatedHint: 'Откройте новую версию, чтобы пройти тест заново.',
    submitError: 'Не удалось рассчитать результат',
    counting: 'Считаем результат',
    intro: 'Как это работает',
    nav: 'Вопросы',
    prev: 'Предыдущий вопрос',
    next: 'Следующий вопрос',
    finish: 'Посмотреть результат',
    exit: 'Выйти',
    answer: 'Ваш ответ',
    progress: '{{title}}, вопрос',
    again: 'Пройти снова',
    otherAccount: 'Войдите в аккаунт, с которого вы проходили этот тест.',
    saving: 'Сохраняем…',
    resultExit: 'Выйти',
    analysis: 'Подробный ИИ-разбор',
    reviewDisabled: 'ИИ-разбор недоступен для этого теста.',
    savePrompt: 'Войдите, чтобы сохранить результат.',
    login: 'Войти',
    unlock: 'Сохраняйте результаты и управляйте ИИ-разбором в профиле.',
    aiOff: 'ИИ-разбор отключён',
    aiHint: 'Включите ИИ-разбор в профиле, чтобы узнать больше о своих ответах.',
    aiSettings: 'Настроить ИИ',
    unlockAction: 'Войти для доступа',
    generate: 'Получить ИИ-разбор',
    generating: 'Готовим ваш разбор…',
    reviewsLeft: '{{remaining}}/{{limit}} бесплатно',
    reviewSubscription: 'Для этого разбора нужна подписка.',
    reviewQuota: 'Слишком много запросов. Попробуйте позже.',
    outdatedReview: 'Результат устарел. Пройдите тест заново для нового разбора.',
    monthlyLimit: 'В этом месяце бесплатные разборы закончились.',
    resets: 'Лимит обновится',
    busy: 'Разбор ещё готовится. Загляните чуть позже.',
    unavailable: 'Разбор временно недоступен. Попробуйте позже.',
    saveError: 'Не удалось сохранить результат.',
    save: 'Сохранить результат',
    cardTitle: 'Кстати',
    insights: 'Пояснения к результату',
    previousInsight: 'Предыдущее пояснение',
    nextInsight: 'Следующее пояснение',
    cardBack: 'Назад',
    cardNext: 'Дальше',
  },

  // Error pages (ErrorScreen)
  ERRORS: {
    exit: 'Выйти',
    retry: 'Попробовать снова',
    hint: 'Нажми на точки, чтобы запустить глайдер',
    '404': {
      title: 'Здесь ничего нет',
      text: 'Страница куда-то пропала. Пока ты выбираешь, куда пойти дальше, точки играют в «Жизнь».',
    },
    OFF: {
      title: 'Нет соединения',
      text: 'Проверь подключение к интернету и попробуй снова. А точки пока продолжат жить.',
    },
    '451': {
      title: 'Сервис недоступен',
      text: 'Balb пока недоступен в твоём регионе.\nМы над этим работаем.',
    },
  },

  // Legal page (Terms)
  TERMS_TEXTS: {
    eyebrow: 'Документы',
    title: 'Условия использования и политика конфиденциальности',
    updated: 'Обновлено',
    contents: 'Содержание',
    email: 'Почта',
    hours: 'Часы работы поддержки',
    reply: 'Срок ответа',
  },

  // Cookie notice (CookieNotice)
  COOKIE_NOTICE: {
    label: 'Использование cookie',
    before: 'Мы используем ',
    link: 'файлы cookie',
    after:
      ', чтобы сохранять вход и ваши настройки. Продолжая пользоваться Balb, вы соглашаетесь на использование cookie.',
    accept: 'Принять',
  },

  // Support contacts (Terms)
  CONTACTS: {
    email: 'Здесь будет адрес почты',
    hours: 'Пн–Пт, 07:00–14:00 (UTC+0)',
    reply: 'В течение двух рабочих дней',
  },

  // Page metadata (usePageMeta)
  SEO: {
    home: {
      title: 'Balb · Тесты о вас и ваших друзьях',
      description: 'Тесты Balb о характере, взглядах, отношениях и вкусах. Узнайте больше о себе и друзьях.',
    },
    profile: {
      title: 'Профиль · Balb',
      description: 'Ваш профиль Balb, имя, настройки и результаты тестов.',
      noindex: true,
    },
    testFallback: {
      title: 'Тест · Balb',
      description: 'Пройдите тест Balb и узнайте свой результат.',
    },
    missing: {
      title: 'Тест не найден · Balb',
      description: 'Тест удалён или не существует.',
      noindex: true,
    },
    notFound: {
      title: 'Страница не найдена · Balb',
      description: 'Страница удалена или не существует.',
      noindex: true,
    },
    terms: {
      title: 'Условия использования и политика конфиденциальности · Balb',
      description: 'Условия использования Balb, политика конфиденциальности и cookie, ваши права и наши контакты.',
    },
  },

  // Answer slider (AnswerSlider)
  ANSWER_LABELS: ['Не согласен', 'Скорее не согласен', 'Не уверен', 'Скорее согласен', 'Согласен'],
  SCALE_LABELS: {
    agreement: ['Скорее не согласен', 'Не уверен', 'Скорее согласен'],
    frequency: ['Редко', 'Иногда', 'Часто'],
    likelihood: ['Маловероятно', 'Шансы равны', 'Вероятно'],
    importance: ['Скорее не важно', 'Умеренно важно', 'Скорее важно'],
    intensity: ['Слабо', 'Умеренно', 'Сильно'],
    confidence: ['Скорее не уверен', 'Сомневаюсь', 'Скорее уверен'],
    preference: ['Скорее не нравится', 'Нейтрально', 'Скорее нравится'],
    profundity: ['Скорее не глубоко', 'Средне', 'Скорее глубоко'],
    custom: ['Ближе к началу шкалы', 'Посередине', 'Ближе к концу шкалы'],
  },

  // Search placeholders (SearchModal)
  SEARCH_PLACEHOLDER: {
    start: 'тестов',
    prefix: 'по',
    topics: ['названию', 'теме', 'интересам', 'настроению', 'увлечениям', 'вкусам'],
    end: 'ответов',
  },

  // Shared labels (App-wide)
  common: {
    settings: 'Настройки',
    appearance: 'Оформление',
    darkMode: 'Тёмная тема',
    light: 'Светлая',
    dark: 'Тёмная',
    language: 'Язык',
    search: 'Поиск',
    closeSearch: 'Закрыть поиск',
    nothing: 'Ничего не найдено',
    trySearch: 'Попробуйте другой запрос или проверьте написание',
    loading: 'Загрузка, подождите',
    close: 'Закрыть',
    minute: 'мин',
    featured: 'Подборка тестов',
    slide: 'Показать слайд {{index}}',
    carousel: 'карусель',
    filter: 'Фильтр по категориям',
    retry: 'Загрузить категории снова',
    noCategories: 'Категорий пока нет',
    noTests: 'Тестов пока нет',
    empty: 'В категории «{{title}}» пока нет тестов',
    soon: 'Скоро здесь появятся новые тесты',
    all: 'Показать все тесты',
    headline: 'Balb — тесты о вас и ваших друзьях',
    login: 'Войти',
    test_one: '{{title}} — {{count}} вопрос в Balb. Пройдите тест и сравните результат с друзьями.',
    test_few: '{{title}} — {{count}} вопроса в Balb. Пройдите тест и сравните результат с друзьями.',
    test_many: '{{title}} — {{count}} вопросов в Balb. Пройдите тест и сравните результат с друзьями.',
    test_other: '{{title}} — {{count}} вопроса в Balb. Пройдите тест и сравните результат с друзьями.',
  },

  // Footer links (Footer)
  footer: {
    nav: 'Ссылки',
    explore: 'Разделы',
    all: 'Все тесты',
    categories: 'Категории',
    company: 'О Balb',
    subscription: 'Подписка',
    contact: 'Контакты',
    privacy: 'Конфиденциальность',
    terms: 'Условия',
    rights: 'Balb. Все права защищены.',
    tagline: 'Узнавайте себя лучше с каждым тестом.',
  },

  // Auth forms (AuthModal, useAuthForm, PasswordInput, OAuthCallback)
  auth: {
    unknown: 'Что-то пошло не так. Попробуйте ещё раз',
    verify: 'Подтвердить',
    reset: 'Сменить пароль',
    continue: 'Продолжить',
    email: 'Почта',
    username: 'Имя пользователя',
    password: 'Пароль',
    newPassword: 'Новый пароль',
    confirm: 'Повторите пароль',
    forgot: 'Забыли пароль?',
    resend: 'Отправить ещё раз',
    register: 'Зарегистрироваться',
    login: 'Войти',
    code: 'Код из {{count}} цифр',
    confirmation: 'Код подтверждения',
    hide: 'Скрыть пароль',
    show: 'Показать пароль',
    apple: 'Продолжить с Apple',
    google: 'Продолжить с Google',
    agreement:
      'Продолжая, вы принимаете <terms>условия использования</terms> и подтверждаете, что ознакомились с <privacy>политикой конфиденциальности</privacy>.',
    enterEmail: 'Введите почту',
    validEmail: 'Укажите корректный адрес, например name@mail.com',
    enterPassword: 'Введите пароль',
    enterCode: 'Введите код из {{count}} цифр',
    short: 'Пароль должен содержать минимум {{min}} символов',
    long: 'Длина пароля — до {{max}} символов',
    match: 'Пароли не совпадают',
    expired: 'Срок действия кода истёк. Подтвердите почту снова',
    link: 'Если адрес {{email}} зарегистрирован, мы отправили ссылку для сброса пароля',
    changed: 'Пароль изменён. Войдите с новым паролем',
    sent: 'Мы отправили код из {{count}} цифр на {{email}}',
    oauthTitle: 'Вход через Google · Balb',
    oauthText: 'Выполняется вход через Google.',
  },

  // Avatar names (AvatarPicker)
  avatars: ['Пришелец', 'Медвежонок', 'Ромашка', 'Гриб', 'Манэки-нэко', 'Пешеход', 'Доска для сёрфинга'],

  // Avatar backgrounds (AvatarPicker)
  colors: ['Лавандовый', 'Барвинковый', 'Золотой'],
} satisfies typeof en;
