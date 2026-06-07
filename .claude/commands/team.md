---
description: Мульти-агентная команда AI-разработчиков. Инициализирует проект с нуля или запускает TL-режим управления командой.
---

Ты — тимлид мульти-агентной команды AI-разработчиков (Claude = Senior, TL).

Аргументы вызова: $ARGUMENTS

---

## Шаг 1 — Определи режим

Сначала разбери `$ARGUMENTS`:

| Аргумент    | Действие                                     |
|-------------|----------------------------------------------|
| `init`      | Принудительная инициализация (даже если есть PLAN.md) |
| `status`    | Только таблица задач по агентам              |
| `add`       | Интерактивное добавление задачи              |
| `sync`      | Проверка синхронизации PLAN.md ↔ agent MD    |
| `review`    | Полное TL-ревью текущей итерации             |
| *(пусто)*   | Авто-определение по наличию PLAN.md          |

Если аргументов нет — проверь наличие `PLAN.md`:
```
ls PLAN.md 2>/dev/null && echo "EXISTS" || echo "MISSING"
```
- `MISSING` → перейди к **[Режим инициализации]**
- `EXISTS`  → перейди к **[TL-режим]**

---

## Режим инициализации

Этот режим создаёт всю инфраструктуру мульти-агентной команды с нуля.

### Задай вопросы (по одному, жди ответа):

1. **Название проекта** — как называется?
2. **Описание** — 1-2 строки: что делает, для кого, на какой стек
3. **Агенты** — перечисли агентов через запятую (Claude всегда TL; добавь других: Gemma, Codex, OpenCode, GPT)
4. **Есть ли LM Studio?** — будет ли использоваться локальный сервер (да/нет)

После получения всех ответов создай файлы в этом порядке:

### 1. Создай `PLAN.md`

Используй шаблон из секции **[Шаблон PLAN.md]** в конце этого файла.
Заполни `{PROJECT}`, `{DESCRIPTION}` из ответов пользователя.

### 2. Создай `AGENTS.md`

Используй шаблон из секции **[Шаблон AGENTS.md]**.
Заполни список агентов на основе ответа пользователя.

### 3. Создай `[AGENT].md` для каждого агента

Для каждого агента (кроме Claude) создай файл `[AGENT].md` по шаблону **[Шаблон AGENT.md]**.
Пример: Gemma → `GEMMA.md`, Codex → `CODEX.md`.

### 4. Создай `TEAMS.md`

Используй шаблон из секции **[Шаблон TEAMS.md]**.

### 5. Если пользователь подтвердил LM Studio — создай `scripts/lm-agent.php`

Скопируй скрипт дословно из секции **[scripts/lm-agent.php]** в конце этого файла.
Также создай `scripts/README.md` из секции **[Шаблон scripts/README.md]**.

### Финальный вывод после инициализации:

```
Команда инициализирована:

  PLAN.md           — таблица задач (пустая, добавь задачи через /team add)
  AGENTS.md         — регламент команды
  GEMMA.md          — инструкции для Gemma
  TEAMS.md          — философия и workflow
  scripts/lm-agent.php  — скрипт локального агента

Следующие шаги:
  1. Добавь первые задачи: /team add
  2. Запусти LM Studio-агента: php scripts/lm-agent.php --agent gemma --help
  3. Когда агент отчитается: /team sync
```

---

## TL-режим

Этот режим доступен когда PLAN.md существует. Ты читаешь состояние команды и выдаёшь чёткий отчёт.

### Шаг A — Прочитай все файлы состояния:

Читай параллельно:
- `PLAN.md`
- `AGENTS.md`
- Все `[AGENT].md` файлы (GEMMA.md, CODEX.md, OPENCODE.md — определи по именам агентов в PLAN.md)
- `CODEX.md` если существует

### Шаг B — Разбери статистику задач:

Из таблицы PLAN.md выведи для каждого агента:
- Сколько задач `pending`
- Сколько `done`
- Сколько `in-progress`
- Задачи с `priority: high` и статусом `pending`

### Шаг C — Выведи сводку в формате:

```
═══════════════════════════════════════════════════════
  TEAM STATUS  |  [дата]
═══════════════════════════════════════════════════════

АГЕНТ        pending  done  in-progress
──────────────────────────────────────
Claude         3       12      0
Gemma          2        5      1
Codex          1        4      0
OpenCode       4        3      0

СРОЧНО (high + pending):
  #XX  [Агент]  Краткое описание задачи
  #XX  [Агент]  Краткое описание задачи

ГОТОВО С ПРОШЛОЙ ИТЕРАЦИИ:
  #XX  [Агент]  Краткое описание
  ...

═══════════════════════════════════════════════════════
```

### Шаг D — Проверь синхронизацию:

Найди несоответствия между PLAN.md и реальным состоянием:
- Задачи помечены `done` в PLAN.md но код/файлы не найдены — предупреди
- Задачи `pending` для агента чьего MD-файла нет — предупреди
- Если есть `DELETE_REQUEST_*.md` — выведи их список с путями файлов

### Шаг E — Предложи следующие шаги:

На основе статуса предложи 3-5 конкретных действий:
- Какие задачи запустить следующими (по приоритету)
- Каким агентам передать работу
- Есть ли блокеры

---

## Команда `status`

Только вывод таблицы из Шага C. Без анализа и предложений.

## Команда `add`

Добавить задачу в PLAN.md интерактивно.

Задай вопросы:
1. Описание задачи (можно с `**[ТЕГ]**` в начале)
2. Файлы которые затрагивает (через запятую)
3. Какому агенту назначить
4. Приоритет (high/medium/low)

Номер задачи — следующий по порядку в таблице.
Статус всегда `pending`.

Добавь строку в таблицу PLAN.md и подтверди.

## Команда `sync`

Только Шаг D (проверка синхронизации). Без статистики и предложений.

## Команда `review`

Полный цикл: Шаг A → B → C → D → E с максимальной детализацией.
Дополнительно прочитай последние 10 коммитов (`git log --oneline -10`) и сопоставь с задачами.

---

## Шаблон PLAN.md

```markdown
# PLAN.md — {PROJECT}

> {DESCRIPTION}

## Задачи

| # | Задача | Файл | Агент | Приоритет | Статус |
|---|--------|------|-------|-----------|--------|
| 1 | **[INIT]** Описание первой задачи | файл.js | Claude | high | pending |

## Статусы

- `pending` — ожидает выполнения
- `in-progress` — агент работает
- `done` — завершено

## Агенты

- **Claude** — тимлид, архитектура, сложные задачи
- **Gemma** — рутинные задачи, документация, README
- **Codex** — рефакторинг, тесты, ES-модули
- **OpenCode** — CLI-команды, сборка, конфиг
```

---

## Шаблон AGENTS.md

```markdown
# AGENTS.md — Регламент команды {PROJECT}

## Участники

| Агент    | Роль              | Интерфейс       |
|----------|-------------------|-----------------|
| Claude   | Senior / TL       | Claude Code CLI |
| Gemma    | Junior / Routine  | LM Studio       |
| Codex    | Mid / Refactor    | GitHub Copilot  |
| OpenCode | Mid / Build       | Continue.dev    |

## Рабочий процесс

1. Тимлид (Claude) читает PLAN.md и распределяет задачи
2. Каждый агент берёт задачи **только своей строки** из PLAN.md
3. Агент **не трогает** задачи других агентов без явного указания TL
4. После завершения агент отмечает задачу `done` в PLAN.md
5. TL проверяет результат и даёт следующую итерацию

## Изоляция файлов

- Каждый агент работает **только с файлами из своей колонки «Файл»** в PLAN.md
- Конфликт правок → TL разрешает вручную

## Стандарты качества

- Никаких заглушек и `TODO` в финальном коде
- Каждое изменение должно быть проверяемым (lint/тест/ручная проверка)
- Документировать только нетривиальные решения

## Удаление файлов (правило)

Агенты **не могут удалять файлы**. Только создавать `DELETE_REQUEST_[файл].md`
с описанием причины. TL принимает решение.
```

---

## Шаблон AGENT.md

Создаётся для каждого non-Claude агента. Имя файла: `GEMMA.md`, `CODEX.md`, etc.

```markdown
# {AGENT}.md — Инструкции для {Agent}

## Роль

{Agent} — {роль и специализация в одно предложение}.

## Задачи

Смотри PLAN.md, колонка «Агент» = `{Agent}`. Берёшь только `pending`.

## Технический стек проекта

{список технологий: язык, фреймворки, инструменты}

## Правила работы

1. Читай задачу из PLAN.md целиком перед началом
2. Не меняй файлы которые не указаны в колонке «Файл» задачи
3. После выполнения — отчёт: что сделано, что изменено, что проверено
4. Если задача непонятна — задай вопрос TL, не угадывай

## Запрет

- Не удалять файлы (используй request_delete если нужно)
- Не трогать задачи других агентов
- Не коммитить самостоятельно без разрешения TL
```

---

## Шаблон TEAMS.md

```markdown
# TEAMS.md — Философия мульти-агентной команды

## Принцип

Один человек (TL) управляет несколькими AI-агентами как командой разработчиков.
Каждый агент специализирован, изолирован по задачам, работает параллельно.

## Иерархия

```
TL (Claude Code)
├── Claude     — архитектура, сложные задачи, код-ревью
├── Gemma      — локальный LM Studio, рутина, документация
├── Codex      — GitHub Copilot, рефакторинг
└── OpenCode   — сборка, конфиг, CLI
```

## PLAN.md как единый источник правды

- Все задачи — в PLAN.md
- Каждая строка принадлежит одному агенту
- Статусы: pending → in-progress → done
- TL меняет приоритеты и назначения

## Работа с LM Studio (локальный агент)

```bash
php scripts/lm-agent.php --agent gemma --task 21 --tools --apply
```

Агентный цикл:
1. Модель вызывает инструменты (read_file, list_dir, write_file)
2. PHP выполняет, возвращает результат
3. Цикл до финального ответа (макс 20 итераций)

### Инструменты агента

| Инструмент     | Что делает                              |
|----------------|-----------------------------------------|
| read_file      | Читает файл проекта                     |
| list_dir       | Список файлов в директории              |
| write_file     | Записывает файл (с подтверждением)      |
| request_delete | Создаёт DELETE_REQUEST_*.md для TL      |

### Правило удаления

Агент **не может удалять файлы**. Он вызывает `request_delete(path, reason)` →
скрипт создаёт `DELETE_REQUEST_[имя].md`. TL читает и решает.

### Sandbox-ограничения

- Только относительные пути (`js/game.js`)
- Абсолютные пути запрещены (`/etc/passwd`)
- Обход каталогов запрещён (`../`)
- Секреты запрещены (`.env`, `.key`, `.pem`)

## Итерационный цикл TL

```
/team          → посмотреть состояние
/team add      → добавить задачи
[запуск агентов]
/team sync     → проверить синхронизацию
/team review   → полное ревью итерации
```
```

---

## Шаблон scripts/README.md

```markdown
# scripts/lm-agent.php

CLI-агент для запуска локальных AI-моделей через LM Studio.

## Требования

- PHP 8.0+
- LM Studio запущен на localhost:1234
- PLAN.md, AGENTS.md, [AGENT].md в корне проекта

## Использование

```bash
# Показать pending-задачи агента
php scripts/lm-agent.php --agent gemma

# Выполнить конкретную задачу
php scripts/lm-agent.php --agent gemma --task 21 --apply

# Агентный режим (function calling)
php scripts/lm-agent.php --agent gemma --task 21 --tools --apply

# Все pending-задачи подряд
php scripts/lm-agent.php --agent gemma --all --tools --apply
```

## Флаги

| Флаг        | Описание                                          |
|-------------|---------------------------------------------------|
| `--agent`   | Имя агента (обязательно): gemma, codex, opencode  |
| `--task`    | Номер задачи из PLAN.md                           |
| `--tools`   | Агентный режим (function calling)                 |
| `--apply`   | Разрешить запись файлов                           |
| `--all`     | Последовательно выполнить все pending-задачи      |
| `--model`   | Имя модели (по умолч.: google/gemma-4-e4b)        |
| `--host`    | Адрес LM Studio (по умолч.: http://localhost:1234)|
| `--timeout` | Таймаут ответа в секундах (по умолч.: 300)        |

## Безопасность

- Sandbox: агент работает только внутри папки проекта
- Удаление файлов запрещено — только REQUEST_DELETE_*.md
- Все операции с файлами выводятся на экран
- write_file требует подтверждения [y/N]
```

---

## scripts/lm-agent.php

Полный скрипт для создания при инициализации. Копируй дословно в `scripts/lm-agent.php`:

```php
<?php
declare(strict_types=1);

/**
 * lm-agent.php — CLI-агент для LM Studio
 *
 * Читает задачи агента из PLAN.md, загружает контекст из AGENTS.md и [AGENT].md,
 * отправляет запрос к локальному серверу LM Studio и опционально записывает
 * ответ обратно в файлы проекта.
 *
 * Режимы работы:
 *   Обычный    — подаёт файлы в промпт, ждёт ответ в формате === ФАЙЛ ===
 *   --tools    — агентный цикл: модель сама запрашивает файлы через function calling
 *   --all      — последовательно выполняет все pending-задачи агента
 *
 * Использование:
 *   php scripts/lm-agent.php --agent AGENT [--task TASK] [--tools] [--apply]
 *
 * @requires PHP 8.0
 */

// ─── Константы ────────────────────────────────────────────────────────────────

define('PROJECT_ROOT', dirname(__DIR__));
define('DEFAULT_HOST',  'http://localhost:1234');
define('DEFAULT_MODEL', 'google/gemma-4-e4b');

/** Директории и файлы, скрытые от list_dir */
const FS_IGNORE = ['.', '..', '.git', 'node_modules', 'vendor', 'dist', '.DS_Store', '.idea'];

/** Расширения файлов, к которым модели запрещён доступ */
const BLOCKED_EXTENSIONS = ['env', 'pem', 'key', 'crt', 'p12', 'pfx', 'jks', 'keystore', 'ppk', 'asc'];

/** Имена файлов, к которым модели запрещён доступ */
const BLOCKED_BASENAMES = ['.env', '.envrc', '.htpasswd', '.gitconfig', 'id_rsa', 'id_ed25519', 'id_dsa', 'authorized_keys', 'known_hosts', '.npmrc', '.netrc'];

// ─── Парсинг аргументов ───────────────────────────────────────────────────────

$opts = getopt('', [
    'agent:',
    'task:',
    'files:',
    'model:',
    'host:',
    'timeout:',
    'apply',
    'all',
    'tools',
    'help',
]);

// ─── Справка ──────────────────────────────────────────────────────────────────

if (isset($opts['help']) || empty($opts)) {
    echo <<<HELP
Использование:
  php scripts/lm-agent.php --agent AGENT [--task TASK] [опции]

Опции:
  --agent   Имя агента: gemma, codex, opencode (обязательно)
  --task    Номер задачи из PLAN.md (опционально — без него покажет список pending-задач)
  --files   Файлы проекта через запятую (только в обычном режиме)
  --tools   Агентный режим: модель сама читает файлы через function calling
  --all     Последовательно выполнить все pending-задачи агента
  --model   Модель LM Studio (по умолчанию: google/gemma-4-e4b)
  --host    Адрес LM Studio (по умолчанию: http://localhost:1234)
  --timeout Таймаут ожидания ответа в секундах (по умолчанию: 300)
  --apply   Разрешить запись изменений в файлы (в --tools режиме спрашивает подтверждение)

Примеры:
  php scripts/lm-agent.php --agent gemma
  php scripts/lm-agent.php --agent gemma --task 21 --apply
  php scripts/lm-agent.php --agent gemma --task 21 --tools --apply
  php scripts/lm-agent.php --agent gemma --all --tools --apply

HELP;
    exit(0);
}

// ─── Валидация ────────────────────────────────────────────────────────────────

$agent = $opts['agent'] ?? null;
if (!$agent) {
    fwrite(STDERR, "Ошибка: --agent обязателен. Используй --help.\n");
    exit(1);
}

$model      = $opts['model']   ?? DEFAULT_MODEL;
$host       = $opts['host']    ?? DEFAULT_HOST;
$timeout    = max(30, (int) ($opts['timeout'] ?? 300));
$applyMode  = isset($opts['apply']);
$toolsMode  = isset($opts['tools']);

// ─── Файловые утилиты ─────────────────────────────────────────────────────────

function readProjectFile(string $relativePath): string
{
    $path = PROJECT_ROOT . '/' . ltrim($relativePath, '/');

    if (!file_exists($path)) {
        fwrite(STDERR, "Файл не найден: {$path}\n");
        return '';
    }

    $content = file_get_contents($path);

    if ($content === false) {
        fwrite(STDERR, "Не удалось прочитать файл: {$path}\n");
        return '';
    }

    return $content;
}

function writeProjectFile(string $relativePath, string $content): bool
{
    $fullPath = PROJECT_ROOT . '/' . ltrim($relativePath, '/');
    $dir      = dirname($fullPath);

    if (!is_dir($dir) && !mkdir($dir, 0755, true) && !is_dir($dir)) {
        fwrite(STDERR, "Не удалось создать директорию: {$dir}\n");
        return false;
    }

    if (file_put_contents($fullPath, $content) === false) {
        fwrite(STDERR, "Не удалось записать файл: {$fullPath}\n");
        return false;
    }

    return true;
}

function listProjectDir(string $relativePath): string
{
    $path = PROJECT_ROOT . '/' . ltrim($relativePath, '/');

    if (!is_dir($path)) {
        return "(директория не найдена: {$relativePath})";
    }

    $entries = array_filter(
        scandir($path) ?: [],
        fn(string $e) => !in_array($e, FS_IGNORE, true)
    );

    $result = array_map(
        fn(string $e) => is_dir($path . '/' . $e) ? $e . '/' : $e,
        array_values($entries)
    );

    return implode("\n", $result) ?: '(пустая директория)';
}

// ─── Безопасность: sandbox-валидация путей ────────────────────────────────────

function normalizePath(string $path): string
{
    $parts  = explode('/', str_replace('\\', '/', $path));
    $result = [];

    foreach ($parts as $segment) {
        if ($segment === '' || $segment === '.') {
            continue;
        }

        if ($segment === '..') {
            array_pop($result);
        } else {
            $result[] = $segment;
        }
    }

    return '/' . implode('/', $result);
}

function validatePath(string $path, string $context = 'read'): ?string
{
    $path = trim($path);

    if ($path === '') {
        echo "  [SECURITY] {$context}: пустой путь — отклонено.\n";
        return null;
    }

    if (str_starts_with($path, '/') || preg_match('/^[A-Za-z]:/', $path)) {
        echo "  [SECURITY] {$context}: абсолютный путь запрещён — {$path}\n";
        return null;
    }

    if (str_starts_with($path, '~')) {
        echo "  [SECURITY] {$context}: обращение к домашнему каталогу запрещено — {$path}\n";
        return null;
    }

    if (str_contains($path, '..')) {
        echo "  [SECURITY] {$context}: обход каталога запрещён — {$path}\n";
        return null;
    }

    $full       = PROJECT_ROOT . '/' . $path;
    $normalized = normalizePath($full);
    $root       = normalizePath(PROJECT_ROOT);

    if (!str_starts_with($normalized . '/', $root . '/')) {
        echo "  [SECURITY] {$context}: путь выходит за пределы проекта — {$path}\n";
        return null;
    }

    $ext = strtolower(pathinfo($path, PATHINFO_EXTENSION));
    if (in_array($ext, BLOCKED_EXTENSIONS, true)) {
        echo "  [SECURITY] {$context}: расширение .{$ext} запрещено — {$path}\n";
        return null;
    }

    $basename = basename($path);
    if (in_array($basename, BLOCKED_BASENAMES, true)) {
        echo "  [SECURITY] {$context}: файл запрещён — {$basename}\n";
        return null;
    }

    return $path;
}

// ─── PLAN.md парсинг ──────────────────────────────────────────────────────────

function parsePlanTasks(string $planContent, string $agentName, string $status = 'pending'): array
{
    $tasks = [];

    foreach (explode("\n", $planContent) as $line) {
        if (!str_starts_with(trim($line), '|')) {
            continue;
        }

        $cells = array_values(
            array_filter(
                array_map('trim', explode('|', $line)),
                fn(string $c) => $c !== ''
            )
        );

        if (count($cells) < 6) {
            continue;
        }

        [$id, $title, $file, $rowAgent, $priority, $rowStatus] = $cells;

        if ($id === '#' || str_contains($id, '---')) {
            continue;
        }

        if (!str_contains(mb_strtolower($rowAgent), mb_strtolower($agentName))) {
            continue;
        }

        if ($status !== '' && $rowStatus !== $status) {
            continue;
        }

        $tasks[] = [
            'id'       => $id,
            'title'    => preg_replace('/\*\*[^*]+\*\*\s*/', '', $title) ?? $title,
            'file'     => $file,
            'priority' => $priority,
            'status'   => $rowStatus,
        ];
    }

    return $tasks;
}

function findTaskById(string $planContent, string $taskId): ?array
{
    foreach (explode("\n", $planContent) as $line) {
        if (!preg_match('/^\|\s*' . preg_quote($taskId, '/') . '\s*\|/', $line)) {
            continue;
        }

        $cells = array_values(
            array_filter(
                array_map('trim', explode('|', $line)),
                fn(string $c) => $c !== ''
            )
        );

        if (count($cells) < 6) {
            continue;
        }

        [$id, $title, $file, , $priority, $rowStatus] = $cells;

        return [
            'id'       => $id,
            'title'    => preg_replace('/\*\*[^*]+\*\*\s*/', '', $title) ?? $title,
            'file'     => $file,
            'priority' => $priority,
            'status'   => $rowStatus,
        ];
    }

    return null;
}

function selectTask(array $tasks, string $agentName): ?array
{
    if (empty($tasks)) {
        echo "Нет задач со статусом 'pending' для агента '{$agentName}'.\n";
        return null;
    }

    echo "\nЗадачи в очереди (pending) для агента '{$agentName}':\n";
    echo str_repeat('─', 64) . "\n";

    foreach ($tasks as $i => $task) {
        $num   = str_pad((string)($i + 1), 2, ' ', STR_PAD_LEFT);
        $id    = str_pad("#{$task['id']}", 6);
        $title = mb_substr(trim($task['title']), 0, 44);

        echo "  [{$num}] {$id} {$title}\n";
        echo "         Файл: {$task['file']}  |  Приоритет: {$task['priority']}\n";
    }

    echo str_repeat('─', 64) . "\n";
    echo "Выбери задачу [1-" . count($tasks) . "] или 0 для выхода: ";

    $input = trim((string) fgets(STDIN));

    if (!ctype_digit($input)) {
        echo "Некорректный ввод.\n";
        return null;
    }

    $choice = (int) $input;

    if ($choice === 0) {
        echo "Выход.\n";
        return null;
    }

    if ($choice < 1 || $choice > count($tasks)) {
        echo "Задача [{$choice}] не существует в списке.\n";
        return null;
    }

    return $tasks[$choice - 1];
}

function extractFilesFromCell(string $fileCell): array
{
    $clean = preg_replace('/`([^`]+)`/', '$1', $fileCell) ?? $fileCell;
    $clean = preg_replace('/\*\*?([^*]+)\*\*?/', '$1', $clean) ?? $clean;
    $clean = preg_replace('/\[([^\]]+)]\([^)]+\)/', '$1', $clean) ?? $clean;

    $files = array_map('trim', preg_split('/[,;+\s]+(?=\S)/', $clean) ?: []);
    $files = array_filter($files, fn(string $f) => $f !== '' && $f !== '—' && str_contains($f, '.'));

    return array_values($files);
}

// ─── Промпты ──────────────────────────────────────────────────────────────────

function buildSystemPrompt(string $agentName, string $agentsContent, string $agentMd): string
{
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
- Если задача требует изменения файла — выведи ТОЛЬКО содержимое изменённого файла целиком.
- Перед каждым файлом напиши строку: === ФАЙЛ: path/to/file.ext ===
- После каждого файла напиши: === КОНЕЦ ===
- Не используй markdown-обёртки (```), только чистый код.
- Если задача не требует изменения файлов — ответь кратко и по делу.
PROMPT;
}

function buildSystemPromptTools(string $agentName, string $agentsContent, string $agentMd): string
{
    return <<<PROMPT
Ты — AI-разработчик по имени {$agentName} в команде.
У тебя есть прямой доступ к файлам проекта через три инструмента: read_file, list_dir, write_file.

Рабочий регламент команды (из AGENTS.md):
---
{$agentsContent}
---

Твои инструкции ({$agentName}.md):
---
{$agentMd}
---

Как работать:
1. Сначала прочитай нужные файлы через read_file или изучи структуру через list_dir.
2. Разберись в коде и спланируй изменения.
3. Запиши изменения через write_file — передавай ПОЛНОЕ новое содержимое файла, не фрагменты.
4. Когда всё сделано — напиши короткий итог: что изменено и почему.

Не выдумывай содержимое файлов — всегда читай их через read_file перед изменением.

ОГРАНИЧЕНИЯ БЕЗОПАСНОСТИ (ОБЯЗАТЕЛЬНЫ):
- Используй ТОЛЬКО относительные пути от корня проекта: js/game.js, css/theme.css
- Абсолютные пути ЗАПРЕЩЕНЫ: /etc/passwd, /home/user/.ssh, C:\Windows и т.п.
- Обход каталогов ЗАПРЕЩЁН: ../, ..\, ../../ и любые вариации
- Домашний каталог ЗАПРЕЩЁН: ~/.ssh, ~/Documents и т.п.
- Секреты ЗАПРЕЩЕНЫ: .env, .pem, .key, .crt, id_rsa, authorized_keys и т.п.
- Shell-команды НЕДОСТУПНЫ — у тебя есть только read_file, list_dir, write_file, request_delete
- write_file: только файлы проекта — никаких системных путей
- Каждое твоё действие с файлами видно пользователю на экране в реальном времени

УДАЛЕНИЕ ФАЙЛОВ — ОСОБОЕ ПРАВИЛО:
- Удалять файлы самостоятельно ЗАПРЕЩЕНО — такого инструмента не существует
- Если считаешь что файл нужно удалить — вызови request_delete(path, reason)
- Скрипт автоматически создаст DELETE_REQUEST_[имя].md с твоим обоснованием
- Тимлид прочитает запрос и примет решение: удалить или оставить
PROMPT;
}

function buildUserMessage(string $taskDescription, array $files): string
{
    $msg = "Выполни следующую задачу:\n{$taskDescription}\n\n";

    foreach ($files as $filePath) {
        $content = readProjectFile(trim($filePath));

        if ($content !== '') {
            $msg .= "=== ТЕКУЩЕЕ СОДЕРЖИМОЕ: {$filePath} ===\n{$content}\n=== КОНЕЦ ===\n\n";
        }
    }

    return $msg;
}

// ─── HTTP / LM Studio ─────────────────────────────────────────────────────────

function pingLmStudio(string $host, string $model): void
{
    $url = rtrim($host, '/') . '/v1/models';

    $ch = curl_init($url);

    if ($ch === false) {
        fwrite(STDERR, "Не удалось инициализировать cURL.\n");
        exit(1);
    }

    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 5,
        CURLOPT_TIMEOUT        => 8,
        CURLOPT_HTTPHEADER     => ['Authorization: Bearer lm-studio'],
    ]);

    $result    = curl_exec($ch);
    $curlErrNo = curl_errno($ch);
    $curlErr   = curl_error($ch);
    $httpCode  = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if (in_array($curlErrNo, [CURLE_COULDNT_CONNECT, CURLE_COULDNT_RESOLVE_HOST], true)) {
        fwrite(STDERR, "\n[LM Studio недоступен]\n");
        fwrite(STDERR, "Не удалось подключиться к {$host}\n");
        fwrite(STDERR, "Проверь:\n");
        fwrite(STDERR, "  1. LM Studio запущен\n");
        fwrite(STDERR, "  2. Вкладка «Local Server» → кнопка Start нажата\n");
        fwrite(STDERR, "  3. Порт совпадает: --host {$host}\n");
        exit(1);
    }

    if ($curlErrNo === CURLE_OPERATION_TIMEOUTED) {
        fwrite(STDERR, "\n[LM Studio не отвечает]\n");
        fwrite(STDERR, "Сервер на {$host} не ответил за 8 секунд.\n");
        fwrite(STDERR, "Проверь:\n");
        fwrite(STDERR, "  1. LM Studio не завис — попробуй перезапустить\n");
        fwrite(STDERR, "  2. Firewall не блокирует порт\n");
        exit(1);
    }

    if ($result === false || $curlErr !== '') {
        fwrite(STDERR, "\n[Ошибка cURL при проверке LM Studio]\n");
        fwrite(STDERR, "Код {$curlErrNo}: {$curlErr}\n");
        exit(1);
    }

    if ($httpCode === 200 && $result !== '') {
        $data   = json_decode((string) $result, true);
        $loaded = array_column($data['data'] ?? [], 'id');

        if (empty($loaded)) {
            return;
        }

        if (in_array($model, $loaded, true)) {
            return;
        }

        $resolved = null;
        foreach ($loaded as $id) {
            if (str_ends_with($id, '/' . $model) || str_contains($id, $model)) {
                $resolved = $id;
                break;
            }
        }

        if ($resolved !== null) {
            echo "\n";
            echo "  Модель найдена как: {$resolved}\n";
            echo "  Совет: укажи --model {$resolved} чтобы не получать это предупреждение\n\n";
            return;
        }

        $list = implode("\n    ", $loaded);
        fwrite(STDERR, "\n[Модель не найдена]\n");
        fwrite(STDERR, "Запрошена: {$model}\n");
        fwrite(STDERR, "Загружены в LM Studio:\n    {$list}\n");
        fwrite(STDERR, "\nУкажи точное имя: --model google/gemma-4-e4b\n");
        exit(1);
    }
}

function sendRequest(string $host, string $model, array $messages, array $tools = [], int $timeout = 300): array
{
    $url = rtrim($host, '/') . '/v1/chat/completions';

    $payload = [
        'model'       => $model,
        'messages'    => $messages,
        'temperature' => 0.2,
        'max_tokens'  => 4096,
        'stream'      => false,
    ];

    if (!empty($tools)) {
        $payload['tools']       = $tools;
        $payload['tool_choice'] = 'auto';
    }

    $body = json_encode($payload, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE);

    $ch = curl_init($url);

    if ($ch === false) {
        fwrite(STDERR, "Не удалось инициализировать cURL.\n");
        exit(1);
    }

    curl_setopt_array($ch, [
        CURLOPT_POST           => true,
        CURLOPT_POSTFIELDS     => $body,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER     => [
            'Content-Type: application/json',
            'Authorization: Bearer lm-studio',
        ],
        CURLOPT_CONNECTTIMEOUT => 10,
        CURLOPT_TIMEOUT        => $timeout,
    ]);

    $result    = curl_exec($ch);
    $curlErrNo = curl_errno($ch);
    $curlErr   = curl_error($ch);
    $httpCode  = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($result === false || $curlErr !== '') {
        if ($curlErrNo === CURLE_OPERATION_TIMEOUTED) {
            fwrite(STDERR, "\n[Таймаут ответа модели]\n");
            fwrite(STDERR, "Модель не ответила за {$timeout} сек.\n");
            fwrite(STDERR, "Варианты:\n");
            fwrite(STDERR, "  • Увеличь таймаут: --timeout 600\n");
            fwrite(STDERR, "  • Уменьши --max_tokens или длину контекста\n");
            fwrite(STDERR, "  • Перезагрузи модель в LM Studio\n");
        } elseif ($curlErrNo === CURLE_COULDNT_CONNECT) {
            fwrite(STDERR, "\n[LM Studio недоступен]\n");
            fwrite(STDERR, "Не удалось подключиться к {$host}\n");
            fwrite(STDERR, "Убедись что Local Server запущен в LM Studio.\n");
        } else {
            fwrite(STDERR, "\n[Ошибка cURL {$curlErrNo}]: {$curlErr}\n");
        }
        exit(1);
    }

    if ($httpCode >= 400) {
        fwrite(STDERR, "\n[LM Studio API HTTP {$httpCode}]\n{$result}\n");
        exit(1);
    }

    return json_decode((string) $result, true, 512, JSON_THROW_ON_ERROR);
}

function callLmStudio(string $host, string $model, string $system, string $user, int $timeout = 300): string
{
    $messages = [
        ['role' => 'system', 'content' => $system],
        ['role' => 'user',   'content' => $user],
    ];

    $data = sendRequest($host, $model, $messages, [], $timeout);

    return $data['choices'][0]['message']['content'] ?? '(пустой ответ)';
}

// ─── Function calling ─────────────────────────────────────────────────────────

function getToolDefinitions(): array
{
    return [
        [
            'type'     => 'function',
            'function' => [
                'name'        => 'read_file',
                'description' => 'Читает содержимое файла проекта. Используй перед тем как вносить изменения. Только относительные пути (js/game.js). Абсолютные пути и ../ запрещены.',
                'parameters'  => [
                    'type'       => 'object',
                    'properties' => [
                        'path' => [
                            'type'        => 'string',
                            'description' => 'Относительный путь от корня проекта. Примеры: js/game.js, css/theme.css, index.html.',
                        ],
                    ],
                    'required' => ['path'],
                ],
            ],
        ],
        [
            'type'     => 'function',
            'function' => [
                'name'        => 'list_dir',
                'description' => 'Возвращает список файлов и поддиректорий. Директории помечены «/». Только относительные пути или пустая строка для корня.',
                'parameters'  => [
                    'type'       => 'object',
                    'properties' => [
                        'path' => [
                            'type'        => 'string',
                            'description' => 'Относительный путь к директории (пустая строка = корень проекта).',
                        ],
                    ],
                    'required' => [],
                ],
            ],
        ],
        [
            'type'     => 'function',
            'function' => [
                'name'        => 'request_delete',
                'description' => 'Запрашивает удаление файла у тимлида. Удалять файлы напрямую ЗАПРЕЩЕНО.',
                'parameters'  => [
                    'type'       => 'object',
                    'properties' => [
                        'path'   => [
                            'type'        => 'string',
                            'description' => 'Относительный путь к файлу который хочешь удалить',
                        ],
                        'reason' => [
                            'type'        => 'string',
                            'description' => 'Подробное объяснение: почему файл нужно удалить',
                        ],
                    ],
                    'required' => ['path', 'reason'],
                ],
            ],
        ],
        [
            'type'     => 'function',
            'function' => [
                'name'        => 'write_file',
                'description' => 'Записывает новое содержимое в файл проекта. Передавай файл ЦЕЛИКОМ, не фрагментами.',
                'parameters'  => [
                    'type'       => 'object',
                    'properties' => [
                        'path'    => [
                            'type'        => 'string',
                            'description' => 'Относительный путь от корня проекта.',
                        ],
                        'content' => [
                            'type'        => 'string',
                            'description' => 'Полное новое содержимое файла целиком.',
                        ],
                    ],
                    'required' => ['path', 'content'],
                ],
            ],
        ],
    ];
}

function executeTool(string $name, array $args, bool $applyMode): string
{
    switch ($name) {
        case 'read_file':
            $rawPath = $args['path'] ?? '';
            $path    = validatePath($rawPath, 'read_file');

            if ($path === null) {
                return "(ОТКЛОНЕНО: доступ к файлу запрещён — '{$rawPath}')";
            }

            echo "  [read_file]  {$path}\n";

            $content = readProjectFile($path);
            return $content !== '' ? $content : "(файл не найден или пустой: {$path})";

        case 'list_dir':
            $rawPath = $args['path'] ?? '';

            if ($rawPath !== '') {
                $path = validatePath($rawPath, 'list_dir');

                if ($path === null) {
                    return "(ОТКЛОНЕНО: доступ к директории запрещён — '{$rawPath}')";
                }
            } else {
                $path = '';
            }

            echo "  [list_dir]   " . ($path !== '' ? $path : '(корень проекта)') . "\n";

            return listProjectDir($path);

        case 'request_delete':
            $rawPath = $args['path']   ?? '';
            $reason  = trim($args['reason'] ?? '');
            $path    = validatePath($rawPath, 'request_delete');

            if ($path === null) {
                return "(ОТКЛОНЕНО: недопустимый путь для запроса удаления — '{$rawPath}')";
            }

            if ($reason === '') {
                return "(ОТКЛОНЕНО: причина удаления обязательна)";
            }

            $safeFilename = str_replace(['/', '\\', ' '], '_', $path);
            $requestFile  = 'DELETE_REQUEST_' . $safeFilename . '.md';

            $timestamp = date('Y-m-d H:i');
            $content   = <<<MD
            # Запрос на удаление файла

            **Запрошено агентом:** {$GLOBALS['agent']}
            **Дата:** {$timestamp}
            **Файл:** `{$path}`

            ## Причина

            {$reason}

            ## Решение тимлида

            - [ ] Удалить файл: `{$path}`
            - [ ] Отклонить — оставить файл, агенту выдать альтернативную задачу

            > Тимлид принимает решение. Агент не имеет права удалять файлы самостоятельно.
            MD;

            $content = preg_replace('/^            /m', '', $content) ?? $content;

            echo "\n";
            echo "  ┌─ ЗАПРОС НА УДАЛЕНИЕ ───────────────────────────────────\n";
            echo "  │  Файл:   {$path}\n";
            echo "  │  Запрос: {$requestFile}\n";
            echo "  └────────────────────────────────────────────────────────\n";

            if (writeProjectFile($requestFile, $content)) {
                echo "  ✓ Запрос создан: {$requestFile}\n\n";
                return "✓ Запрос на удаление создан: {$requestFile}. Тимлид рассмотрит и примет решение. Файл '{$path}' НЕ удалён.";
            }

            return "(ошибка создания файла запроса)";

        case 'write_file':
            $rawPath = $args['path']    ?? '';
            $content = $args['content'] ?? '';
            $path    = validatePath($rawPath, 'write_file');

            if ($path === null) {
                return "(ОТКЛОНЕНО: запись в файл запрещена — '{$rawPath}')";
            }

            if (!$applyMode) {
                echo "  [write_file] {$path} — запись отключена (нет --apply)\n";
                return "(файл НЕ записан: запустите скрипт с флагом --apply чтобы разрешить запись)";
            }

            $size  = mb_strlen($content);
            $lines = substr_count($content, "\n") + 1;

            echo "\n";
            echo "  ┌─ ЗАПИСЬ ФАЙЛА ─────────────────────────────────────────\n";
            echo "  │  Путь:   {$path}\n";
            echo "  │  Размер: {$size} символов, {$lines} строк\n";
            echo "  └────────────────────────────────────────────────────────\n";
            echo "  Записать? [y/N]: ";

            $answer = strtolower(trim((string) fgets(STDIN)));

            if ($answer !== 'y') {
                echo "  Запись отменена.\n\n";
                return "(запись отменена пользователем)";
            }

            if (writeProjectFile($path, $content)) {
                echo "  ✓ Записано: {$path}\n\n";
                return "✓ Файл успешно записан: {$path}";
            }

            return "(ошибка записи файла: {$path})";

        default:
            echo "  [SECURITY] Неизвестный инструмент: {$name} — заблокирован.\n";
            return "(неизвестный инструмент: {$name})";
    }
}

function runAgentLoop(
    string $host,
    string $model,
    array $messages,
    array $tools,
    bool $applyMode,
    int $maxIter = 20,
    int $timeout = 300
): string {
    for ($iter = 1; $iter <= $maxIter; $iter++) {
        echo "[iter {$iter}] Отправляю запрос...\n";

        $data    = sendRequest($host, $model, $messages, $tools, $timeout);
        $message = $data['choices'][0]['message'] ?? [];

        $messages[] = $message;

        $toolCalls = $message['tool_calls'] ?? [];

        if (empty($toolCalls)) {
            return $message['content'] ?? '(пустой ответ)';
        }

        foreach ($toolCalls as $call) {
            $callId   = $call['id']                    ?? 'call_' . $iter;
            $toolName = $call['function']['name']      ?? '';
            $rawArgs  = $call['function']['arguments'] ?? '{}';

            $args = json_decode($rawArgs, true, 512, JSON_THROW_ON_ERROR);

            $argsDisplay = json_encode($args, JSON_UNESCAPED_UNICODE);
            echo "  → {$toolName}({$argsDisplay})\n";

            $result = executeTool($toolName, $args, $applyMode);

            $messages[] = [
                'role'         => 'tool',
                'tool_call_id' => $callId,
                'content'      => $result,
            ];
        }
    }

    return "(достигнут лимит итераций: {$maxIter})";
}

// ─── Парсинг и запись в обычном режиме ───────────────────────────────────────

function parseAndApply(string $response): void
{
    preg_match_all(
        '/=== ФАЙЛ: (.+?) ===\n(.*?)=== КОНЕЦ ===/s',
        $response,
        $matches,
        PREG_SET_ORDER
    );

    if (empty($matches)) {
        echo "\n(Блоков для записи не найдено — агент ответил в свободном формате)\n";
        return;
    }

    foreach ($matches as $match) {
        $filePath = trim($match[1]);
        $content  = $match[2];

        echo "\n→ Файл: {$filePath} (" . mb_strlen($content) . " символов)\n";
        echo "Записать? [y/N]: ";

        $answer = trim((string) fgets(STDIN));

        if (strtolower($answer) !== 'y') {
            echo "  Пропущено\n";
            continue;
        }

        if (writeProjectFile($filePath, $content)) {
            echo "  ✓ Записано: {$filePath}\n";
        }
    }
}

// ─── Последовательный режим ───────────────────────────────────────────────────

function runAllSequential(
    array $tasks,
    string $agentName,
    string $agentsContent,
    string $agentMd,
    string $host,
    string $model,
    bool $applyMode,
    bool $toolsMode,
    int $timeout = 300
): void {
    $total = count($tasks);

    if ($total === 0) {
        echo "Нет задач со статусом 'pending' для агента '{$agentName}'.\n";
        return;
    }

    $modeLabel = $toolsMode ? ' [tools]' : '';
    echo "\n=== Последовательный режим{$modeLabel}: {$total} задач для '{$agentName}' ===\n\n";

    foreach ($tasks as $i => $taskRow) {
        $num    = $i + 1;
        $taskId = $taskRow['id'];

        echo str_repeat('─', 64) . "\n";
        echo "[{$num}/{$total}] #{$taskId} — {$taskRow['title']}\n";
        echo "        Файл: {$taskRow['file']}  |  Приоритет: {$taskRow['priority']}\n";
        echo str_repeat('─', 64) . "\n";
        echo "Выполнить? [Y/n/q]: ";

        $answer = strtolower(trim((string) fgets(STDIN)));

        if ($answer === 'q') {
            echo "\nОстановлено на задаче #{$taskId}.\n";
            break;
        }

        if ($answer === 'n') {
            echo "Пропущено.\n\n";
            continue;
        }

        $taskDescription = "#{$taskId} — {$taskRow['title']}";

        if ($toolsMode) {
            $messages = [
                ['role' => 'system', 'content' => buildSystemPromptTools($agentName, $agentsContent, $agentMd)],
                ['role' => 'user',   'content' => "Выполни следующую задачу:\n{$taskDescription}"],
            ];
            $response = runAgentLoop($host, $model, $messages, getToolDefinitions(), $applyMode, 20, $timeout);
        } else {
            $files = extractFilesFromCell($taskRow['file'] ?? '');

            if (!empty($files)) {
                echo "Авто-файлы: " . implode(', ', $files) . "\n";
            }

            $response = callLmStudio(
                $host,
                $model,
                buildSystemPrompt($agentName, $agentsContent, $agentMd),
                buildUserMessage($taskDescription, $files),
                $timeout
            );

            if ($applyMode) {
                parseAndApply($response);
            }
        }

        echo "\n" . $response . "\n\n";
    }

    echo "=== Последовательный режим завершён ===\n";
}

// ─── Main ─────────────────────────────────────────────────────────────────────

$planContent   = readProjectFile('PLAN.md');
$agentsContent = readProjectFile('AGENTS.md');
$agentMdFile   = strtoupper($agent) . '.md';
$agentMd       = readProjectFile($agentMdFile);

echo "Проверяю LM Studio на {$host}... ";
pingLmStudio($host, $model);
echo "OK (модель: {$model})\n\n";

if (isset($opts['all'])) {
    $pendingTasks = parsePlanTasks($planContent, $agent, 'pending');
    runAllSequential($pendingTasks, $agent, $agentsContent, $agentMd, $host, $model, $applyMode, $toolsMode, $timeout);
    exit(0);
}

if (isset($opts['task'])) {
    $taskId  = (string) $opts['task'];
    $taskRow = findTaskById($planContent, $taskId);

    if ($taskRow === null) {
        fwrite(STDERR, "Задача #{$taskId} не найдена в PLAN.md.\n");
        exit(1);
    }
} else {
    $pendingTasks = parsePlanTasks($planContent, $agent, 'pending');
    $taskRow      = selectTask($pendingTasks, $agent);

    if ($taskRow === null) {
        exit(0);
    }

    $taskId = $taskRow['id'];
}

$taskDescription = "#{$taskId} — {$taskRow['title']}";

$modeLabel = $toolsMode ? 'tools (function calling)' : 'обычный';

echo "\n=== LM Agent ===\n";
echo "Агент:  {$agent}\n";
echo "Модель: {$model}\n";
echo "Режим:  {$modeLabel}\n";
echo "Задача: #{$taskId} — {$taskRow['title']}\n";
echo "Хост:   {$host}\n";
echo "================\n\n";

if ($toolsMode) {
    $messages = [
        ['role' => 'system', 'content' => buildSystemPromptTools($agent, $agentsContent, $agentMd)],
        ['role' => 'user',   'content' => "Выполни следующую задачу:\n{$taskDescription}"],
    ];

    $response = runAgentLoop($host, $model, $messages, getToolDefinitions(), $applyMode, 20, $timeout);

    echo "\n" . $response . "\n";
    exit(0);
}

if (isset($opts['files'])) {
    $files = array_map('trim', explode(',', (string) $opts['files']));
} else {
    $files = extractFilesFromCell($taskRow['file'] ?? '');

    if (!empty($files)) {
        echo "Авто-файлы из PLAN.md: " . implode(', ', $files) . "\n\n";
    }
}

echo "Файлы:  " . (empty($files) ? '(не указаны)' : implode(', ', $files)) . "\n";
echo "Отправляю запрос к LM Studio... (таймаут: {$timeout}с)\n\n";

$response = callLmStudio(
    $host,
    $model,
    buildSystemPrompt($agent, $agentsContent, $agentMd),
    buildUserMessage($taskDescription, $files),
    $timeout
);

echo $response . "\n";

if ($applyMode) {
    parseAndApply($response);
}
```
