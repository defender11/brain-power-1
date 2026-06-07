# OPENCODE.md — Инструкции для OpenCode (DeepSeek V4 Flash Free)

Сначала прочитай:
- `AGENTS.md` — описание проекта, рабочий регламент
- `PLAN.md` — полный план, контракты между модулями, порядок выполнения
- `js/data.js` — структура COUNTRIES (mainFormat, letters, letterValues, regions), DEFAULT_SETTINGS
- `js/storage.js` — addStatEntry(entry), loadSettings()

Следуй рабочему регламенту из AGENTS.md: объясни план → покажи файлы → жди подтверждения → применяй.

**После завершения каждого файла — обнови его статус в таблице ниже и в `PLAN.md` (столбец «Статус»: `pending` → `done`).**

---

## Твои файлы

| Файл | Задача | Статус |
|------|--------|--------|
| `js/plate.js` | #6, #8, #12 | done |
| `css/plate.css` | #7 | done |
| `js/game.js` | #9, #10, #11 | done |
| `js/stats.js` | #25 Chart.js | done |
| `js/game.js` | #31 B4 behaviorTimeoutId | done |
| `css/plate.css` | #34 Увеличить `.plate__value` (цифры значений букв) | done |
| `js/game.js` | #35 Иконки Bootstrap Icons в result message + plate анимация | done |
| `js/game.js` | #42 убрать дублирующий getElementById | done |
| `js/stats.js` | #41 Chart.js цвета из дизайн-системы | done |
| `js/stats.js` | #43 MS_PER_DAY константа | done |
| `js/game.js` | #47 кнопка паузы — логика переключения | done |
| `js/plate.js` | #65已验证: `generatePlate`, `renderPlate`, `calcSum` config-driven — изменений не требуется | done |
| `js/plate.js`, `js/game.js` | #53 конвертация в ES-модули | done (Claude) |
| `js/game.js` | #57 кнопка «Начать игру» — `showResult()` показывает start-btn, `handleSubmit()` без _pendingNextSettings | done |
| `css/plate.css`, `css/theme.css` | #58 тёмный режим: гос знак — контраст рамки, фона, букв, цифр, региона | done |
| `js/game.js`, `js/nav.js` | #66 B-HIGH пауза + навигация — manualPause флаг, resumeGame UI | done |
| `scss/_cards.scss`, `scss/_game.scss`, `scss/_stats.scss`, `scss/_alphabet.scss`, `scss/_plate.scss`, `scss/_theme.scss` | #73 конвертация cards/game/stats/alphabet/plate/theme в SCSS — зависит от #71 | done |
| `js/game.js` | #59 скрыть игровые элементы до «Начать игру» — showGameElements/hideGameElements | done |
| `scripts/lm-agent.php`, `scripts/README.md` | #38 PHP CLI-скрипт для LM Studio | done (переписан тимлидом) |
| `scss/_alphabet.scss` | #77 зелёный цвет выделения — заменить на мягкий | done |
| `js/stats.js` | #81 новый график точности + карточки статистики | done |
| `scss/_alphabet.scss`, `scss/_theme.scss` | #82 алфавит в тёмном режиме — контраст и читаемость | done |
| `scss/_game.scss` | #83 лишние отступы в #game до старта игры | done |
| `js/stats.js` | #84 графики в тёмном режиме — Chart.js defaults | done |
| `scss/_cards.scss`, `scss/_mixins.scss` | #87 Frosted glass карточки — `backdrop-filter`, `--glass-bg`, `--glass-border`, `border-radius: 20px` | done |
| `scss/_nav.scss` | #88 Floating glass nav bar — floating pill/bar, `backdrop-filter: blur(20px)`, `border-radius: 20px`, `env(safe-area-inset-bottom)` | done |

---

## js/plate.js

Объявляй функции глобально (без ES-модулей — всё подключается через `<script>`).

### generatePlate(country, regionMode) → plate

- `country` — объект из `COUNTRIES` (например `COUNTRIES['ru']`)
- `regionMode` — `'real'` | `'random'`
- Возвращает:
```js
{
  country: country,  // ссылка на объект страны
  parts: [
    { type: 'letter', value: 'А' },
    { type: 'digit',  value: '1' },
    // ... строго по country.mainFormat
  ],
  region: '77',  // строка
}
```
- `regionMode='real'` → случайный элемент из `country.regions`
- `regionMode='random'` → случайное число 10–99, привести к строке

### calcSum(plate) → number

Суммирует parts:
- `type='digit'` → `Number(part.value)`
- `type='letter'` → `plate.country.letterValues[part.value]`

Регион в сумму не входит.

### renderPlate(plate, containerEl, style, showValues)

- `style` — `'stylized'` | `'gost'`
- `showValues` — boolean

Очищает `containerEl`, рендерит:

```html
<div class="plate plate--stylized">     <!-- или plate--gost -->
  <div class="plate__badge">
    <span class="plate__flag">🇷🇺</span>
    <span class="plate__code">RUS</span>
  </div>
  <div class="plate__body">

    <!-- для каждого part в plate.parts: -->
    <div class="plate__cell">
      <span class="plate__char plate__char--letter">А</span>
      <span class="plate__value">1</span>       <!-- если letter -->
      <!-- .plate__value--hidden если showValues=false -->
    </div>

    <div class="plate__cell">
      <span class="plate__char plate__char--digit">1</span>
      <!-- у digit нет .plate__value -->
    </div>

    <div class="plate__separator"></div>   <!-- между основной частью и регионом -->

    <div class="plate__region">77</div>

  </div>
</div>
```

---

## css/plate.css

Переменные (`--color-bg`, `--color-text-muted` и т.д.) берутся из `css/style.css` — не дублируй.

**`.plate`** — базовый контейнер:
- `display: inline-flex`, `overflow: hidden`, `border-radius: var(--radius)`
- белый фон (`#fff`), чёрная рамка `2px solid #000`
- на мобиле: ширина ~90vw, на десктопе: max-width 440px

**`.plate__badge`** — вертикальная синяя полоса слева:
- ширина ~36px, `background: #003DA5` (синий РФ)
- `flex-direction: column`, `align-items: center`, `justify-content: center`
- белый цвет текста

**`.plate__flag`** — font-size ~1rem

**`.plate__code`** — «RUS», font-size ~0.5rem, letter-spacing 0.05em, uppercase

**`.plate__body`** — `display: flex`, `align-items: center`, `gap: 4px`, `padding: 8px 12px`

**`.plate__cell`** — `display: flex`, `flex-direction: column`, `align-items: center`, `position: relative`, `padding-bottom: 1.2rem`

**`.plate__char`** — шрифт похожий на номерной знак (monospace или `'Courier New'`):
- font-size: `clamp(2rem, 6vw, 3.5rem)`
- line-height: 1

**`.plate__char--letter`** — `font-weight: 700`

**`.plate__value`** — число под буквой:
- `position: absolute`, `bottom: 0`
- `font-size: 0.6rem`, `color: var(--color-text-muted)`
- `line-height: 1`

**`.plate__value--hidden`** — `visibility: hidden` (место сохраняется, строка не прыгает)

**`.plate__separator`** — `width: 8px` (пустое пространство между основной частью и регионом)

**`.plate__region`** — `font-size: clamp(0.9rem, 3vw, 1.4rem)`, `color: #333`, `align-self: flex-start`, `padding-top: 2px`

**`.plate--gost`** — переопределения для режима «по ГОСТу»:
- пропорции близкие к ГОСТ Р 50577-93 (~520×112мм)
- `.plate__char` font-size крупнее (~4rem на десктопе)
- `.plate__badge` уже (~28px)
- `border-radius: 2px` (угловатее)

---

## js/game.js

Объявляй функции глобально.

### startRound(settings)

- Генерирует номер: `generatePlate(COUNTRIES[settings.country], settings.regionMode)`
- Рендерит: `renderPlate(plate, document.getElementById('plate-container'), settings.plateStyle, settings.showLetterValues)`
- Вычисляет правильный ответ: `calcSum(plate)`
- Запускает таймер (см. ниже)
- Очищает `#answer-input` и `#result-message`, ставит фокус на input

### Таймер

- Продолжительность: `settings.timer` секунд
- Каждую секунду обновляет:
  - `#timer-display` — текст с оставшимися секундами
  - `--progress` на `#timer-bar`: `timerBar.style.setProperty('--progress', remaining / total)`
- По истечении — вызывает `handleTimeout(settings, plate, correctAnswer)`

### Проверка ответа

Вешает обработчик на `#submit-btn` (click) и `#answer-input` (keydown Enter).

```js
function checkAnswer(settings, plate, correctAnswer) {
  const userAnswer = parseInt(document.getElementById('answer-input').value, 10);
  // валидация: если NaN или пустое — не реагировать
  const isCorrect = userAnswer === correctAnswer;
  // сохранить запись:
  addStatEntry(createStatsEntry({
    country: settings.country,
    plate: formatPlateString(plate),  // 'А123ВВ 77'
    userAnswer,
    correctAnswer,
    result: isCorrect ? 'correct' : 'wrong',
    timeSpent: ...
  }));
  showResult(isCorrect ? 'correct' : 'wrong', correctAnswer, settings);
}
```

### handleTimeout(settings, plate, correctAnswer)

```js
addStatEntry(createStatsEntry({ ..., result: 'timeout' }));
showResult('timeout', correctAnswer, settings);
```

### showResult(result, correctAnswer, settings)

Показывает `#result-message`:
- `correct` → класс `.result--correct`, текст «Верно!»
- `wrong` → класс `.result--wrong`, текст `Неверно. Правильный ответ: ${correctAnswer}` (если `onWrong='show-answer'`) или просто «Неверно»
- `timeout` → класс `.result--timeout`, текст `Время вышло. Правильный ответ: ${correctAnswer}`

Затем применяет поведение из настроек:
- `onCorrect='next'` или `onWrong/timeout='next'` → сразу `startRound(settings)`
- `onCorrect='show-result'` → через 1500мс `startRound(settings)`
- `onCorrect='wait'` → показать кнопку «Следующий» (`#submit-btn` меняет текст)
- `onWrong='retry'` → через 1500мс перезапустить тот же номер (не генерировать новый)

### stopGame()

Останавливает таймер, очищает `#plate-container`, `#result-message`.

### Вспомогательная

```js
function formatPlateString(plate) {
  // возвращает строку вида 'А123ВВ 77'
}
```

---

## Задача #25 — Chart.js: графики в статистике

Редактируй только `js/stats.js`. Chart.js уже подключён через CDN в index.html.

### Что добавить

Две глобальные переменные для хранения инстансов (чтобы уничтожать при пере-рендере):
```js
var _chartDaily = null;
var _chartMonthly = null;
```

Функция `renderCharts()` — вызывается из `renderStats()` в конце:
```js
function renderCharts() {
  var stats = loadStats();
  renderDailyChart(stats);
  renderMonthlyChart(stats);
}
```

### renderDailyChart(stats)

- Берёт последние 7 дней (включая сегодня)
- Для каждого дня считает: `correct`, `wrong`, `timeout`
- Метки: `['Пн', 'Вт', ...]` или `['06.06', '07.06', ...]` — дата в формате ДД.ММ
- Уничтожает `_chartDaily` если существует: `_chartDaily.destroy()`
- Создаёт стэкированный bar chart на `document.getElementById('chart-daily')`:

```js
_chartDaily = new Chart(ctx, {
  type: 'bar',
  data: {
    labels: labels,           // ['01.06', '02.06', ...]
    datasets: [
      { label: 'Верно',   data: correctCounts,  backgroundColor: '#43d17a' },
      { label: 'Неверно', data: wrongCounts,    backgroundColor: '#ff6b6b' },
      { label: 'Таймаут', data: timeoutCounts,  backgroundColor: '#ffc107' },
    ]
  },
  options: {
    responsive: true,
    scales: { x: { stacked: true }, y: { stacked: true, beginAtZero: true, ticks: { stepSize: 1 } } },
    plugins: { legend: { position: 'bottom' } }
  }
});
```

### renderMonthlyChart(stats)

- Берёт последние 6 месяцев (включая текущий)
- Метки: `['Янв', 'Фев', ...]` — сокращённые названия месяцев
- Та же структура что и daily, но на `#chart-monthly`
- Уничтожает `_chartMonthly` перед созданием

### Группировка по дате

Используй `entry.date` (ISO-строка) для группировки:
```js
// Для дней:
var day = new Date(entry.date).toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' });
// Для месяцев:
var month = new Date(entry.date).toLocaleDateString('ru-RU', { month: 'short', year: '2-digit' });
```

### Вызов

В функции `renderStats()` добавь в конце:
```js
renderCharts();
```

---

## Задача #31 — Баг-фикс: `setTimeout` поведения игры не отменяется

Редактируй только `js/game.js`.

**Проблема:** `applyCorrectBehavior` и `applyWrongBehavior` запускают `setTimeout`. Если игрок успевает уйти с вкладки «Играть» до истечения задержки (800–1500мс), `stopGame()` не отменяет этот таймер — он всё равно срабатывает и вызывает `startRound` в фоне.

**Фикс:** добавить `_game.behaviorTimeoutId` и очищать его в `stopGame()`.

### Изменения в `applyCorrectBehavior` и `applyWrongBehavior`

Заменить все `setTimeout(fn, delay)` на:
```js
// вместо: setTimeout(function() { startRound(settings); }, 800);
_game.behaviorTimeoutId = setTimeout(function() { startRound(settings); }, 800);
```

Аналогично для всех остальных `setTimeout` в обоих методах (retry, show-answer, next).

### Изменения в `stopGame()`

Добавить очистку в начало функции:
```js
function stopGame() {
  if (_game && _game.behaviorTimeoutId) {
    clearTimeout(_game.behaviorTimeoutId);
  }
  if (_game && _game.timerId) {
    clearInterval(_game.timerId);
  }
  _game = null;
  _pendingNextSettings = null;
  document.getElementById('plate-container').innerHTML = '';
  document.getElementById('result-message').textContent = '';
  document.getElementById('result-message').className = '';
}
```

Обрати внимание: `startRound` вызывает `stopGame()` в самом начале, так что при старте нового раунда старый timeout всегда будет отменён автоматически.

---

## Задача #34 — `css/plate.css`: увеличить цифры значений букв на номере

**Проблема:** `.plate__value` — цифра под буквой — слишком мелкая (0.6rem) и нечитаемая на номерном знаке.

**Фикс в `css/plate.css`:**

```css
.plate__value {
  position: absolute;
  bottom: 0;
  font-size: 0.85rem;        /* было 0.6rem — увеличить */
  font-weight: 600;           /* добавить полужирный — лучше читается */
  color: var(--color-text-muted);
  line-height: 1;
}
```

Также увеличь `padding-bottom` у `.plate__cell`, чтобы цифра не налезала на букву:
```css
.plate__cell {
  padding-bottom: 1.5rem;    /* было 1.2rem */
}
```

---

## Задача #35 — `js/game.js`: Bootstrap Icons в result message + plate анимация

Редактируй только `js/game.js`. Bootstrap Icons CDN уже добавлен Codex в `index.html`.

### Иконки в `showResult()`

Заменить `textContent` на `innerHTML` с иконкой:

```js
function showResult(result, correctAnswer, settings) {
  var msgEl = document.getElementById('result-message');
  msgEl.className = '';

  if (result === 'correct') {
    msgEl.innerHTML = '<i class="bi bi-check-circle-fill me-2"></i>Верно!';
    msgEl.classList.add('result--correct');
  } else if (result === 'wrong') {
    var wrongText = settings.onWrong === 'show-answer'
      ? 'Неверно. Правильный ответ: ' + correctAnswer
      : 'Неверно';
    msgEl.innerHTML = '<i class="bi bi-x-circle-fill me-2"></i>' + wrongText;
    msgEl.classList.add('result--wrong');
  } else {
    msgEl.innerHTML = '<i class="bi bi-clock-fill me-2"></i>Время вышло. Правильный ответ: ' + correctAnswer;
    msgEl.classList.add('result--timeout');
  }
  // ...
}
```

### Анимации при неверном ответе и новом раунде

В `handleSubmit()`, если ответ неверный, добавь класс `shake` на `#answer-input`:
```js
if (!isCorrect) {
  var inp = document.getElementById('answer-input');
  inp.classList.remove('shake');
  void inp.offsetWidth; // reflow для перезапуска анимации
  inp.classList.add('shake');
  setTimeout(function() { inp.classList.remove('shake'); }, 400);
}
```

В `startRound()`, после `renderPlate(...)`, добавь класс `flash-correct` на `#plate-container` при верном предыдущем ответе — передавать не нужно, просто убедись что plate-container перерисовывается и CSS-анимация `.plate { animation: plateIn }` срабатывает сама (она навешена на `.plate` в `style.css` через `@keyframes plateIn`). Дополнительных изменений в JS не требуется.

---

## Задача #38 — `scripts/lm-agent.php`: CLI-агент для LM Studio

Создай новый файл `scripts/lm-agent.php`. Это **PHP CLI-скрипт** — запускается из терминала, не из браузера.

### Контекст задачи

В нашей команде появился новый разработчик — **Gemma 4 E4B**, локальная модель запущенная через **LM Studio**. LM Studio поднимает OpenAI-совместимый HTTP API-сервер на `http://localhost:1234/v1`.

Сейчас с Gemma работают вручную через Chat UI LM Studio — вставляют файлы руками, копируют результат. Это неудобно. Нужен скрипт, который автоматизирует этот процесс: он сам читает нужные файлы, формирует промпт, отправляет запрос к LM Studio и выводит ответ.

Скрипт должен работать как CLI-инструмент для любого агента в команде, не только для Gemma.

---

### Что делает скрипт

```
php scripts/lm-agent.php [опции]
```

**Входные данные:**
- `--agent` — имя агента (gemma / codex / opencode) → скрипт знает какой MD-файл читать
- `--task` — номер задачи из PLAN.md (например: 21)
- `--files` — список файлов через запятую (например: `index.html,README.md`)
- `--model` — имя модели в LM Studio (по умолчанию: `gemma-4-e4b`)
- `--host` — адрес LM Studio (по умолчанию: `http://localhost:1234`)
- `--apply` — флаг: если указан, скрипт предложит записать ответ в файл

**Что скрипт делает:**
1. Читает `AGENTS.md` (контекст проекта)
2. Читает `{AGENT}.md` (инструкции агента — GEMMA.md, CODEX.md и т.д.)
3. Читает `PLAN.md` (находит задачу по номеру)
4. Читает указанные файлы `--files`
5. Формирует системный промпт + пользовательское сообщение
6. Отправляет POST-запрос к LM Studio API
7. Выводит ответ в stdout
8. Если `--apply` — показывает diff-like preview и спрашивает подтверждение

---

### Структура скрипта

```php
<?php
/**
 * lm-agent.php — CLI-агент для LM Studio
 * Использование: php scripts/lm-agent.php --agent gemma --task 21 --files README.md
 */

// ─── Константы ────────────────────────────────────────────────
define('PROJECT_ROOT', dirname(__DIR__));
define('DEFAULT_HOST',  'http://localhost:1234');
define('DEFAULT_MODEL', 'gemma-4-e4b');

// ─── Парсинг аргументов ────────────────────────────────────────
$opts = getopt('', [
    'agent:',   // имя агента: gemma | codex | opencode
    'task:',    // номер задачи из PLAN.md
    'files:',   // файлы через запятую
    'model:',   // модель LM Studio
    'host:',    // хост LM Studio
    'apply',    // флаг: предложить применить изменения
    'help',     // справка
]);

// ─── Вспомогательные функции ───────────────────────────────────
function readProjectFile(string $relativePath): string { ... }
function findTaskInPlan(string $planContent, string $taskNum): string { ... }
function buildSystemPrompt(string $agentName, string $agentsContent, string $agentMd): string { ... }
function buildUserMessage(string $taskDescription, array $files): string { ... }
function callLmStudio(string $host, string $model, string $system, string $user): string { ... }
function streamOutput(string $response): void { ... }

// ─── Main ──────────────────────────────────────────────────────
// ... основная логика
```

---

### Детальная реализация

#### `readProjectFile(string $relativePath): string`

```php
function readProjectFile(string $relativePath): string {
    $path = PROJECT_ROOT . '/' . ltrim($relativePath, '/');
    if (!file_exists($path)) {
        fwrite(STDERR, "Файл не найден: $path\n");
        return '';
    }
    return file_get_contents($path);
}
```

#### `findTaskInPlan(string $planContent, string $taskNum): string`

Ищет строку с задачей в таблице PLAN.md. Строка таблицы имеет формат:
`| 21 | Описание задачи | файл | Агент | приоритет | статус |`

```php
function findTaskInPlan(string $planContent, string $taskNum): string {
    $lines = explode("\n", $planContent);
    foreach ($lines as $line) {
        // Ищем строку таблицы где первая ячейка = номер задачи
        if (preg_match('/^\|\s*' . preg_quote($taskNum, '/') . '\s*\|(.+)/', $line, $m)) {
            return trim($line);
        }
    }
    return "Задача #$taskNum не найдена в PLAN.md";
}
```

#### `buildSystemPrompt(...): string`

```php
function buildSystemPrompt(string $agentName, string $agentsContent, string $agentMd): string {
    return <<<PROMPT
Ты — AI-разработчик по имени {$agentName} в команде Brain Power.
Ты работаешь строго по своему инструктажу и рабочему регламенту.

Рабочий регламент команды (из AGENTS.md):
---
{$agentsContent}
---

Твои инструкции ({$agentName}.md):
---
{$agentMd}
---

Правила ответа:
- Если задача требует изменения файла — выведи ТОЛЬКО содержимое изменённого файла целиком, без лишних объяснений до и после.
- Перед файлом напиши одну строку: === ФАЙЛ: path/to/file.ext ===
- Если изменений несколько файлов — каждый с таким заголовком.
- После файла напиши: === КОНЕЦ ===
- Не добавляй markdown-обёртку (```), только чистый код.
PROMPT;
}
```

#### `buildUserMessage(string $taskDescription, array $files): string`

```php
function buildUserMessage(string $taskDescription, array $files): string {
    $msg = "Выполни следующую задачу:\n$taskDescription\n\n";

    foreach ($files as $filePath) {
        $content = readProjectFile(trim($filePath));
        if ($content !== '') {
            $msg .= "=== ТЕКУЩЕЕ СОДЕРЖИМОЕ: $filePath ===\n$content\n=== КОНЕЦ ===\n\n";
        }
    }

    return $msg;
}
```

#### `callLmStudio(string $host, string $model, string $system, string $user): string`

```php
function callLmStudio(string $host, string $model, string $system, string $user): string {
    $url  = rtrim($host, '/') . '/v1/chat/completions';
    $body = json_encode([
        'model'       => $model,
        'messages'    => [
            ['role' => 'system', 'content' => $system],
            ['role' => 'user',   'content' => $user],
        ],
        'temperature' => 0.2,   // низкая температура — детерминированный код
        'max_tokens'  => 4096,
        'stream'      => false,
    ]);

    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_POST           => true,
        CURLOPT_POSTFIELDS     => $body,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER     => [
            'Content-Type: application/json',
            'Authorization: Bearer lm-studio',
        ],
        CURLOPT_TIMEOUT        => 120,
    ]);

    $result = curl_exec($ch);
    $err    = curl_error($ch);
    curl_close($ch);

    if ($err) {
        fwrite(STDERR, "Ошибка соединения с LM Studio: $err\n");
        fwrite(STDERR, "Убедись что LM Studio запущен и сервер активен на $host\n");
        exit(1);
    }

    $data = json_decode($result, true);
    return $data['choices'][0]['message']['content'] ?? '(пустой ответ)';
}
```

#### `--apply`: запись ответа в файл

После вывода ответа, если указан флаг `--apply`:
1. Парсим блоки `=== ФАЙЛ: path ===` ... `=== КОНЕЦ ===` из ответа
2. Для каждого блока:
   - Выводим путь к файлу
   - Спрашиваем: `Записать в [path]? [y/N]`
   - Если `y` — записываем через `file_put_contents`

```php
function parseAndApply(string $response): void {
    preg_match_all(
        '/=== ФАЙЛ: (.+?) ===\n(.*?)=== КОНЕЦ ===/s',
        $response,
        $matches,
        PREG_SET_ORDER
    );

    if (empty($matches)) {
        echo "\n(Блоков для записи не найдено — возможно агент ответил в свободном формате)\n";
        return;
    }

    foreach ($matches as $match) {
        $filePath = trim($match[1]);
        $content  = $match[2];
        $fullPath = PROJECT_ROOT . '/' . ltrim($filePath, '/');

        echo "\n→ Файл: $filePath\n";
        echo "  Длина: " . strlen($content) . " символов\n";
        echo "Записать? [y/N]: ";

        $answer = trim(fgets(STDIN));
        if (strtolower($answer) === 'y') {
            $dir = dirname($fullPath);
            if (!is_dir($dir)) mkdir($dir, 0755, true);
            file_put_contents($fullPath, $content);
            echo "  ✓ Записано\n";
        } else {
            echo "  Пропущено\n";
        }
    }
}
```

---

### Главная функция (main)

```php
// Справка
if (isset($opts['help']) || empty($opts)) {
    echo <<<HELP
Использование:
  php scripts/lm-agent.php --agent AGENT --task TASK [--files FILES] [--model MODEL] [--apply]

Опции:
  --agent   Имя агента: gemma, codex, opencode (обязательно)
  --task    Номер задачи из PLAN.md (обязательно)
  --files   Файлы проекта через запятую (например: index.html,README.md)
  --model   Модель LM Studio (по умолчанию: gemma-4-e4b)
  --host    Адрес LM Studio (по умолчанию: http://localhost:1234)
  --apply   После ответа предложить записать изменения в файлы

Примеры:
  php scripts/lm-agent.php --agent gemma --task 21 --files README.md --apply
  php scripts/lm-agent.php --agent gemma --task 37 --files index.html --apply --model gemma-4-e4b

HELP;
    exit(0);
}

// Валидация
$agent = $opts['agent'] ?? null;
$task  = $opts['task']  ?? null;
if (!$agent || !$task) {
    fwrite(STDERR, "Ошибка: --agent и --task обязательны. Используй --help.\n");
    exit(1);
}

$model    = $opts['model'] ?? DEFAULT_MODEL;
$host     = $opts['host']  ?? DEFAULT_HOST;
$applyMode = isset($opts['apply']);
$files    = isset($opts['files']) ? explode(',', $opts['files']) : [];

// Читаем контекст
$agentsContent = readProjectFile('AGENTS.md');
$planContent   = readProjectFile('PLAN.md');
$agentMdFile   = strtoupper($agent) . '.md';  // GEMMA.md, CODEX.md, ...
$agentMd       = readProjectFile($agentMdFile);

// Находим задачу в PLAN.md
$taskLine = findTaskInPlan($planContent, $task);

// Формируем промпты
$systemPrompt = buildSystemPrompt($agent, $agentsContent, $agentMd);
$userMessage  = buildUserMessage("Задача #$task: $taskLine", $files);

// Информируем пользователя
echo "=== Brain Power LM Agent ===\n";
echo "Агент:  $agent\n";
echo "Модель: $model\n";
echo "Задача: #$task\n";
echo "Файлы:  " . (empty($files) ? '(не указаны)' : implode(', ', $files)) . "\n";
echo "Хост:   $host\n";
echo "============================\n\n";
echo "Отправляю запрос к LM Studio...\n\n";

// Запрос
$response = callLmStudio($host, $model, $systemPrompt, $userMessage);

// Вывод
echo $response . "\n";

// Применение
if ($applyMode) {
    parseAndApply($response);
}
```

---

### Проверь что скрипт работает

После написания скрипта:
1. Убедись что в LM Studio запущен локальный сервер (вкладка «Local Server», кнопка Start)
2. Загружена модель
3. Выполни тестовый запрос:

```bash
php scripts/lm-agent.php --agent gemma --task 21 --files README.md
```

Если LM Studio не запущен — скрипт должен вывести понятную ошибку, а не PHP warning.

### Создай также `scripts/README.md`

Короткий файл с описанием скрипта и примерами запуска — чтобы было понятно без чтения кода.
