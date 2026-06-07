export const TRANSLATIONS = {
  ru: {
    hub: {
      lead: 'Выбери режим тренировки.',
      plateTitle: 'Номерные знаки',
      plateDesc: 'Складывай цифры и буквы быстрее таймера.',
      cardTitle: 'Банковские карты',
      cardDesc: 'Запомни 16-значный номер за несколько секунд.',
      back: 'Назад',
    },
    card: {
      start: 'Начать',
      startHint: 'Пробел · Enter',
      memorize: 'Запомни номер карты',
      type: 'Введи номер карты',
      check: 'Проверить',
      placeholder: '0000',
      retry: 'Повторить',
      nextCard: 'Другой номер',
    },
    nav: {
      game: 'Играть',
      settings: 'Настройки',
      stats: 'Статистика',
      alphabet: 'Алфавит',
    },
    common: {
      secSuffix: 'с',
    },
    game: {
      lead: 'Складывай цифры и значения букв без пауз и лишнего шума.',
      hint: '<strong>Сумма = 3 цифры номера + значения букв.</strong> Регион не считается. Пример: А123ВС → 1 + 2 + 3 + 1 + 3 + 19 = 29.',
      start: 'Начать игру',
      startHint: 'Пробел · Enter',
      check: 'Проверить',
      placeholder: 'Ответ',
      pauseLabel: 'Поставить игру на паузу',
      resumeLabel: 'Возобновить игру',
      answerLabel: 'Введите сумму цифр и букв номера',
    },
    settings: {
      title: 'Настройки',
      lead: 'Собери свой режим тренировки и сразу вернись в раунд.',
      tabPlate: 'Номерные знаки',
      tabCard: 'Банковские карты',
      tabGeneral: 'Общие',
      cardMemoryTime: 'Время показа (с)',
      cardOnCorrect: 'Если верно',
      cardOnWrong: 'Если ошибка',
      timer: 'Таймер',
      showLetterValues: 'Показывать номера алфавита',
      onCorrect: 'Если верно',
      onCorrect_next: 'Сразу следующий',
      onCorrect_showResult: 'Показать результат',
      onCorrect_wait: 'Ждать кнопку',
      onWrong: 'Если ошибка',
      onWrong_showAnswer: 'Показать ответ',
      onWrong_next: 'Следующий',
      onWrong_retry: 'Ещё попытка',
      regionMode: 'Регион',
      regionMode_real: 'Реальные коды РФ',
      regionMode_random: 'Случайные цифры',
      plateStyle: 'Стиль номера',
      plateStyle_stylized: 'Стилизованный',
      plateStyle_gost: 'По ГОСТу',
      theme: 'Тема',
      theme_light: 'Светлая',
      theme_dark: 'Тёмная',
      save: 'Сохранить',
    },
    stats: {
      title: 'Статистика',
      lead: 'Лента сессий и графики в одном экране без перегруза.',
      historyTitle: 'История и графики',
      historyLead: 'Следи за ответами, временем и сериями по дням и месяцам.',
      clear: 'Очистить',
      tabHistory: 'История',
      tabCharts: 'Графики',
      empty: 'Статистика пока пустая',
      daily: 'По дням (7 дней)',
      monthly: 'По месяцам (6 месяцев)',
      accuracy: 'Точность по дням (14 дней)',
      streak: 'Лучшая серия',
      streakUnit: 'подряд',
      avgTime: 'Среднее время верного ответа',
      favTime: 'Любимое время суток',
      timeRanges: ['Ночь (0–6)', 'Утро (6–12)', 'День (12–18)', 'Вечер (18–24)'],
      correct: 'Верно',
      wrong: 'Неверно',
      timeout: 'Таймаут',
      accuracyPct: 'Точность %',
      noData: 'Нет данных',
      answer: 'Ответ',
      page: 'Страница {n} из {m}',
      unknownDate: 'Дата неизвестна',
      filterAll: 'Все игры',
      filterPlate: 'Номерные знаки',
      filterCard: 'Банковские карты',
    },
    alphabet: {
      title: 'Алфавит',
      lead: 'Быстрый справочник по буквам и их числовым значениям.',
      forward: 'Прямой порядок',
      reverse: 'Обратный порядок',
      notFound: 'Страна не найдена',
    },
    result: {
      correct: 'Верно!',
      wrong: 'Неверно',
      wrongAnswer: 'Неверно. Правильный ответ: ',
      timeout: 'Время вышло. Правильный ответ: ',
    },
  },

  en: {
    hub: {
      lead: 'Choose your training mode.',
      plateTitle: 'License Plates',
      plateDesc: 'Sum digits and letters faster than the timer.',
      cardTitle: 'Bank Cards',
      cardDesc: 'Memorise a 16-digit card number in seconds.',
      back: 'Back',
    },
    card: {
      start: 'Start',
      startHint: 'Space · Enter',
      memorize: 'Memorise the card number',
      type: 'Enter the card number',
      check: 'Check',
      placeholder: '0000',
      retry: 'Retry',
      nextCard: 'New card',
    },
    nav: {
      game: 'Play',
      settings: 'Settings',
      stats: 'Statistics',
      alphabet: 'Alphabet',
    },
    common: {
      secSuffix: 's',
    },
    game: {
      lead: 'Sum digits and letter values before the timer runs out.',
      hint: '<strong>Sum = 3 plate digits + letter values.</strong> Region not counted. Example: А123ВС → 1 + 2 + 3 + 1 + 3 + 19 = 29.',
      start: 'Start game',
      startHint: 'Space · Enter',
      check: 'Check',
      placeholder: 'Answer',
      pauseLabel: 'Pause game',
      resumeLabel: 'Resume game',
      answerLabel: 'Enter the sum of digits and letter values',
    },
    settings: {
      title: 'Settings',
      lead: 'Configure your training mode and get back to the round.',
      tabPlate: 'License Plates',
      tabCard: 'Bank Cards',
      tabGeneral: 'General',
      cardMemoryTime: 'Show duration (s)',
      cardOnCorrect: 'On correct',
      cardOnWrong: 'On wrong',
      timer: 'Timer',
      showLetterValues: 'Show alphabet values',
      onCorrect: 'On correct',
      onCorrect_next: 'Next immediately',
      onCorrect_showResult: 'Show result',
      onCorrect_wait: 'Wait for button',
      onWrong: 'On wrong',
      onWrong_showAnswer: 'Show answer',
      onWrong_next: 'Next',
      onWrong_retry: 'Retry',
      regionMode: 'Region',
      regionMode_real: 'Real RF codes',
      regionMode_random: 'Random digits',
      plateStyle: 'Plate style',
      plateStyle_stylized: 'Stylized',
      plateStyle_gost: 'GOST standard',
      theme: 'Theme',
      theme_light: 'Light',
      theme_dark: 'Dark',
      save: 'Save',
    },
    stats: {
      title: 'Statistics',
      lead: 'Session feed and charts in one screen.',
      historyTitle: 'History & charts',
      historyLead: 'Track answers, time and streaks by day and month.',
      clear: 'Clear',
      tabHistory: 'History',
      tabCharts: 'Charts',
      empty: 'No statistics yet',
      daily: 'By day (7 days)',
      monthly: 'By month (6 months)',
      accuracy: 'Accuracy by day (14 days)',
      streak: 'Best streak',
      streakUnit: 'in a row',
      avgTime: 'Avg correct answer time',
      favTime: 'Favourite time of day',
      timeRanges: ['Night (0–6)', 'Morning (6–12)', 'Afternoon (12–18)', 'Evening (18–24)'],
      correct: 'Correct',
      wrong: 'Wrong',
      timeout: 'Timeout',
      accuracyPct: 'Accuracy %',
      noData: 'No data',
      answer: 'Answer',
      page: 'Page {n} of {m}',
      unknownDate: 'Unknown date',
      filterAll: 'All games',
      filterPlate: 'License Plates',
      filterCard: 'Bank Cards',
    },
    alphabet: {
      title: 'Alphabet',
      lead: 'Quick reference for letters and their numeric values.',
      forward: 'Forward order',
      reverse: 'Reverse order',
      notFound: 'Country not found',
    },
    result: {
      correct: 'Correct!',
      wrong: 'Wrong',
      wrongAnswer: 'Wrong. Correct answer: ',
      timeout: "Time's up. Correct answer: ",
    },
  },
};

export function t(lang, key) {
  const keys = key.split('.');
  let obj = TRANSLATIONS[lang] || TRANSLATIONS.ru;
  for (const k of keys) {
    if (obj == null) return key;
    obj = obj[k];
  }
  return obj ?? key;
}

export function applyTranslations(lang) {
  // text content (and innerHTML for data-i18n-html elements)
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const val = t(lang, el.dataset.i18n);
    if (el.dataset.i18nHtml !== undefined) {
      el.innerHTML = String(val);
    } else {
      el.textContent = String(val);
    }
  });

  // placeholder attributes
  document.querySelectorAll('[data-i18n-ph]').forEach((el) => {
    el.placeholder = t(lang, el.dataset.i18nPh);
  });

  // aria-label attributes (static only; dynamic ones handled in JS)
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    el.setAttribute('aria-label', t(lang, el.dataset.i18nAria));
  });

  document.documentElement.lang = lang;
}
