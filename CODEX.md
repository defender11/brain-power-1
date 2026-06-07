# CODEX.md — Инструкции для Codex (gpt-5.5 high fast)

Сначала прочитай:
- `AGENTS.md` — описание проекта, рабочий регламент
- `PLAN.md` — полный план, контракты между модулями, порядок выполнения
- `js/data.js` — COUNTRIES, DEFAULT_SETTINGS, createStatsEntry
- `js/storage.js` — loadSettings/saveSettings, loadStats/addStatEntry/clearStats

Следуй рабочему регламенту из AGENTS.md: объясни план → покажи файлы → жди подтверждения → применяй.

**После завершения каждого файла — обнови его статус в таблице ниже и в `PLAN.md` (столбец «Статус»: `pending` → `done`).**

---

## Твои файлы

| Файл | Задача | Статус |
|------|--------|--------|
| `index.html` | #2 | done |
| `css/style.css` | #4 | done |
| `js/settings.js` | #13 | done |
| `js/stats.js` | #14 | done |
| `js/alphabet.js` | #15 | done |
| `css/theme.css` | #16 | done |
| `index.html` + `css/style.css` | #23 Bootstrap + CDN | done |
| `js/settings.js` + `js/stats.js` + `js/alphabet.js` + `css/theme.css` | #24 Bootstrap | done |
| `js/stats.js` + `js/alphabet.js` | #27 Swiper | done |
| `js/settings.js` | #29 B2 navigateTo('game') | done |
| `js/nav.js`, `index.html` | #30 B3 Bootstrap nav классы | done |
| `js/stats.js`, `js/alphabet.js` | #32 B5 Swiper lazy init | done |
| `css/style.css`, `index.html` | #33 UI редизайн | done |
| `css/theme.css` | #40 dark mode переменные для plate | done |
| `js/stats.js` | #44 Bootstrap Icons вместо Unicode | done |
| `js/nav.js`, `index.html` | #45 убрать лишние BS-классы из nav | done |
| `js/alphabet.js` | #46 section → div | done |
| `index.html` | #47 кнопка паузы (HTML + атрибуты) | done |
| `js/settings.js` | #48 аудит настроек | done |
| `js/stats.js`, `index.html` | #49 Swiper → Bootstrap Tabs | done |
| `js/alphabet.js` | #50 col-обёртка в createAlphabetItem | done |
| `js/alphabet.js`, `index.html` | #55 убрать Swiper, показать оба алфавита стопкой | done |
| `scss/_base.scss`, `scss/_nav.scss`, `scss/_hero.scss` | #72 конвертация base/nav/hero в SCSS — зависит от #71 | done |
| `index.html`, `scss/_base.scss` | #75 часы — вынести `.game-header` из `#game` наверх `.app-main`, всегда видны | done |
| `css/theme.css`, `css/style.css` | #56 аудит dark mode и контраста | done |
| `index.html` | #59 стартовое скрытие игровых элементов | done |
| `index.html`, `css/style.css` | #60 одна подсказка вместо трёх info-card | done |
| `js/stats.js` | #61 новые записи сверху истории | done |
| `js/alphabet.js`, `css/style.css` | #64 полный русский алфавит + выделение букв номера | done |
| `js/settings.js`, `js/stats.js`, `js/alphabet.js`, `index.html` | #54 конвертация в ES-модули | done |
| `js/settings.js`, `js/app.js` | #76 переключение языков не работает | done |
| `js/settings.js` | #78 страна не выбрана после сборки | done |
| `js/settings.js` | #79 сохранение настроек запускает счётчик | done |
| `js/stats.js` | #80 пагинация истории | done |
| `scss/_game.scss`, `scss/_hero.scss` | #89 Game screen — visionOS focus | done |
| `scss/_stats.scss`, `scss/_alphabet.scss` | #90 Статистика и алфавит в glass-стиле | done |
| `scss/_stats.scss` | #92 chart-card → glass-card миксин | pending |
| `scss/_stats.scss`, `js/stats.js` | #93 подключить stats-chip в renderStats | pending |

---

## index.html

Структура страницы:

- `<nav>` с 4 вкладками: «Играть», «Настройки», «Статистика», «Алфавит»
  Каждая вкладка — `<button>` с атрибутом `data-section="game|settings|stats|alphabet"`
  Активная вкладка получает класс `.nav__tab--active`

- `<main>` с 4 секциями: `<section id="game">`, `<section id="settings">`,
  `<section id="stats">`, `<section id="alphabet">`
  Все секции кроме `#game` имеют атрибут `hidden`

### Содержимое секций

**`#game`:**
```html
<div id="plate-container"></div>
<div id="timer-bar"></div>
<div id="timer-display"></div>
<input id="answer-input" type="text" inputmode="numeric" autocomplete="off" placeholder="Ответ">
<button id="submit-btn">Проверить</button>
<div id="result-message"></div>
```

**`#settings`:**
Форма `id="settings-form"`. Поля (каждое с `id` и `data-key` равным ключу настройки):

| id | data-key | Тип | Варианты |
|----|----------|-----|---------|
| `input-timer` | `timer` | `number` | min=5 max=60 step=5 |
| `input-show-letter-values` | `showLetterValues` | `checkbox` | — |
| `input-country` | `country` | `select` | `ru` = «Россия» |
| `input-on-correct` | `onCorrect` | `select` | `next`=«Сразу следующий», `show-result`=«Показать результат», `wait`=«Ждать кнопку» |
| `input-on-wrong` | `onWrong` | `select` | `show-answer`=«Показать ответ», `next`=«Следующий», `retry`=«Ещё попытка» |
| `input-region-mode` | `regionMode` | `select` | `real`=«Реальные коды РФ», `random`=«Случайные цифры» |
| `input-plate-style` | `plateStyle` | `select` | `stylized`=«Стилизованный», `gost`=«По ГОСТу» |
| `input-theme` | `theme` | `select` | `light`=«Светлая», `dark`=«Тёмная» |

Кнопка `<button type="submit">Сохранить</button>`

**`#stats`:**
```html
<div id="stats-list"></div>
<button id="clear-stats-btn">Очистить статистику</button>
```

**`#alphabet`:**
```html
<div id="alphabet-container"></div>
```

### Подключение стилей и скриптов

CSS — в `<head>`:
```html
<link rel="stylesheet" href="css/style.css">
<link rel="stylesheet" href="css/plate.css">
<link rel="stylesheet" href="css/theme.css">
```

Скрипты — в конце `<body>` строго в этом порядке:
```html
<script src="js/data.js"></script>
<script src="js/storage.js"></script>
<script src="js/plate.js"></script>
<script src="js/game.js"></script>
<script src="js/nav.js"></script>
<script src="js/settings.js"></script>
<script src="js/stats.js"></script>
<script src="js/alphabet.js"></script>
<script src="js/app.js"></script>
```

---

## css/style.css

Mobile-first. Без стилей для `.plate` — это зона `css/plate.css` другого агента.

**CSS-переменные на `:root` (светлая тема):**
```css
--color-bg
--color-surface
--color-text
--color-text-muted
--color-accent
--color-correct
--color-wrong
--radius: 8px
--gap: 16px
```

Не хардкодь цвета нигде кроме переменных — тёмная тема в `css/theme.css` будет их переопределять.

**Что стилизовать:**
- `body` — flex-колонка на всю высоту экрана, `background: var(--color-bg)`, `color: var(--color-text)`
- `nav` — горизонтальная панель вкладок сверху
- `.nav__tab` — кнопка вкладки
- `.nav__tab--active` — активная вкладка (accent цвет)
- `main` — растягивается, секции занимают всю область
- `button` — базовые стили (padding, radius, cursor)
- `#answer-input` — крупный input по центру
- `#submit-btn` — выделенная кнопка
- `#result-message` — текст результата, классы:
  - `.result--correct` — цвет `var(--color-correct)`
  - `.result--wrong` — цвет `var(--color-wrong)`
  - `.result--timeout` — цвет `var(--color-text-muted)`
- `#timer-bar` — полоса убывает через CSS custom property `--progress` (от 1 до 0):
  `width: calc(var(--progress, 1) * 100%)`
- `#timer-display` — текст с оставшимися секундами, крупный

---

## js/settings.js

Функция `initSettings()` — вызывается из `app.js`.

- При инициализации читает настройки через `loadSettings()` и заполняет форму
- При сабмите формы собирает значения полей, вызывает `saveSettings(settings)`
- Применяет тему сразу при сохранении: `document.documentElement.dataset.theme = settings.theme`

---

## js/stats.js

Функция `initStats()` — вызывается из `app.js`.

- Функция `renderStats()` — читает `loadStats()`, рендерит список в `#stats-list`
  Каждая запись: дата (локальный формат), номер, ответ пользователя, правильный ответ, результат (✓ / ✗ / ⏱)
- При клике на `#clear-stats-btn` вызывает `clearStats()`, затем `renderStats()`
- `renderStats()` также вызывается при переходе на вкладку «Статистика» (nav вызовет через событие или напрямую)

---

## js/alphabet.js

Функция `initAlphabet()` — вызывается из `app.js`.

- Читает текущую страну из `loadSettings().country`
- Берёт `COUNTRIES[country].letters` и `COUNTRIES[country].letterValues`
- Рендерит в `#alphabet-container` два блока:
  - Прямой порядок: А=1, В=3, Е=6 …
  - Обратный порядок: Х=23, У=21, Т=20 …
- Каждый элемент: буква крупно + число под ней

---

## css/theme.css

Тёмная тема через атрибут на `<html>`:
```css
[data-theme="dark"] {
  --color-bg: ...;
  --color-surface: ...;
  /* переопределить все переменные из style.css */
}
```

---

## Задача #27 — Swiper.js

**Выполняй после того, как OpenCode сдал задачу #25 (Chart.js графики готовы).**

### CDN (добавить к задаче #23 в index.html)

В `<head>`:
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.css">
```
Перед закрывающим `</body>`:
```html
<script src="https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.js"></script>
```

### Секция «Статистика» — слайдер «История ↔ Графики»

В HTML (задача #23) добавить внутрь `#stats` структуру Swiper вместо плоского layout:
```html
<div class="swiper stats-swiper">
  <div class="swiper-wrapper">
    <div class="swiper-slide">
      <!-- История -->
      <div id="stats-list"></div>
      <button id="clear-stats-btn" class="btn btn-outline-danger btn-sm mt-2">Очистить</button>
    </div>
    <div class="swiper-slide">
      <!-- Графики -->
      <div class="row g-4">
        <div class="col-12"><canvas id="chart-daily"></canvas></div>
        <div class="col-12"><canvas id="chart-monthly"></canvas></div>
      </div>
    </div>
  </div>
  <div class="swiper-pagination"></div>
</div>
```

В `js/stats.js` инициализировать Swiper в `initStats()`:
```js
new Swiper('.stats-swiper', {
  pagination: { el: '.stats-swiper .swiper-pagination', clickable: true },
  on: {
    slideChange: function (swiper) {
      if (swiper.activeIndex === 1) renderCharts();
    }
  }
});
```
Графики рендерятся лениво — только при переходе на слайд с графиками.

### Секция «Алфавит» — слайдер «Прямой ↔ Обратный»

В HTML (задача #23) добавить внутрь `#alphabet` структуру:
```html
<div class="swiper alphabet-swiper">
  <div class="swiper-wrapper">
    <div class="swiper-slide" id="alphabet-forward"></div>
    <div class="swiper-slide" id="alphabet-reverse"></div>
  </div>
  <div class="swiper-pagination"></div>
</div>
```

В `js/alphabet.js` изменить `renderAlphabet()`:
- Рендерить прямой порядок в `#alphabet-forward`
- Рендерить обратный порядок в `#alphabet-reverse`
- Инициализировать Swiper один раз (сохранять инстанс, не пересоздавать):
```js
var _alphabetSwiper = null;

function renderAlphabet() {
  // ... рендер в #alphabet-forward и #alphabet-reverse ...
  if (!_alphabetSwiper) {
    _alphabetSwiper = new Swiper('.alphabet-swiper', {
      pagination: { el: '.alphabet-swiper .swiper-pagination', clickable: true },
    });
  } else {
    _alphabetSwiper.update();
  }
}
```

---

## Задача #23 — Bootstrap 5.3 + рефакторинг index.html и css/style.css

### index.html

Подключи в `<head>` (перед остальными стилями):
```html
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.css">
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.3/dist/chart.umd.min.js"></script>
```
В конце `<body>` перед другими скриптами:
```html
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.js"></script>
```

Тёмная тема Bootstrap: атрибут `data-bs-theme="light"` на `<html>` (вместо `data-theme`).

**Nav** — переделай в Bootstrap nav-pills:
```html
<nav class="d-flex gap-2 p-2 bg-body-secondary">
  <button class="btn btn-sm nav__tab active" data-section="game">Играть</button>
  ...
</nav>
```
Активный таб: классы Bootstrap `active` + `btn-primary`, неактивный: `btn-outline-secondary`.

**Секция #game** — Bootstrap `container`, `d-flex flex-column align-items-center gap-3`.

**Секция #stats** — добавь два canvas после `#stats-list`:
```html
<div class="row g-4 mt-2">
  <div class="col-12 col-md-6">
    <div class="card"><div class="card-body">
      <h6 class="card-title">По дням (7 дней)</h6>
      <canvas id="chart-daily"></canvas>
    </div></div>
  </div>
  <div class="col-12 col-md-6">
    <div class="card"><div class="card-body">
      <h6 class="card-title">По месяцам (6 месяцев)</h6>
      <canvas id="chart-monthly"></canvas>
    </div></div>
  </div>
</div>
```

### css/style.css

Оставь только то, чего нет в Bootstrap:
- CSS-переменные `:root` (оставь, используются в plate.css)
- `#timer-bar` с `--progress`
- `#result-message` классы `.result--correct/wrong/timeout`
- `.plate__*` — не трогай, это зона plate.css
- Удали или закомментируй всё что Bootstrap уже покрывает: layout body, nav, button, input, .section, .field, .alphabet-*, .stats-entry*

---

## Задача #24 — Bootstrap-рефакторинг секций и JS

### js/settings.js

Замени `document.documentElement.dataset.theme` на `document.documentElement.dataset.bsTheme` везде — Bootstrap 5.3 использует `data-bs-theme`.

### js/stats.js

Рефакторинг `createStatsEntryElement`:
```html
<div class="card mb-2">
  <div class="card-body py-2">
    <div class="d-flex justify-content-between align-items-center">
      <span class="fw-bold">{icon} {plate}</span>
      <small class="text-muted">{date}</small>
    </div>
    <div class="small text-muted">Ответ: {userAnswer} · Верно: {correctAnswer} · {timeSpent}с</div>
  </div>
</div>
```
Иконки: ✓ зелёным (`text-success`), ✗ красным (`text-danger`), ⏱ жёлтым (`text-warning`).

### js/alphabet.js

Рефакторинг `createAlphabetItem`:
```html
<div class="card text-center p-2">
  <div class="fs-3 fw-bold">{letter}</div>
  <div class="text-muted small">{value}</div>
</div>
```
Сетка: `<div class="row row-cols-4 row-cols-sm-6 g-2">`.

### css/theme.css

Удали содержимое или замени одной строкой-комментарием — Bootstrap 5.3 сам управляет тёмной темой через `data-bs-theme`. Наши CSS-переменные для plate.css всё ещё нужны:
```css
/* Dark mode handled by Bootstrap data-bs-theme. */
/* Plate variables override for dark theme: */
[data-bs-theme="dark"] .plate {
  border-color: #555;
}
```

---

## Задачи #29, #30, #32, #33 — Баг-фикс итерации 3 + UI редизайн

### #29 — `js/settings.js`: навигация после сохранения настроек

После `saveSettings` добавь вызов `navigateTo('game')` **перед** `startRound`. Без этого пользователь остаётся на вкладке «Настройки» и не видит новый раунд.

```js
// в submit-обработчике, после saveSettings и bsTheme:
if (typeof renderAlphabet === 'function') renderAlphabet();
if (typeof navigateTo === 'function') navigateTo('game');   // ← добавить
if (typeof startRound === 'function') startRound(settings);
```

### #30 — `index.html`: убрать Bootstrap-классы вариантов с nav-кнопок

Проблема: `btn-primary`/`active`/`btn-outline-secondary` прописаны жёстко в HTML. При навигации `nav.js` переключает только `nav__tab--active`, но не эти Bootstrap-классы. Hover/focus-состояния Bootstrap применяются некорректно к неактивным кнопкам.

**В `index.html`** — убери `btn-primary`, `active`, `btn-outline-secondary` со всех nav-кнопок. Оставь только `btn btn-sm nav__tab`:

```html
<!-- было -->
<button class="btn btn-sm btn-primary nav__tab nav__tab--active active" ...>Играть</button>
<button class="btn btn-sm btn-outline-secondary nav__tab" ...>Настройки</button>

<!-- стало -->
<button class="btn btn-sm nav__tab nav__tab--active" data-section="game">Играть</button>
<button class="btn btn-sm nav__tab" data-section="settings">Настройки</button>
<button class="btn btn-sm nav__tab" data-section="stats">Статистика</button>
<button class="btn btn-sm nav__tab" data-section="alphabet">Алфавит</button>
```

### #32 — `js/stats.js` + `js/alphabet.js`: Swiper — ленивая инициализация

Проблема: Swiper создаётся при DOMContentLoaded, когда `#stats` и `#alphabet` скрыты (`display: none`). Swiper вычисляет нулевые размеры слайдов.

**`js/stats.js`**: убери вызов `initStatsSwiper()` из `initStats()`. Инициализируй его в `sectionchange`-слушателе:

```js
function initStats() {
  const clearButton = document.getElementById('clear-stats-btn');
  if (clearButton) {
    clearButton.addEventListener('click', () => { clearStats(); renderStats(); });
  }

  document.addEventListener('sectionchange', function onFirstStats(e) {
    if (e.detail.section !== 'stats') return;
    renderStats();
    initStatsSwiper();
    document.removeEventListener('sectionchange', onFirstStats);
  });

  // повторный рендер при каждом возврате — через app.js sectionchange слушатель
}
```

**`js/alphabet.js`**: убери вызов `updateAlphabetSwiper()` из `renderAlphabet()`. Swiper инициализируй только в `sectionchange`:

```js
function initAlphabet() {
  renderAlphabet();  // рендерим контент без Swiper

  document.addEventListener('sectionchange', (event) => {
    if (event.detail.section !== 'alphabet') return;
    if (!_alphabetSwiper && typeof Swiper !== 'undefined') {
      _alphabetSwiper = new Swiper('.alphabet-swiper', {
        autoHeight: true,
        pagination: { el: '.alphabet-swiper .swiper-pagination', clickable: true },
      });
    } else if (_alphabetSwiper) {
      _alphabetSwiper.update();
    }
  });
}

function renderAlphabet() {
  // ... рендер контента в #alphabet-forward и #alphabet-reverse ...
  // НЕ вызывать updateAlphabetSwiper() здесь — только если Swiper уже создан:
  if (_alphabetSwiper) _alphabetSwiper.update();
}
```

---

### #33 — UI редизайн «Focus»: современный дизайн, иконки, bottom nav

Редактируй `css/style.css`, `css/theme.css`, `index.html`, `js/stats.js`, `js/alphabet.js`.  
`css/plate.css` и `js/game.js` — зона OpenCode, не трогай.

---

#### ШАБЛОН ИКОНОК: Bootstrap Icons

Добавь CDN в `<head>` (после Bootstrap CSS):
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css">
```

Использование: `<i class="bi bi-{name}"></i>`

---

#### 1. CSS ПЕРЕМЕННЫЕ — заменить `:root` целиком

```css
/* ── Цвета ──────────────────────────────────────────────────── */
:root {
  --bp-bg:           #F4F5FA;
  --bp-surface:      #FFFFFF;
  --bp-border:       #E8E9F0;
  --bp-accent:       #5C4EE8;
  --bp-accent-light: rgba(92, 78, 232, 0.12);
  --bp-correct:      #0FBA81;
  --bp-wrong:        #F04E55;
  --bp-timeout:      #F5A623;
  --bp-text:         #16152A;
  --bp-text-muted:   #7B7A95;

  /* legacy aliases — plate.css использует их */
  --color-bg:         var(--bp-bg);
  --color-surface:    var(--bp-surface);
  --color-text:       var(--bp-text);
  --color-text-muted: var(--bp-text-muted);
  --color-accent:     var(--bp-accent);
  --color-correct:    var(--bp-correct);
  --color-wrong:      var(--bp-wrong);
  --radius:           18px;
  --gap:              20px;

  /* Тени */
  --bp-shadow-sm: 0 1px 4px rgba(0,0,0,0.06);
  --bp-shadow:    0 4px 20px rgba(0,0,0,0.08);
  --bp-shadow-lg: 0 12px 40px rgba(0,0,0,0.12);
}
```

---

#### 2. ТЁМНАЯ ТЕМА — заменить `css/theme.css` целиком

```css
[data-bs-theme="dark"] {
  --bp-bg:           #0E0D18;
  --bp-surface:      #1A1828;
  --bp-border:       #2A2840;
  --bp-accent:       #7B6FF0;
  --bp-accent-light: rgba(123, 111, 240, 0.18);
  --bp-text:         #EEEDF9;
  --bp-text-muted:   #9896B8;

  --color-bg:         var(--bp-bg);
  --color-surface:    var(--bp-surface);
  --color-text:       var(--bp-text);
  --color-text-muted: var(--bp-text-muted);
  --color-accent:     var(--bp-accent);
}

[data-bs-theme="dark"] .plate {
  border-color: #3D3B5A;
  box-shadow: 0 12px 40px rgba(0,0,0,0.4);
}
```

---

#### 3. BASE STYLES — полный `css/style.css`

```css
/* Bootstrap d-flex !important fix */
[hidden] { display: none !important; }

/* ── Variables ──────────────────────────────────────────────── */
/* (см. секцию выше — вставить сюда) */

/* ── Base ────────────────────────────────────────────────────── */
body {
  background: var(--bp-bg);
  color: var(--bp-text);
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Inter', sans-serif;
  padding-bottom: 76px;          /* место для bottom nav */
}

main section {
  max-width: 520px;
  margin: 0 auto;
  padding: 24px 16px 32px;
}

/* ── Bottom Navigation ───────────────────────────────────────── */
.bp-nav {
  position: fixed;
  bottom: 0; left: 0; right: 0;
  display: flex;
  background: var(--bp-surface);
  border-top: 1px solid var(--bp-border);
  padding: 6px 0 max(6px, env(safe-area-inset-bottom));
  z-index: 1000;
  box-shadow: 0 -4px 20px rgba(0,0,0,0.06);
}

.bp-nav__tab {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  padding: 6px 4px;
  border: none;
  background: none;
  color: var(--bp-text-muted);
  font-size: 0.65rem;
  font-weight: 500;
  cursor: pointer;
  transition: color 0.15s;
  -webkit-tap-highlight-color: transparent;
}

.bp-nav__tab i {
  font-size: 1.45rem;
  line-height: 1;
  transition: transform 0.15s;
}

.bp-nav__tab.nav__tab--active {
  color: var(--bp-accent);
}

.bp-nav__tab.nav__tab--active i {
  transform: scale(1.08);
}

/* ── Animations ──────────────────────────────────────────────── */
@keyframes fadeUp {
  from { opacity: 0; transform: translateY(10px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes plateIn {
  from { opacity: 0; transform: scale(0.93); }
  to   { opacity: 1; transform: scale(1); }
}
@keyframes flashCorrect {
  0%, 100% { background: transparent; }
  40%       { background: rgba(15, 186, 129, 0.1); border-radius: 18px; }
}
@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25%       { transform: translateX(-7px); }
  75%       { transform: translateX(7px); }
}

section:not([hidden]) { animation: fadeUp 0.22s ease; }
#plate-container .plate { animation: plateIn 0.28s cubic-bezier(0.34, 1.56, 0.64, 1); }
#plate-container.flash-correct { animation: flashCorrect 0.5s ease; }
#answer-input.shake { animation: shake 0.3s ease; }

/* ── Game Section ────────────────────────────────────────────── */
#game {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  min-height: calc(100dvh - 76px);
}

.game-title {
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--bp-text-muted);
  margin: 0;
}

/* ── Timer ───────────────────────────────────────────────────── */
.timer-wrap {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
}

.timer-bar-track {
  flex: 1;
  height: 12px;
  background: var(--bp-border);
  border-radius: 100px;
  overflow: hidden;
}

#timer-bar {
  height: 100%;
  width: calc(var(--progress, 1) * 100%);
  background: var(--bp-accent);
  border-radius: 100px;
  transition: width 180ms linear, background 0.4s ease;
}

#timer-bar.timer--warn    { background: var(--bp-timeout); }
#timer-bar.timer--danger  { background: var(--bp-wrong); }

#timer-display {
  font-size: 1.5rem;
  font-weight: 800;
  min-width: 3ch;
  text-align: right;
  color: var(--bp-text);
  font-variant-numeric: tabular-nums;
}

/* ── Answer Input ────────────────────────────────────────────── */
#answer-input {
  width: 100%;
  font-size: 2.5rem;
  font-weight: 700;
  text-align: center;
  border: 2px solid var(--bp-border);
  border-radius: var(--radius);
  padding: 16px;
  background: var(--bp-surface);
  color: var(--bp-text);
  outline: none;
  transition: border-color 0.15s, box-shadow 0.15s;
}

#answer-input:focus {
  border-color: var(--bp-accent);
  box-shadow: 0 0 0 4px var(--bp-accent-light);
}

#submit-btn {
  width: 100%;
  padding: 16px;
  font-size: 1.1rem;
  font-weight: 700;
  border: none;
  border-radius: var(--radius);
  background: var(--bp-accent);
  color: #fff;
  cursor: pointer;
  transition: background 0.15s, transform 0.1s, box-shadow 0.15s;
  box-shadow: 0 4px 16px var(--bp-accent-light);
}

#submit-btn:hover  { background: #4a3dd4; }
#submit-btn:active { transform: scale(0.98); }

/* ── Result Message ──────────────────────────────────────────── */
#result-message {
  font-size: 1.4rem;
  font-weight: 700;
  text-align: center;
  min-height: 2.2em;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

#result-message.result--correct { color: var(--bp-correct); }
#result-message.result--wrong   { color: var(--bp-wrong); }
#result-message.result--timeout { color: var(--bp-timeout); }

/* ── Cards (Stats, Settings) ─────────────────────────────────── */
.bp-card {
  background: var(--bp-surface);
  border: 1px solid var(--bp-border);
  border-radius: var(--radius);
  box-shadow: var(--bp-shadow-sm);
  padding: 20px;
  margin-bottom: 12px;
}

.bp-card__label {
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--bp-text-muted);
  margin-bottom: 12px;
}

/* ── Stats Entry Cards ───────────────────────────────────────── */
.stat-card {
  background: var(--bp-surface);
  border: 1px solid var(--bp-border);
  border-radius: 14px;
  padding: 12px 16px;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 12px;
  box-shadow: var(--bp-shadow-sm);
}

.stat-card__stripe {
  width: 4px;
  height: 40px;
  border-radius: 4px;
  flex-shrink: 0;
}
.stat-card__stripe--correct { background: var(--bp-correct); }
.stat-card__stripe--wrong   { background: var(--bp-wrong); }
.stat-card__stripe--timeout { background: var(--bp-timeout); }

.stat-card__plate {
  font-size: 1rem;
  font-weight: 700;
  font-family: 'Courier New', monospace;
  color: var(--bp-text);
}

.stat-card__meta {
  font-size: 0.75rem;
  color: var(--bp-text-muted);
}

.stat-card__icon {
  margin-left: auto;
  font-size: 1.2rem;
}
.stat-card__icon--correct { color: var(--bp-correct); }
.stat-card__icon--wrong   { color: var(--bp-wrong); }
.stat-card__icon--timeout { color: var(--bp-timeout); }

/* ── Alphabet Cards ──────────────────────────────────────────── */
.alpha-card {
  background: var(--bp-surface);
  border: 1px solid var(--bp-border);
  border-radius: 14px;
  padding: 16px 8px;
  text-align: center;
  box-shadow: var(--bp-shadow-sm);
  transition: transform 0.1s;
}
.alpha-card:hover { transform: translateY(-2px); box-shadow: var(--bp-shadow); }

.alpha-card__letter {
  font-size: 2rem;
  font-weight: 800;
  color: var(--bp-text);
  line-height: 1;
}

.alpha-card__value {
  font-size: 1rem;
  font-weight: 700;
  color: var(--bp-accent);
  margin-top: 4px;
}

/* ── Swiper Pagination Dots ──────────────────────────────────── */
.swiper-pagination-bullet {
  background: var(--bp-text-muted) !important;
}
.swiper-pagination-bullet-active {
  background: var(--bp-accent) !important;
}

/* ── Bootstrap override: form inputs в нашем стиле ──────────── */
.form-control, .form-select {
  border-color: var(--bp-border);
  border-radius: 12px;
  color: var(--bp-text);
  background: var(--bp-surface);
}
.form-control:focus, .form-select:focus {
  border-color: var(--bp-accent);
  box-shadow: 0 0 0 3px var(--bp-accent-light);
}

/* ── Section headings ────────────────────────────────────────── */
.section-title {
  font-size: 1.5rem;
  font-weight: 800;
  color: var(--bp-text);
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.section-title i {
  color: var(--bp-accent);
}
```

---

#### 4. index.html — полная переработка структуры

##### `<head>`: добавить Bootstrap Icons CDN после Bootstrap CSS
```html
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.css">
<link rel="stylesheet" href="css/style.css">
<link rel="stylesheet" href="css/plate.css">
<link rel="stylesheet" href="css/theme.css">
```

##### Nav — перенести в конец `<body>` (перед скриптами), заменить целиком:
```html
<nav class="bp-nav" aria-label="Основная навигация">
  <button class="bp-nav__tab nav__tab--active" type="button" data-section="game">
    <i class="bi bi-lightning-fill"></i>
    <span>Играть</span>
  </button>
  <button class="bp-nav__tab" type="button" data-section="settings">
    <i class="bi bi-gear-fill"></i>
    <span>Настройки</span>
  </button>
  <button class="bp-nav__tab" type="button" data-section="stats">
    <i class="bi bi-bar-chart-fill"></i>
    <span>Статистика</span>
  </button>
  <button class="bp-nav__tab" type="button" data-section="alphabet">
    <i class="bi bi-card-text"></i>
    <span>Алфавит</span>
  </button>
</nav>
```

##### Секция `#game`:
```html
<section id="game" aria-labelledby="game-title">
  <p class="game-title" id="game-title">Brain Power</p>

  <div id="plate-container"></div>

  <div class="timer-wrap w-100">
    <div class="timer-bar-track flex-grow-1">
      <div id="timer-bar"></div>
    </div>
    <div id="timer-display">15</div>
  </div>

  <input id="answer-input" type="text" inputmode="numeric"
         autocomplete="off" placeholder="?" aria-label="Введите ответ">

  <button id="submit-btn" type="button">
    <i class="bi bi-check-lg me-2"></i>Проверить
  </button>

  <div id="result-message" role="status" aria-live="polite"></div>
</section>
```

##### Секция `#settings`:
```html
<section id="settings" aria-labelledby="settings-title" hidden>
  <h1 class="section-title" id="settings-title">
    <i class="bi bi-gear-fill"></i> Настройки
  </h1>

  <form id="settings-form">
    <div class="bp-card">
      <div class="bp-card__label"><i class="bi bi-controller me-1"></i>Игра</div>
      <div class="mb-3">
        <label class="form-label small" for="input-timer">
          <i class="bi bi-clock me-1"></i>Таймер (сек)
        </label>
        <input id="input-timer" class="form-control" data-key="timer"
               type="number" min="5" max="60" step="5">
      </div>
      <div class="mb-3">
        <label class="form-label small" for="input-on-correct">Если верно</label>
        <select id="input-on-correct" class="form-select" data-key="onCorrect">
          <option value="next">Сразу следующий</option>
          <option value="show-result">Показать результат</option>
          <option value="wait">Ждать кнопку</option>
        </select>
      </div>
      <div class="mb-0">
        <label class="form-label small" for="input-on-wrong">Если ошибка</label>
        <select id="input-on-wrong" class="form-select" data-key="onWrong">
          <option value="show-answer">Показать ответ</option>
          <option value="next">Следующий</option>
          <option value="retry">Ещё попытка</option>
        </select>
      </div>
    </div>

    <div class="bp-card">
      <div class="bp-card__label"><i class="bi bi-palette me-1"></i>Внешний вид</div>
      <div class="mb-3">
        <label class="form-label small" for="input-country">
          <i class="bi bi-flag me-1"></i>Страна
        </label>
        <select id="input-country" class="form-select" data-key="country">
          <option value="ru">Россия 🇷🇺</option>
        </select>
      </div>
      <div class="mb-3">
        <label class="form-label small" for="input-region-mode">Регион</label>
        <select id="input-region-mode" class="form-select" data-key="regionMode">
          <option value="real">Реальные коды РФ</option>
          <option value="random">Случайные цифры</option>
        </select>
      </div>
      <div class="mb-3">
        <label class="form-label small" for="input-plate-style">Стиль номера</label>
        <select id="input-plate-style" class="form-select" data-key="plateStyle">
          <option value="stylized">Стилизованный</option>
          <option value="gost">По ГОСТу</option>
        </select>
      </div>
      <div class="mb-3">
        <label class="form-label small" for="input-theme">
          <i class="bi bi-moon-stars me-1"></i>Тема
        </label>
        <select id="input-theme" class="form-select" data-key="theme">
          <option value="light">Светлая</option>
          <option value="dark">Тёмная</option>
        </select>
      </div>
      <div class="mb-0">
        <div class="form-check form-switch">
          <input id="input-show-letter-values" class="form-check-input"
                 data-key="showLetterValues" type="checkbox" role="switch">
          <label class="form-check-label" for="input-show-letter-values">
            Показывать значения букв на номере
          </label>
        </div>
      </div>
    </div>

    <button class="btn w-100 py-3 fw-bold" type="submit"
            style="background:var(--bp-accent);color:#fff;border-radius:var(--radius);">
      <i class="bi bi-check2 me-2"></i>Сохранить
    </button>
  </form>
</section>
```

##### Секция `#stats`:
```html
<section id="stats" aria-labelledby="stats-title" hidden>
  <h1 class="section-title" id="stats-title">
    <i class="bi bi-bar-chart-fill"></i> Статистика
  </h1>
  <div class="swiper stats-swiper">
    <div class="swiper-wrapper">
      <div class="swiper-slide">
        <div id="stats-list"></div>
        <button id="clear-stats-btn" class="btn btn-sm w-100 mt-2"
                style="border:1px solid var(--bp-wrong);color:var(--bp-wrong);border-radius:10px;">
          <i class="bi bi-trash3 me-1"></i>Очистить историю
        </button>
      </div>
      <div class="swiper-slide">
        <div class="bp-card mb-3">
          <div class="bp-card__label"><i class="bi bi-calendar3 me-1"></i>По дням (7 дней)</div>
          <canvas id="chart-daily"></canvas>
        </div>
        <div class="bp-card">
          <div class="bp-card__label"><i class="bi bi-calendar-month me-1"></i>По месяцам (6 мес.)</div>
          <canvas id="chart-monthly"></canvas>
        </div>
      </div>
    </div>
    <div class="swiper-pagination mt-3"></div>
  </div>
</section>
```

##### Секция `#alphabet`:
```html
<section id="alphabet" aria-labelledby="alphabet-title" hidden>
  <h1 class="section-title" id="alphabet-title">
    <i class="bi bi-card-text"></i> Алфавит
  </h1>
  <div id="alphabet-container" class="swiper alphabet-swiper">
    <div class="swiper-wrapper">
      <div class="swiper-slide" id="alphabet-forward"></div>
      <div class="swiper-slide" id="alphabet-reverse"></div>
    </div>
    <div class="swiper-pagination mt-3"></div>
  </div>
</section>
```

---

#### 5. js/stats.js — обновить `createStatsEntryElement`

Заменить разметку карточки на новую с `.stat-card` классами и Bootstrap Icons:

```js
function createStatsEntryElement(entry) {
  const card = document.createElement('div');
  card.className = 'stat-card';

  const stripe = document.createElement('div');
  stripe.className = 'stat-card__stripe stat-card__stripe--' + entry.result;

  const info = document.createElement('div');
  info.style.flex = '1';
  info.style.minWidth = '0';

  const plate = document.createElement('div');
  plate.className = 'stat-card__plate';
  plate.textContent = entry.plate;

  const meta = document.createElement('div');
  meta.className = 'stat-card__meta';
  meta.textContent = formatStatsDate(entry.date)
    + ' · ' + (entry.userAnswer ?? '—') + ' → ' + entry.correctAnswer
    + ' · ' + (entry.timeSpent ?? '—') + 'с';

  info.append(plate, meta);

  const icon = document.createElement('i');
  const iconMap = { correct: 'bi-check-circle-fill', wrong: 'bi-x-circle-fill', timeout: 'bi-clock-fill' };
  icon.className = 'bi ' + (iconMap[entry.result] || 'bi-dash') + ' stat-card__icon stat-card__icon--' + entry.result;

  card.append(stripe, info, icon);
  return card;
}
```

---

#### 6. js/alphabet.js — обновить `createAlphabetItem`

```js
function createAlphabetItem(letter, value) {
  const item = document.createElement('div');
  item.className = 'col';

  const card = document.createElement('div');
  card.className = 'alpha-card';

  const letterEl = document.createElement('div');
  letterEl.className = 'alpha-card__letter';
  letterEl.textContent = letter;

  const valueEl = document.createElement('div');
  valueEl.className = 'alpha-card__value';
  valueEl.textContent = value;

  card.append(letterEl, valueEl);
  item.append(card);
  return item;
}
```

Grid в `createAlphabetBlock`: `row row-cols-3 row-cols-sm-4 g-2` (3 колонки на мобиле — крупнее).

---

#### 7. ИКОНКИ В RESULT MESSAGE — добавить в `js/game.js`

**Это изменение в файле OpenCode.** Передай ему: в `showResult()` добавить иконку перед текстом:
```js
// correct:
msgEl.innerHTML = '<i class="bi bi-check-circle-fill me-2"></i>Верно!';
// wrong:
msgEl.innerHTML = '<i class="bi bi-x-circle-fill me-2"></i>' + text;
// timeout:
msgEl.innerHTML = '<i class="bi bi-clock-fill me-2"></i>Время вышло. Правильный ответ: ' + correctAnswer;
```

---

#### 8. АНИМАЦИИ — подключение из JS

В `js/game.js` (OpenCode) при запуске нового раунда добавить класс на plate-container — я укажу это в OPENCODE.md. Тебе (Codex) делать не нужно.

---

#### Итог изменений

| Файл | Что меняется |
|------|-------------|
| `css/style.css` | Полный переписать |
| `css/theme.css` | Полный переписать |
| `index.html` | Переработать структуру: bottom nav, новые секции |
| `js/stats.js` | `createStatsEntryElement` — новые классы + иконки |
| `js/alphabet.js` | `createAlphabetItem` + grid классы |

---

## Задача #40 — `css/theme.css`: dark mode для переменных номера

`plate.css` использует `--color-text-muted` (для значений букв) и `--color-text` (для региона). Эти переменные определены только для светлой темы — в dark mode они не переопределены. Результат: значения букв и регион на номере нечитаемы в тёмной теме.

Добавь в `css/theme.css` в блок `[data-bs-theme="dark"]`:

```css
[data-bs-theme="dark"] {
  --color-text: #e8ede9;
  --color-text-muted: #9aada0;
}
```

Ничего больше не трогать.

---

## Задача #44 — `js/stats.js`: Bootstrap Icons вместо Unicode-символов

В `createStatsEntryElement` иконки результата сейчас — Unicode (`✓`, `✗`, `⏱`). `game.js` уже использует Bootstrap Icons. Нужно согласовать.

Замени функцию `formatResultIcon`:

```js
function formatResultIcon(result) {
  const icons = {
    correct: '<i class="bi bi-check-circle-fill"></i>',
    wrong:   '<i class="bi bi-x-circle-fill"></i>',
    timeout: '<i class="bi bi-clock-fill"></i>',
  };
  return icons[result] || '';
}
```

И в месте применения иконки используй `innerHTML` вместо `textContent`:

```js
// Было:
icon.textContent = formatResultIcon(entry.result);
// Стало:
icon.innerHTML = formatResultIcon(entry.result);
```

---

## Задача #45 — `js/nav.js` + `index.html`: убрать избыточные Bootstrap-классы из навигации

**Проблема:** `navigateTo()` переключает три класса одновременно: `nav__tab--active`, `active`, `btn-primary`/`btn-outline-secondary`. CSS в `style.css` уже обрабатывает весь внешний вид через `nav__tab--active`. Bootstrap-классы создают конфликт при hover/focus.

**В `js/nav.js`** — убрать лишние toggles, оставить только `nav__tab--active`:

```js
document.querySelectorAll('[data-section]').forEach(tab => {
  const isActive = tab.dataset.section === sectionId;
  tab.classList.toggle('nav__tab--active', isActive);
  // удалить строки с active, btn-primary, btn-outline-secondary
});
```

**В `index.html`** — убрать `btn-primary`, `btn-outline-secondary`, `active` с nav-кнопок. Оставить только базовые классы:

```html
<button class="btn nav__tab nav__tab--active" type="button" data-section="game">...</button>
<button class="btn nav__tab" type="button" data-section="settings">...</button>
<button class="btn nav__tab" type="button" data-section="stats">...</button>
<button class="btn nav__tab" type="button" data-section="alphabet">...</button>
```

---

## Задача #46 — `js/alphabet.js`: `<section>` → `<div>`

В `createAlphabetBlock` исправить тип создаваемого элемента:

```js
// Было:
const block = document.createElement('section');
// Стало:
const block = document.createElement('div');
```

---

## Задача #47 — Кнопка паузы в игровом экране

Пауза реализована в `game.js` (`pauseGame`/`resumeGame`), но недоступна без смены вкладки. Добавить кнопку в UI.

**В `index.html`** — добавить кнопку ⏸ рядом с таймером в `.focus-card`:

```html
<div class="d-flex align-items-center gap-3 justify-content-center">
  <div id="timer-display" class="display-6 fw-bold text-center"></div>
  <button id="pause-btn" class="btn btn-outline-secondary btn-sm" type="button" aria-label="Пауза">
    <i class="bi bi-pause-fill"></i>
  </button>
</div>
```

Кнопка должна переключать иконку: `bi-pause-fill` ↔ `bi-play-fill`. Логика переключения — в `game.js` (задача OpenCode), тебе только HTML + атрибуты.

---

## Задача #48 — Аудит настроек: проверить сохранение и применение

Пройди по всем 8 настройкам и убедись что каждая:
1. Читается корректно из localStorage при открытии
2. Заполняет форму правильным значением (`fillSettingsForm`)
3. Сохраняется при submit (`readSettingsForm` + `saveSettings`)
4. Реально влияет на игру (передаётся в `startRound`, используется)

| Настройка | Ключ | Что должно происходить |
|-----------|------|----------------------|
| Таймер | `timer` | `startRound` берёт `settings.timer` для countdown |
| Показывать значения | `showLetterValues` | передаётся в `renderPlate` как 4-й аргумент |
| Страна | `country` | `COUNTRIES[settings.country]` |
| При верном ответе | `onCorrect` | `applyCorrectBehavior` в game.js |
| При ошибке | `onWrong` | `applyWrongBehavior` в game.js |
| Режим региона | `regionMode` | `generatePlate(country, settings.regionMode)` |
| Стиль номера | `plateStyle` | передаётся в `renderPlate` как 3-й аргумент |
| Тема | `theme` | `document.documentElement.dataset.bsTheme = settings.theme` |

Если найдёшь что-то что не работает — исправь в `js/settings.js`. Не трогай `js/game.js`.

---

## Задача #49 — Статистика: заменить Swiper на Bootstrap Tabs

Текущий Swiper в секции «Статистика» создаёт проблемы: разная высота слайдов, неожиданное поведение, сложная инициализация. Заменить на Bootstrap Tabs.

**В `index.html`** — переписать содержимое `<section id="stats">` после заголовка:

```html
<!-- Вкладки -->
<ul class="nav nav-tabs mb-3" id="stats-tabs" role="tablist">
  <li class="nav-item" role="presentation">
    <button class="nav-link active" id="tab-history" data-bs-toggle="tab" data-bs-target="#pane-history" type="button" role="tab">
      <i class="bi bi-clock-history me-1"></i>История
    </button>
  </li>
  <li class="nav-item" role="presentation">
    <button class="nav-link" id="tab-charts" data-bs-toggle="tab" data-bs-target="#pane-charts" type="button" role="tab">
      <i class="bi bi-bar-chart-line-fill me-1"></i>Графики
    </button>
  </li>
</ul>
<!-- Содержимое вкладок -->
<div class="tab-content">
  <div class="tab-pane fade show active" id="pane-history" role="tabpanel">
    <div class="panel panel--soft">
      <div class="d-flex justify-content-between align-items-center gap-3 mb-3">
        <div>
          <h2 class="h5 mb-1">История</h2>
          <p class="text-body-secondary mb-0">Последние ответы и время на раунд.</p>
        </div>
        <button id="clear-stats-btn" class="btn btn-outline-danger btn-sm" type="button">Очистить</button>
      </div>
      <div id="stats-list"></div>
    </div>
  </div>
  <div class="tab-pane fade" id="pane-charts" role="tabpanel">
    <div class="row g-4">
      <div class="col-12">
        <div class="card chart-card">
          <div class="card-body">
            <h6 class="card-title">По дням (7 дней)</h6>
            <canvas id="chart-daily"></canvas>
          </div>
        </div>
      </div>
      <div class="col-12">
        <div class="card chart-card">
          <div class="card-body">
            <h6 class="card-title">По месяцам (6 месяцев)</h6>
            <canvas id="chart-monthly"></canvas>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
```

**В `js/stats.js`** — убрать весь Swiper-код (`_statsSwiper`, `initStatsSwiper`). Графики рендерить при переключении на tab-pane через Bootstrap Tab event:

```js
function initStats() {
  const clearButton = document.getElementById('clear-stats-btn');
  if (clearButton) {
    clearButton.addEventListener('click', () => { clearStats(); renderStats(); });
  }

  // Bootstrap Tab event — рендерить графики при переходе на вкладку «Графики»
  const chartsTab = document.getElementById('tab-charts');
  if (chartsTab) {
    chartsTab.addEventListener('shown.bs.tab', () => {
      renderCharts();
    });
  }

  // Render stats on section activation
  document.addEventListener('sectionchange', (event) => {
    if (event.detail.section === 'stats') renderStats();
  });
}
```

Удали переменные `_statsSwiper` и функцию `initStatsSwiper` полностью.

---

## Задача #50 — `js/alphabet.js`: исправить сетку букв

**Проблема:** `createAlphabetItem` возвращает карточку без обёртки `<div class="col">`. Bootstrap-сетка `row row-cols-3` требует col-дочерние элементы — без них карточки не встают в колонки.

```js
function createAlphabetItem(letter, value) {
  // Добавить col-обёртку
  const col = document.createElement('div');
  col.className = 'col';

  const item = document.createElement('div');
  item.className = 'card text-center alphabet-card h-100 border-0 shadow-sm';

  const letterEl = document.createElement('div');
  letterEl.className = 'display-6 fw-bold alphabet-card__letter';
  letterEl.textContent = letter;

  const valueEl = document.createElement('div');
  valueEl.className = 'text-muted small alphabet-card__value';
  valueEl.textContent = value;

  item.append(letterEl, valueEl);
  col.append(item);   // карточка внутри col
  return col;         // возвращаем col, не item
}
```

---

## Задача #54 — [WEBPACK] Конвертация JS-файлов Codex в ES-модули

**Выполнять только после того, как Я (Claude) завершу задачи #51 и #52 — webpack-конфиг и конвертация моих файлов.**

Конвертировать `settings.js`, `stats.js`, `alphabet.js` в ES-модули:

1. Добавить `import` зависимостей в начало каждого файла
2. Добавить `export` к публичным функциям
3. Убрать `<script src="js/settings.js">` и другие наши скрипты из `index.html` — webpack вставит один бандл

```js
// settings.js — пример
import { loadSettings, saveSettings } from './storage.js';
import { navigateTo } from './nav.js';
import { startRound } from './game.js';
import { renderAlphabet } from './alphabet.js';

export function initSettings() { ... }
```

```js
// stats.js — пример
import { loadStats, clearStats, addStatEntry } from './storage.js';
import { createEmptyState } from './nav.js';

export function initStats() { ... }
export function renderStats() { ... }
export function renderCharts() { ... }
```

```js
// alphabet.js — пример
import { loadSettings } from './storage.js';
import { COUNTRIES } from './data.js';
import { createEmptyState } from './nav.js';

export function initAlphabet() { ... }
export function renderAlphabet() { ... }
```

После конвертации в `index.html` убрать все `<script src="js/*.js">` и `<link href="css/*.css">` для наших файлов. HtmlWebpackPlugin вставит `<script src="bundle.js">` автоматически.

---

## Задача #92 — `_stats.scss`: заменить card-base на glass-card в .chart-card

**Проблема:** `.chart-card` использует `@include m.card-base(20px)`, а затем вручную переопределяет `background`, `border-color`, `box-shadow` — это дублирование стилей из миксина `glass-card`, который уже делает всё нужное.

**Что изменить в `scss/_stats.scss`:**

```scss
// Было:
.chart-card {
  @include m.card-base(20px);
  background:
    linear-gradient(...),
    var(--color-surface);
  border-color: rgba(255, 255, 255, 0.2);
  box-shadow: ...;
}

// Стало:
.chart-card {
  @include m.glass-card(20px);
}
```

Переопределения `background`/`border-color`/`box-shadow` для `.chart-card` убрать — `glass-card` уже применяет `--glass-bg`, `--glass-border`, `--glass-shadow`. Блок `[data-bs-theme="dark"] .chart-card` — тоже убрать (dark-версия уже в токенах).

---

## Задача #93 — `stats.js`: подключить .stats-chip в renderStats

**Проблема:** CSS-компонент `.stats-chip` / `.stats-chip--success/danger/warning` определён в `_stats.scss` итерации 4, но `stats.js` его не использует — классы мёртвые.

**Что добавить в `js/stats.js`:**

В `renderStats()` (или отдельной функцией `renderSummary()`) перед списком истории вывести блок сводки:

```js
function renderSummary(stats) {
  const el = document.getElementById('stats-summary');
  if (!el) return;

  const total   = stats.length;
  const correct = stats.filter(e => e.result === 'correct').length;
  const wrong   = stats.filter(e => e.result === 'wrong').length;
  const timeout = stats.filter(e => e.result === 'timeout').length;

  // Лучшая серия (max consecutive correct)
  let best = 0, cur = 0;
  stats.forEach(e => { e.result === 'correct' ? (cur++, best = Math.max(best, cur)) : (cur = 0); });

  // Среднее время правильных
  const correctEntries = stats.filter(e => e.result === 'correct' && e.timeSpent);
  const avgTime = correctEntries.length
    ? (correctEntries.reduce((s, e) => s + e.timeSpent, 0) / correctEntries.length).toFixed(1)
    : '—';

  el.innerHTML = `
    <div class="d-flex flex-wrap gap-2 mb-3">
      <span class="stats-chip stats-chip--success">
        <i class="bi bi-check-circle-fill"></i> ${correct} верно
      </span>
      <span class="stats-chip stats-chip--danger">
        <i class="bi bi-x-circle-fill"></i> ${wrong} ошибок
      </span>
      <span class="stats-chip stats-chip--warning">
        <i class="bi bi-clock-fill"></i> ${timeout} таймаутов
      </span>
      <span class="stats-chip">
        <i class="bi bi-trophy-fill"></i> серия: ${best}
      </span>
      <span class="stats-chip">
        <i class="bi bi-stopwatch"></i> avg: ${avgTime}с
      </span>
    </div>
  `;
}
```

**В `index.html`** — добавить `<div id="stats-summary"></div>` перед `<div id="stats-list"></div>` внутри pane истории.

**Вызов:** `renderSummary(loadStats())` в начале `renderStats()`.

---

## Задача #55 — Редизайн раздела «Алфавит»

**Проблема:** Раздел использует Swiper для переключения между «Прямой порядок» и «Обратный порядок». Слайдер здесь неуместен — контент не требует переключения, а `autoHeight` Swiper'а делает карточки в одну строку. Оба алфавита нужно показывать вертикально, один под другим.

### Что изменить в `index.html`

Заменить Swiper-контейнер на два простых `<div>`:

**Было:**
```html
<div id="alphabet-container" class="swiper alphabet-swiper">
  <div class="swiper-wrapper">
    <div class="swiper-slide" id="alphabet-forward"></div>
    <div class="swiper-slide" id="alphabet-reverse"></div>
  </div>
  <div class="swiper-pagination"></div>
</div>
```

**Стало:**
```html
<div id="alphabet-container">
  <div id="alphabet-forward"></div>
  <hr class="my-4">
  <div id="alphabet-reverse"></div>
</div>
```

### Что изменить в `js/alphabet.js`

Удалить всё что связано с Swiper (`_alphabetSwiper`, `initAlphabetSwiper`, `updateAlphabetSwiper`) и убрать их вызовы:

**Было:**
```js
var _alphabetSwiper = null;

function initAlphabet() {
  renderAlphabet();
  document.addEventListener('sectionchange', (event) => {
    if (event.detail.section === 'alphabet') {
      initAlphabetSwiper();
      updateAlphabetSwiper();
    }
  });
}

function renderAlphabet() {
  // ...
  forwardContainer.append(createAlphabetBlock(...));
  reverseContainer.append(createAlphabetBlock(...));
  updateAlphabetSwiper();  // ← удалить
}

function initAlphabetSwiper() { ... }   // ← удалить целиком
function updateAlphabetSwiper() { ... } // ← удалить целиком
```

**Стало:**
```js
function initAlphabet() {
  renderAlphabet();

  document.addEventListener('sectionchange', (event) => {
    if (event.detail.section === 'alphabet') {
      renderAlphabet();
    }
  });
}

function renderAlphabet() {
  const forwardContainer = document.getElementById('alphabet-forward');
  const reverseContainer = document.getElementById('alphabet-reverse');
  if (!forwardContainer || !reverseContainer) return;

  const settings = loadSettings();
  const country = COUNTRIES[settings.country];
  forwardContainer.textContent = '';
  reverseContainer.textContent = '';

  if (!country) {
    const emptyState = createEmptyState('Страна не найдена');
    emptyState.className = 'alert alert-secondary';
    forwardContainer.append(emptyState);
    return;
  }

  forwardContainer.append(
    createAlphabetBlock('Прямой порядок', country.letters, country.letterValues)
  );
  reverseContainer.append(
    createAlphabetBlock('Обратный порядок', country.letters.slice().reverse(), country.letterValues)
  );
}
```

Функции `createAlphabetBlock` и `createAlphabetItem` — **не трогать**, они работают корректно.

### Как проверить

- Открыть раздел «Алфавит» — оба блока видны одновременно, вертикально
- Прямой порядок: А В Е К М Н О Р С Т У Х (12 карточек)
- Обратный порядок: Х У Т С Р О Н М К Е В А (12 карточек)
- Карточки идут в несколько колонок (3 на мобайл, 4 на планшете, 6 на десктопе)
- Никакого слайдера, пагинации, горизонтального скролла
- После смены страны в настройках и возврата в «Алфавит» — контент обновляется
