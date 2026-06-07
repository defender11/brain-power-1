# PLAN — Brain Power: Игра для прокачки мозга

## Описание
SPA на HTML/CSS/JS. Игроку показывается автомобильный номер — нужно сложить 3 цифры основной части + числовые значения букв (позиция в полном русском алфавите) и ввести ответ до истечения таймера. Регион в сумму не входит. Поведение игры и внешний вид настраиваются.

---

## Файловая структура

```
index.html
css/
  style.css     — кастомные стили поверх Bootstrap (plate, timer, result)
  plate.css     — визуал номерного знака (stylized + gost)
  theme.css     — минимальные переопределения для тёмной темы plate
js/
  data.js       — конфиги стран, настройки по умолчанию, фабрика статистики
  storage.js    — единственная точка доступа к localStorage
  plate.js      — генерация и рендер номера, подсчёт суммы
  game.js       — игровой цикл, таймер, пауза, механика
  nav.js        — SPA-навигация, пауза при смене раздела, createEmptyState
  settings.js   — секция «Настройки»
  stats.js      — секция «Статистика» + Chart.js графики
  alphabet.js   — секция «Алфавит»
  app.js        — точка входа, связывает все модули
CDN (в index.html):
  Bootstrap 5.3 CSS + JS
  Chart.js 4.x
```

---

## Контракты между модулями

**`storage.js`** — все модули используют только его, не пишут в localStorage напрямую:
```
loadSettings()           → объект настроек
saveSettings(settings)   → void
loadStats()              → массив записей
addStatEntry(entry)      → void
clearStats()             → void
```

**`plate.js`**:
```
generatePlate(country, regionMode)                  → объект plate
renderPlate(plate, containerEl, style, showValues)  → void
calcSum(plate)                                      → number
formatPlateString(plate)                            → string
```

**`game.js`**:
```
startRound(settings)    → void
stopGame()              → void
pauseGame()             → void   ← новое
resumeGame()            → void   ← новое
```

**`nav.js`**:
```
initNav()               → void
navigateTo(sectionId)   → void
createEmptyState(text)  → HTMLElement
```

**`stats.js`**:
```
initStats()             → void
renderStats()           → void
renderCharts()          → void   ← новое
```

---

## Агенты

| Агент | Модель | Файлы |
|-------|--------|-------|
| Я (Claude) | claude-sonnet-4-6 | `data.js`, `storage.js`, `nav.js`, `app.js`, ревью всего |
| Codex | gpt-5.5 high fast | `index.html`, `css/style.css`, `css/theme.css`, `settings.js`, `stats.js`, `alphabet.js` |
| OpenCode | DeepSeek V4 Flash Free | `plate.js`, `css/plate.css`, `game.js` |
| Gemma | Gemma 4 E4B (LM Studio local) | `README.md`, мелкие изолированные правки |

---

## Порядок выполнения

Все агенты работают на одном компьютере — строго последовательно.

```
── Итерация 1 (выполнено) ────────────────────────────────────────────────
Шаг 1  Я        data.js ✅, storage.js ✅
Шаг 2  Codex    index.html ✅, css/style.css ✅
       OpenCode  plate.js ✅, css/plate.css ✅
Шаг 3  Codex    settings.js ✅, stats.js ✅, alphabet.js ✅, theme.css ✅
       OpenCode  game.js ✅
Шаг 4  Я        nav.js ✅, app.js ✅
Шаг 5  Я        ревью + правки багов ✅

── Итерация 2 (текущая) ──────────────────────────────────────────────────
Шаг 6  Я        #22 — pauseGame/resumeGame в game.js и nav.js, data-bs-theme в app.js
Шаг 7  Codex    #23 — Bootstrap CDN + Chart.js CDN + рефакторинг index.html и style.css
Шаг 8  Codex    #24 — Bootstrap-рефакторинг settings.js, stats.js, alphabet.js, theme.css
                       (нужен шаг 7 — canvas-элементы должны быть в HTML)
Шаг 9  OpenCode #25 — Chart.js графики в stats.js
                       (нужен шаг 8 — canvas в DOM + Bootstrap dark mode готовы)
Шаг 10 Codex    #27 — Swiper в stats.js и alphabet.js
                       (нужен шаг 9 — графики готовы, иначе второй слайд пустой)
Шаг 11 Я        #26 — ревью итерации 2
```

---

## Задачи

| # | Задача | Файл | Агент | Приоритет | Статус |
|---|--------|------|-------|-----------|--------|
| 1 | Data-модели: конфиг страны, схема статистики, схема настроек | `js/data.js` | Я | high | done |
| 1.5 | localStorage-обёртка | `js/storage.js` | Я | high | done |
| 2 | HTML-структура: 4 секции | `index.html` | Codex | high | done |
| 3 | SPA-навигация | `js/nav.js` | Я | high | done |
| 4 | Базовый CSS mobile-first | `css/style.css` | Codex | high | done |
| 5 | Конфиг РФ: маппинг букв, коды регионов | `js/data.js` | Я | high | done |
| 6 | Генерация номера по конфигу | `js/plate.js` | OpenCode | high | done |
| 7 | Визуальный компонент номера (stylized + gost) | `css/plate.css` | OpenCode | high | done |
| 8 | Подсчёт суммы | `js/plate.js` | OpenCode | high | done |
| 9 | Поле ввода + Enter + валидация | `js/game.js` | OpenCode | high | done |
| 10 | Таймер обратного отсчёта | `js/game.js` | OpenCode | high | done |
| 11 | Игровая механика (onCorrect / onWrong) | `js/game.js` | OpenCode | high | done |
| 12 | Числовые значения букв под номером | `js/plate.js` | OpenCode | high | done |
| 13 | Секция «Настройки»: 8 настроек + localStorage | `js/settings.js` | Codex | high | done |
| 14 | Секция «Статистика»: список + кнопка очистки | `js/stats.js` | Codex | high | done |
| 15 | Секция «Алфавит»: прямой и обратный порядок | `js/alphabet.js` | Codex | medium | done |
| 16 | Тёмная/светлая тема | `css/theme.css` | Codex | medium | done |
| 17 | Финальная сборка (app.js + скрипты в index.html) | `js/app.js` | Я | high | done |
| 18 | Ревью итерации 1 + правки багов | — | Я | high | done |
| 19 | Мобильный UX: тестирование и доработка | — | Я | medium | done |
| 20 | Вторая страна — проверка расширяемости архитектуры | `js/data.js` | Я | low | done |
| 21 | README | `README.md` | Gemma | low | done |
| 22 | Пауза таймера при уходе из «Играть», возобновление при возврате; `data-bs-theme` в app.js | `js/game.js`, `js/nav.js`, `js/app.js` | Я | high | done |
| 23 | Bootstrap 5.3 + Chart.js CDN; рефакторинг index.html и style.css; canvas для графиков в #stats | `index.html`, `css/style.css` | Codex | high | done |
| 24 | Bootstrap-рефакторинг settings/stats/alphabet; dark mode через `data-bs-theme` | `js/settings.js`, `js/stats.js`, `js/alphabet.js`, `css/theme.css` | Codex | high | done |
| 25 | Chart.js: два стэкированных графика — по дням (7) и по месяцам (6); correct/wrong/timeout | `js/stats.js` | OpenCode | high | done |
| 26 | Ревью итерации 2 | — | Я | high | done |
| 27 | Swiper.js: слайдер в «Статистике» (История ↔ Графики) и в «Алфавите» (Прямой ↔ Обратный); CDN добавить к задаче #23 | `js/stats.js`, `js/alphabet.js`, `index.html` | Codex | medium | done |
| 28 | **[B1] КРИТИЧНО** `[hidden]` перекрывается Bootstrap `d-flex !important` — вкладки не переключаются. Добавить `[hidden] { display: none !important; }` | `css/style.css` | Я | critical | done |
| 29 | **[B2]** Настройки не возвращают на «Играть» — добавить `navigateTo('game')` перед `startRound` | `js/settings.js` | Codex | high | done |
| 30 | **[B3]** Nav-кнопки: Bootstrap-классы `btn-primary`/`btn-outline-secondary` не обновляются при навигации — переключать в `navigateTo()` | `js/nav.js`, `index.html` | Codex | high | done |
| 31 | **[B4]** `setTimeout` поведения игры не отменяется при смене вкладки — хранить ID в `_game.behaviorTimeoutId`, очищать в `stopGame()` | `js/game.js` | OpenCode | medium | done |
| 32 | **[B5]** Swiper инициализируется в скрытых секциях — перенести init в `sectionchange` обработчики | `js/stats.js`, `js/alphabet.js` | Codex | medium | done |
| 33 | **[UI]** Редизайн «Focus»: bottom nav + Bootstrap Icons + новая палитра + анимации + новая вёрстка всех секций | `css/style.css`, `css/theme.css`, `index.html`, `js/stats.js`, `js/alphabet.js` | Codex | high | done |
| 34 | **[UI]** Цифры значений букв на номере слишком мелкие — `.plate__value` 0.6rem → 0.85rem + font-weight: 600 | `css/plate.css` | OpenCode | medium | done |
| 35 | **[UI]** Bootstrap Icons в result message (`showResult`) + shake-анимация на инпуте при ошибке | `js/game.js` | OpenCode | medium | done |

| 36 | Проверить все `aria-label`, `role`, `aria-live` — убедиться что скринридеры нормально читают игровой экран | `index.html` | Gemma | low | done |
| 37 | Добавить `<meta name="description">` и `<meta name="theme-color">` в `<head>` | `index.html` | Gemma | low | done |
| 38 | PHP CLI-скрипт `scripts/lm-agent.php` — агентный интерфейс к LM Studio: читает файлы проекта, шлёт промпт, возвращает ответ | `scripts/lm-agent.php` | Я | medium | done |
| 39 | **[B-CRITICAL]** `app.js` дублирует `sectionchange` listener для stats — `renderStats()` вызывается дважды, графики уничтожаются и пересоздаются дважды | `js/app.js` | Я | critical | done |
| 40 | **[B-HIGH]** Тёмная тема: `plate.css` использует `--color-text` / `--color-text-muted`, но они не переопределены в `theme.css` — значения букв и регион на номере нечитаемы в dark mode | `css/theme.css` | Codex | high | done |
| 41 | **[B-HIGH]** Chart.js: цвета датасетов захардкожены (`#43d17a`, `#ff6b6b`, `#ffc107`) — не из дизайн-системы, не адаптируются к dark mode. Заменить на `getComputedStyle` от CSS-переменных | `js/stats.js`, `css/plate.css` | OpenCode | high | done |
| 42 | **[B-MEDIUM]** `handleSubmit` дважды вызывает `getElementById('answer-input')` — переменная `input` уже есть на строке 26, `inp` на строке 48 — тот же элемент. Убрать дубль | `js/game.js` | OpenCode | medium | done |
| 43 | **[B-MEDIUM]** Magic number `86400000` в `renderDailyChart` — вынести в `const MS_PER_DAY = 86_400_000` | `js/stats.js` | OpenCode | medium | done |
| 44 | **[B-MEDIUM]** `createStatsEntryElement` использует Unicode-символы `✓ ✗ ⏱` вместо Bootstrap Icons — несоответствие с `game.js`. Заменить на `<i class="bi bi-*">` | `js/stats.js` | Codex | medium | done |
| 45 | **[B-LOW]** `navigateTo` переключает три избыточных класса (`active`, `btn-primary`, `btn-outline-secondary`) поверх `nav__tab--active` — CSS-конфликт при hover/focus. Убрать BS-классы, оставить только `nav__tab--active` | `js/nav.js`, `index.html` | Codex | low | done |
| 46 | **[B-LOW]** `createAlphabetBlock` создаёт `<section>` вместо `<div>` — семантически неверно, вложенная `<section>` без заголовка верхнего уровня | `js/alphabet.js` | Codex | low | done |
| 47 | **[ИГРА]** Нет кнопки паузы в UI игры — пауза реализована в коде (`pauseGame`/`resumeGame`) но недоступна без смены вкладки. Добавить кнопку ⏸ в игровой экран | `index.html`, `js/game.js` | Codex + OpenCode | high | done |
| 48 | **[НАСТРОЙКИ]** Аудит работоспособности: проверить что все 7 настроек (timer, showLetterValues, country, onCorrect, onWrong, regionMode, plateStyle, theme) реально сохраняются, читаются и влияют на игру. Исправить всё что не работает | `js/settings.js`, `js/game.js` | Codex | high | done |
| 49 | **[СТАТИСТИКА]** Переделать навигацию — Swiper для истории и графиков выглядит странно (разная высота слайдов, непредсказуемое поведение). Заменить на Bootstrap Tabs: вкладки «История» и «Графики» в шапке секции | `js/stats.js`, `index.html` | Codex | high | done |
| 50 | **[АЛФАВИТ]** Буквы не рендерятся корректно: `createAlphabetItem` возвращает карточку без обёртки `<div class="col">`, поэтому Bootstrap-сетка `row row-cols-3` не работает — карточки не встают в колонки. Обернуть каждый item в `col` | `js/alphabet.js` | Codex | high | done |
| 51 | **[WEBPACK]** Инициализация сборки: `npm init`, установить `webpack webpack-cli webpack-dev-server html-webpack-plugin mini-css-extract-plugin css-loader`. Создать `webpack.config.js` с entry=`js/app.js`, output=`dist/`, HtmlWebpackPlugin (template `index.html`), MiniCssExtractPlugin. CDN-библиотеки (Bootstrap, Chart.js, Swiper, BI) — оставить в CDN через `externals`. Добавить `npm scripts`: `build`, `watch`, `start` | `webpack.config.js`, `package.json` | Я | high | done |
| 52 | **[WEBPACK]** Конвертировать `data.js`, `storage.js`, `nav.js`, `app.js` в ES-модули: добавить `export function` / `export const` к публичным функциям и константам. `app.js` становится entry-point — импортирует все остальные модули | `js/data.js`, `js/storage.js`, `js/nav.js`, `js/app.js` | Я | high | done |
| 53 | **[WEBPACK]** Конвертировать `plate.js`, `game.js` в ES-модули: именованные `export` для публичных функций, `import` зависимостей из других модулей. `game.js` импортирует из `plate.js`, `storage.js`, `data.js` | `js/plate.js`, `js/game.js` | OpenCode | high | done |
| 54 | **[WEBPACK]** Конвертировать `settings.js`, `stats.js`, `alphabet.js` в ES-модули. Обновить `index.html`: убрать ручные `<script src="js/*.js">` (webpack вставит бандл через HtmlWebpackPlugin), убрать `<link>` для наших CSS-файлов (импортировать через `import '../css/style.css'` в `app.js`) | `js/settings.js`, `js/stats.js`, `js/alphabet.js`, `index.html` | Codex | high | done |
| 55 | **[АЛФАВИТ]** Редизайн раздела: убрать Swiper, показать оба алфавита вертикально стопкой. Прямой порядок сверху, обратный снизу — без слайдера. Карточки в сетке `row-cols-3 row-cols-sm-4 row-cols-lg-6`. Между блоками — `<hr>`. Удалить `_alphabetSwiper`, `initAlphabetSwiper`, `updateAlphabetSwiper` из `alphabet.js`; заменить Swiper-разметку на два простых `<div>` в `index.html` | `js/alphabet.js`, `index.html` | Codex | high | done |
| 56 | **[ТЕМА]** Аудит тёмной темы: пройтись по всем секциям в dark mode, найти и исправить все проблемы контраста и читаемости. Проверить: поле ввода ответа, таймер, кнопки nav и submit, карточки настроек, записи статистики, заголовки секций, текст результата, инпут в dark mode должен иметь светлый фон/текст. CSS-переменные покрывать через `[data-bs-theme="dark"]` | `css/theme.css`, `css/style.css` | Codex | high | done |
| 57 | **[ИГРА]** Игра не запускается автоматически — вместо автостарта показывать кнопку «Начать игру». (1) В `app.js`: убрать прямой вызов `startRound(settings)` из DOMContentLoaded, вместо него показать `#start-btn`. (2) В `index.html`: добавить `<button id="start-btn">` в секцию `#game` (до `#plate-container`). (3) В `game.js`: в `showResult()` после показа результата — снова отображать `#start-btn` вместо перехода к `_pendingNextSettings`; клик по `#start-btn` скрывает его и вызывает `startRound(settings)` | `js/app.js`, `index.html`, `js/game.js` | Я + Codex + OpenCode | high | done |
| 58 | **[НОМЕР]** Тёмный режим: гос знак плохо читается — аудит `plate.css` в dark mode. Усилить контраст рамки, фона, букв, цифр, региона и значений букв под номером. Переменные `--color-text` и `--color-text-muted` должны корректно перекрываться в `[data-bs-theme="dark"] .plate` | `css/plate.css`, `css/theme.css` | OpenCode | high | done |
| 59 | **[ИГРА]** Скрыть игровые элементы до нажатия «Начать игру»: при загрузке страницы скрывать `#pause-btn`, `.timer`, `#timer-display`, `.answer` (инпут + кнопка «Проверить»). Раскрывать их в `startRound()`. Скрывать обратно когда `#start-btn` снова показывается (после раунда) | `js/game.js`, `index.html` | OpenCode + Codex | high | done |
| 60 | **[ИГРА]** Переосмыслить три info-card под игровой зоной («Темп», «Сумма», «Прогресс»): они выглядят как кликабельные карточки, но ничего не делают. Заменить на одну понятную подсказку по правилам расчёта суммы (3 цифры + значения букв, регион не считается) в виде формулы или короткого примера. Убрать вводящий в заблуждение card-стиль | `index.html`, `css/style.css` | Codex | medium | done |
| 61 | **[СТАТИСТИКА]** Новые записи показывать сверху списка. Проверить: в `renderHistory` используется `.slice().reverse()` — убедиться что работает корректно. Если `addStatEntry` добавляет в начало массива — убрать `.reverse()` чтобы не двойной разворот | `js/stats.js`, `js/storage.js` | Codex | medium | done |
| 62 | **[ДАННЫЕ]** Тёмная тема по умолчанию: изменить `theme: 'light'` → `theme: 'dark'` в `DEFAULT_SETTINGS` | `js/data.js` | Я | low | done |
| 63 | **[ШАПКА]** Добавить строку над игровым блоком: слева — текущее время (часы:минуты:секунды, обновляется каждую секунду), справа — селектор страны/языка `<select id="country-select">` с опциями Ru / En. При смене страны — сохранять в localStorage и перезагружать настройки. Зависит от #65 | `index.html`, `js/app.js` | Я + Codex | medium | done |
| 64 | **[АЛФАВИТ]** Показать полный русский алфавит (все 33 буквы). Буквы гос знака (А В Е К М Н О Р С Т У Х) выделить зелёным фоном (`--color-accent`) с тёмным текстом для контраста. Остальные 21 буква — обычный стиль (без значения под буквой). Секция «Прямой порядок» — все 33 по алфавиту, «Обратный» — в обратном порядке | `js/alphabet.js`, `css/style.css` | Codex | medium | done |
| 65 | **[МУЛЬТИ-ЯЗЫК]** Архитектура мульти-языковой поддержки: (1) Добавить конфиг `'en'` в `COUNTRIES` — английские буквы на номерах (A–Z кроме I, O, Q), значения = позиция в латинском алфавите, формат номера `A 123 BB` (аналог RU), регионы-заглушки. (2) Убедиться что `generatePlate`, `renderPlate`, `calcSum` работают при `country='en'` без изменений — конфиг должен быть достаточным. ✅ (3) Обновить `DEFAULT_SETTINGS.country` комментарий. | `js/data.js`, `js/plate.js` | Я + OpenCode | high | done |
| 66 | **[B-HIGH]** Пауза + навигация: если игра стоит на паузе (пользователь нажал ⏸) и игрок уходит на другой раздел и возвращается — `nav.js` вызывает `resumeGame()`, таймер возобновляется, но `updatePauseBtn(false)` не вызывается → кнопка показывает ▶ вместо ⏸. Двойная проблема: (1) `resumeGame()` не обновляет UI кнопки; (2) nav не должен авто-возобновлять игру если пауза была поставлена вручную. Решение: ввести флаг `_game.manualPause = true` при клике на кнопку паузы; в `nav.js` — возобновлять только если `!_game.manualPause`; в `resumeGame()` — вызывать `updatePauseBtn(false)` | `js/game.js`, `js/nav.js` | OpenCode | high | done |
| 67 | **[DOCS]** Обновить `README.md`: убрать «Swiper 11 — слайдеры» (Swiper удалён из проекта), добавить что игра начинается по кнопке «Начать игру» (не автоматически), упомянуть тёмную тему по умолчанию | `README.md` | Gemma | low | done |
| 68 | **[HTML]** Вспышка светлой темы при загрузке: в `<html data-bs-theme="light">` тема захардкожена как `light`, но дефолт теперь `dark`. Изменить атрибут на `data-bs-theme="dark"` чтобы не было белой вспышки до инициализации JS | `index.html` | Gemma | low | done |
| 69 | **[A11Y]** `#answer-input` имеет только `placeholder="Ответ"` без явного `aria-label` — скринридеры могут не озвучить назначение поля. Добавить `aria-label="Введите сумму цифр и букв номера"` | `index.html` | Gemma | low | done |
| 70 | **[SCSS]** Установка: `npm install -D sass sass-loader`. Обновить `webpack.config.js` — заменить правило `\.css$` на `\.(scss|css)$`, добавить `sass-loader` перед `css-loader`. Создать папку `scss/` | `webpack.config.js`, `package.json` | Я | high | done |
| 71 | **[SCSS]** Создать `scss/_variables.scss` — все SCSS-переменные (`$color-accent`, `$radius-lg`, `$shadow-card` и др.) + CSS custom properties (перенести из `tokens.css`). Создать `scss/_mixins.scss` — миксины: `card-base` (border + bg + shadow), `icon-badge` (inline-flex + border-radius + accent), `dark-button-primary`, `rise-in` (animation). Зависит от #70 | `scss/_variables.scss`, `scss/_mixins.scss` | Я | high | done |
| 72 | **[SCSS]** Конвертировать `base.css`, `nav.css`, `hero.css` → `scss/_base.scss`, `scss/_nav.scss`, `scss/_hero.scss`. Использовать `@use 'variables'`, `@use 'mixins'`. Нестинг для dark mode и media queries. Зависит от #71 | `scss/_base.scss`, `scss/_nav.scss`, `scss/_hero.scss` | Codex | medium | done |
| 73 | **[SCSS]** Конвертировать `cards.css`, `game.css`, `stats.css`, `alphabet.css`, `plate.css`, `theme.css` → SCSS-партиалы. Использовать миксин `card-base` в `_cards.scss`, `icon-badge` в `_cards.scss` и `_game.scss`, нестинг `&:hover`, `[data-bs-theme="dark"] &`. Зависит от #71 | `scss/_cards.scss`, `scss/_game.scss`, `scss/_stats.scss`, `scss/_alphabet.scss`, `scss/_plate.scss`, `scss/_theme.scss` | OpenCode | medium | done |
| 74 | **[SCSS]** Создать `scss/main.scss` — точка входа: `@use` всех партиалов в правильном порядке. Обновить `js/app.js`: заменить `import '../css/*.css'` → `import '../scss/main.scss'`. Удалить папку `css/`. Пересобрать: `npm run build`. Зависит от #72 + #73 | `scss/main.scss`, `js/app.js` | Я | high | done |
| 75 | **[ЧАСЫ]** `#clock-display` сейчас внутри `<section id="game">` — скрывается при переходе на другие вкладки. Вынести блок `.game-header` (часы + селектор страны) за пределы `#game`, сделать его постоянно видимым вверху `.app-main` независимо от активной секции. Обновить стили — убрать привязку к `#game`, добавить корректные отступы | `index.html`, `scss/_base.scss` | Codex | medium | done |
| 666 | **[LM-AGENT]** Режим последовательного выполнения: флаг `--all` — скрипт берёт все pending-задачи агента из PLAN.md и прогоняет их одну за другой без ручного выбора. Перед каждой задачей спрашивает `[Y/n/q]` | `scripts/lm-agent.php`, `scripts/README.md` | Я | medium | done |
| 76 | **[B-HIGH]** Переключение языков не работает — смена страны в настройках и в шапке не обновляет алфавит и генерацию номеров; проверить `fillSettingsForm`, обработчик `#country-select` в `app.js` и вызов `renderAlphabet()` после сохранения | `js/settings.js`, `js/app.js` | Codex | high | done |
| 77 | **[UI]** Зелёный цвет выделения букв номера в «Алфавите» слишком яркий — заменить на мягкий полупрозрачный оттенок акцента; в тёмной теме особенно бьёт по глазам | `scss/_alphabet.scss` | OpenCode | medium | done |
| 78 | **[B-HIGH]** После webpack-сборки в форме настроек не выбрана страна — `fillSettingsForm` не проставляет значение `select#input-country`; добавить `option` для `'en'` если его нет | `js/settings.js` | Codex | high | done |
| 79 | **[B-HIGH]** Сохранение настроек сразу запускает счётчик и переводит на «Играть» — убрать прямой вызов `startRound()` из submit-обработчика; вместо этого показывать `#start-btn` (игра ждёт явного старта) | `js/settings.js` | Codex | high | done |
| 80 | **[СТАТИСТИКА]** Пагинация истории — показывать 10 записей на страницу; кнопки «‹» / «›» и счётчик «страница X из Y»; пагинация сбрасывается при очистке истории | `js/stats.js` | Codex | medium | done |
| 81 | **[СТАТИСТИКА]** Новый график: линейный chart «Точность по дням» — % правильных ответов за последние 14 дней. Дополнительно: текстовые карточки «Лучшая серия», «Среднее время правильного ответа», «Любимое время суток для игры» | `js/stats.js` | OpenCode | medium | done |
| 82 | **[ТЕМА]** Алфавит в тёмном режиме: зелёный фон букв номера ослепляет — снизить насыщенность/яркость; цифры-значения почти не видны — усилить контраст; применить через `[data-bs-theme="dark"]` | `scss/_alphabet.scss`, `scss/_theme.scss` | OpenCode | high | done |
| 83 | **[B-MEDIUM]** Лишние отступы в `#game` до старта игры — скрытые блоки (`.answer`, `.timer-wrap`, `#pause-btn`) оставляют пустое пространство; убрать margin/gap у скрытых элементов через `[hidden]` или условный класс | `scss/_game.scss` | OpenCode | medium | done |
| 84 | **[ТЕМА]** Графики в тёмном режиме нечитаемы — оси, сетка, легенда и tooltips захардкожены в светлых цветах; адаптировать через `Chart.defaults` при переключении темы и `getComputedStyle` для цветов | `js/stats.js` | OpenCode | high | done |
| 85 | **[BUG]** Смена языка без визуального отклика: `initCountrySelector` не показывает никакого изменения если игра не запущена (plate-container пуст, start-btn уже виден). Добавить импорты `generatePlate`, `renderPlate`, `COUNTRIES` в `app.js`; после `stopGame()` рендерить превью-номер новой страны в `plate-container` | `js/app.js` | Я | high | done |
| 86 | **[ДИЗАЙН]** Glassmorphism — дизайн-токены и новый фон: добавить в `_variables.scss` переменные `$glass-bg-light/dark`, `$glass-border-light/dark`, `$glass-blur: 20px`, `$glass-radius: 20px`, `$glass-shadow`; обновить `_base.scss` — body background заменить на mesh-gradient (радиальные градиенты в углах, не плоский Bootstrap bg) | `scss/_variables.scss`, `scss/_base.scss` | Я | high | done |
| 87 | **[ДИЗАЙН]** Frosted glass карточки: заменить `.panel` solid-фон на glass-эффект — `backdrop-filter: blur(20px)`, `background: var(--glass-bg)`, `border: 1px solid var(--glass-border)`, `border-radius: 20px`, многослойная тень. Работает в light и dark через CSS custom properties | `scss/_cards.scss` | OpenCode | high | done |
| 88 | **[ДИЗАЙН]** Floating glass nav bar: нижний nav переделать в floating pill/bar — отрыв от края 16px, `backdrop-filter: blur(20px)`, `border-radius: 20px`, inset-border, тень; `padding-bottom: env(safe-area-inset-bottom)` для iPhone | `scss/_nav.scss` | OpenCode | high | done |
| 89 | **[ДИЗАЙН]** Game screen — visionOS focus: `.focus-card` как glass-card (использует компонент из #87); hero-секция: шрифт обновить под Apple HIG (eyebrow 11px uppercase, title 2.5rem 700, lead 1rem 400); `#start-btn` с accent-градиентом и glow-тенью | `scss/_game.scss`, `scss/_hero.scss` | Codex | high | done |
| 90 | **[ДИЗАЙН]** Статистика и алфавит в glass-стиле: `.chart-card` → glass-card; числа сводной статистики с цветными акцентами (зелёный/красный/жёлтый chip-бейджи); карточки алфавита обновить — radius 12px, glass hover | `scss/_stats.scss`, `scss/_alphabet.scss` | Codex | medium | done |
| 91 | **[ДИЗАЙН]** Типографика и переходы: font-family `-apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif` в `_variables.scss`; section transitions в `nav.js` — добавить `.section--entering` класс с `opacity 0 + scale(0.98)` → `opacity 1 + scale(1)` (200ms ease-out) | `scss/_variables.scss`, `scss/_base.scss`, `js/nav.js` | Я | medium | done |
| 92 | **[РЕВЬЮ]** `_stats.scss`: `.chart-card` использует `@include m.card-base(20px)` вместо `glass-card` — заменить на `@include m.glass-card(20px)` и убрать дублирующие переопределения `background`, `border-color`, `box-shadow` (они уже в миксине) | `scss/_stats.scss` | Codex | low | done |
| 93 | **[РЕВЬЮ]** `.stats-chip` определён в `_stats.scss` но не используется в `stats.js` — подключить в `renderStats()`: добавить summary-блок с карточками «Лучшая серия», «Среднее время правильного ответа», «Любимое время суток» с классами `stats-chip stats-chip--success/danger/warning` | `scss/_stats.scss`, `js/stats.js` | Codex | medium | done |
| 94 | **[GAME HUB]** Раздел «Играть» → хаб выбора игры: две карточки (Номерные знаки / Банковские карты), клик запускает нужную игру; кнопка «Назад» возвращает в хаб. DOM: `#game-hub`, `#plate-game`, `#card-game`. | `index.html`, `js/game-hub.js`, `scss/_game.scss` | Claude | high | done |
| 95 | **[CARD GAME]** Новая игра «Банковские карты»: показ 16-значного номера N секунд → скрытие → 4 поля ввода по 4 цифры с авто-переходом → проверка → результат. Space/Enter стартует следующий раунд. | `js/games/card.js` | Claude | high | done |
| 96 | **[SETTINGS]** Настройки разбиты на вкладки: 🚗 Номерные знаки / 💳 Банковские карты / ⚙️ Общие. Новые поля карточной игры: время показа, поведение при верном/неверном. | `index.html`, `js/settings.js`, `js/data.js` | Claude | high | done |
| 97 | **[STATS]** Фильтр в статистике: select «Все / Номерные знаки / Банковские карты». История и графики фильтруются по `gameType`. Старые записи без `gameType` → default `'plate'`. | `js/stats.js`, `index.html` | Claude | high | done |
| 98 | **[i18n]** Новые ключи: hub.*, card.*, settings.tab*, stats.filter* на RU и EN. | `js/i18n.js` | Claude | medium | done |
| 99 | **[SCSS]** Стили: `.game-hub__grid`, `.game-card-btn`, `.bank-card`, `.bank-card__number`, `.card-inputs`, `.card-group-input`. | `scss/_game.scss` | Claude | medium | done |

---

## Технологии
- HTML + CSS + JavaScript (без фреймворков в логике)
- Bootstrap 5.3 — UI-компоненты и тёмная тема
- Chart.js 4.x — графики статистики
- localStorage для хранения статистики и настроек
- Git для версионирования
