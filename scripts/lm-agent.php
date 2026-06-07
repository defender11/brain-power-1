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
  --model   Модель LM Studio (по умолчанию: gemma-4-e4b)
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

/**
 * Читает файл проекта относительно PROJECT_ROOT.
 *
 * @param  string $relativePath  Путь относительно корня проекта.
 * @return string                Содержимое или пустая строка если не найден.
 */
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

/**
 * Записывает содержимое в файл проекта, создавая директории при необходимости.
 *
 * @param  string $relativePath  Путь относительно корня проекта.
 * @param  string $content       Новое содержимое файла.
 * @return bool                  true при успехе.
 */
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

/**
 * Возвращает список файлов и директорий в указанной папке проекта.
 *
 * @param  string $relativePath  Путь к директории (пустая строка = корень проекта).
 * @return string                Список записей через \n, директории помечены «/».
 */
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

/**
 * Нормализует путь без обращения к filesystem (realpath требует существования файла).
 *
 * @param  string $path  Абсолютный путь для нормализации.
 * @return string        Нормализованный путь без . и ..
 */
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

/**
 * Проверяет что путь безопасен для использования моделью.
 *
 * Правила:
 * - Только относительные пути (без ведущего /)
 * - Нет обхода каталогов (../)
 * - Результирующий путь должен быть внутри PROJECT_ROOT
 * - Нет заблокированных расширений и имён файлов
 * - Нет обращения к домашнему каталогу (~)
 *
 * @param  string $path     Путь от модели (относительный).
 * @param  string $context  Описание контекста для сообщения об ошибке (read/write/list).
 * @return string|null      Валидный относительный путь или null если заблокирован.
 */
function validatePath(string $path, string $context = 'read'): ?string
{
    $path = trim($path);

    if ($path === '') {
        echo "  [SECURITY] {$context}: пустой путь — отклонено.\n";
        return null;
    }

    // Абсолютные пути запрещены
    if (str_starts_with($path, '/') || preg_match('/^[A-Za-z]:/', $path)) {
        echo "  [SECURITY] {$context}: абсолютный путь запрещён — {$path}\n";
        return null;
    }

    // Домашний каталог запрещён
    if (str_starts_with($path, '~')) {
        echo "  [SECURITY] {$context}: обращение к домашнему каталогу запрещено — {$path}\n";
        return null;
    }

    // Явный обход каталогов до нормализации
    if (str_contains($path, '..')) {
        echo "  [SECURITY] {$context}: обход каталога запрещён — {$path}\n";
        return null;
    }

    // Проверяем нормализованный полный путь остаётся внутри PROJECT_ROOT
    $full       = PROJECT_ROOT . '/' . $path;
    $normalized = normalizePath($full);
    $root       = normalizePath(PROJECT_ROOT);

    if (!str_starts_with($normalized . '/', $root . '/')) {
        echo "  [SECURITY] {$context}: путь выходит за пределы проекта — {$path}\n";
        return null;
    }

    // Заблокированные расширения
    $ext = strtolower(pathinfo($path, PATHINFO_EXTENSION));
    if (in_array($ext, BLOCKED_EXTENSIONS, true)) {
        echo "  [SECURITY] {$context}: расширение .{$ext} запрещено — {$path}\n";
        return null;
    }

    // Заблокированные имена файлов
    $basename = basename($path);
    if (in_array($basename, BLOCKED_BASENAMES, true)) {
        echo "  [SECURITY] {$context}: файл запрещён — {$basename}\n";
        return null;
    }

    return $path;
}

// ─── PLAN.md парсинг ──────────────────────────────────────────────────────────

/**
 * Парсит таблицу задач PLAN.md, возвращает задачи для заданного агента.
 *
 * @param  string $planContent  Содержимое PLAN.md.
 * @param  string $agentName    Имя агента (регистронезависимо).
 * @param  string $status       Фильтр по статусу ('pending', 'done', '' = все).
 * @return array<int, array{id: string, title: string, file: string, priority: string, status: string}>
 */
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

/**
 * Находит одну задачу в PLAN.md по номеру (без фильтра по агенту).
 *
 * @param  string $planContent  Содержимое PLAN.md.
 * @param  string $taskId       Номер задачи.
 * @return array{id: string, title: string, file: string, priority: string, status: string}|null
 */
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

/**
 * Показывает интерактивное меню pending-задач, возвращает выбранную.
 *
 * @param  array<int, array{id: string, title: string, file: string, priority: string, status: string}> $tasks
 * @param  string $agentName  Имя агента для вывода.
 * @return array{id: string, title: string, file: string, priority: string, status: string}|null
 */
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

/**
 * Извлекает пути к файлам из ячейки «Файл» таблицы PLAN.md.
 *
 * @param  string $fileCell  Содержимое ячейки «Файл».
 * @return string[]
 */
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

/**
 * Системный промпт для обычного режима (модель отвечает в формате === ФАЙЛ ===).
 *
 * @param  string $agentName      Имя агента.
 * @param  string $agentsContent  Содержимое AGENTS.md.
 * @param  string $agentMd        Содержимое [AGENT].md.
 * @return string
 */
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

/**
 * Системный промпт для агентного режима (модель использует function calling).
 *
 * @param  string $agentName      Имя агента.
 * @param  string $agentsContent  Содержимое AGENTS.md.
 * @param  string $agentMd        Содержимое [AGENT].md.
 * @return string
 */
function buildSystemPromptTools(string $agentName, string $agentsContent, string $agentMd): string
{
    return <<<PROMPT
Ты — AI-разработчик по имени {$agentName} в команде Brain Power.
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
- write_file: только файлы проекта Brain Power — никаких системных путей
- Каждое твоё действие с файлами видно пользователю на экране в реальном времени

УДАЛЕНИЕ ФАЙЛОВ — ОСОБОЕ ПРАВИЛО:
- Удалять файлы самостоятельно ЗАПРЕЩЕНО — такого инструмента не существует
- Если считаешь что файл нужно удалить — вызови request_delete(path, reason)
- Скрипт автоматически создаст DELETE_REQUEST_[имя].md с твоим обоснованием
- Тимлид прочитает запрос и примет решение: удалить или оставить
- Это защита от необратимых ошибок — тимлид всегда последняя инстанция
PROMPT;
}

/**
 * Формирует пользовательское сообщение с описанием задачи и содержимым файлов.
 *
 * @param  string   $taskDescription  Описание задачи.
 * @param  string[] $files            Файлы для включения в контекст (обычный режим).
 * @return string
 */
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

/**
 * Проверяет доступность LM Studio и наличие загруженной модели.
 *
 * Выполняет быстрый запрос к /v1/models (таймаут 8 сек).
 * При любой ошибке выводит конкретную диагностику и завершает процесс.
 *
 * @param  string $host   Базовый URL LM Studio.
 * @param  string $model  Ожидаемое имя модели.
 * @return void
 */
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

    $result   = curl_exec($ch);
    $curlErrNo = curl_errno($ch);
    $curlErr   = curl_error($ch);
    $httpCode  = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    // Сервер недоступен — соединение отклонено или порт не открыт
    if (in_array($curlErrNo, [CURLE_COULDNT_CONNECT, CURLE_COULDNT_RESOLVE_HOST], true)) {
        fwrite(STDERR, "\n[LM Studio недоступен]\n");
        fwrite(STDERR, "Не удалось подключиться к {$host}\n");
        fwrite(STDERR, "Проверь:\n");
        fwrite(STDERR, "  1. LM Studio запущен\n");
        fwrite(STDERR, "  2. Вкладка «Local Server» → кнопка Start нажата\n");
        fwrite(STDERR, "  3. Порт совпадает: --host {$host}\n");
        exit(1);
    }

    // Таймаут при пинге — сервер завис
    if ($curlErrNo === CURLE_OPERATION_TIMEOUTED) {
        fwrite(STDERR, "\n[LM Studio не отвечает]\n");
        fwrite(STDERR, "Сервер на {$host} не ответил за 8 секунд.\n");
        fwrite(STDERR, "Проверь:\n");
        fwrite(STDERR, "  1. LM Studio не завис — попробуй перезапустить\n");
        fwrite(STDERR, "  2. Firewall не блокирует порт\n");
        exit(1);
    }

    // Любая другая cURL-ошибка
    if ($result === false || $curlErr !== '') {
        fwrite(STDERR, "\n[Ошибка cURL при проверке LM Studio]\n");
        fwrite(STDERR, "Код {$curlErrNo}: {$curlErr}\n");
        exit(1);
    }

    // Сервер ответил — проверяем что нужная модель загружена
    if ($httpCode === 200 && $result !== '') {
        $data   = json_decode((string) $result, true);
        $loaded = array_column($data['data'] ?? [], 'id');

        if (empty($loaded)) {
            return; // Список пуст — LM Studio не отдал модели, пропускаем проверку
        }

        // Точное совпадение
        if (in_array($model, $loaded, true)) {
            return;
        }

        // Нечёткое совпадение: "gemma-4-e4b" → "google/gemma-4-e4b"
        // Ищем загруженную модель, которая заканчивается на "/{$model}" или содержит "{$model}"
        $resolved = null;
        foreach ($loaded as $id) {
            if (str_ends_with($id, '/' . $model) || str_contains($id, $model)) {
                $resolved = $id;
                break;
            }
        }

        if ($resolved !== null) {
            // Нашли частичное совпадение — продолжаем, предупреждаем об имени
            echo "\n";
            echo "  Модель найдена как: {$resolved}\n";
            echo "  Совет: укажи --model {$resolved} чтобы не получать это предупреждение\n\n";
            return;
        }

        // Ничего не нашли — выводим список и выходим
        $list = implode("\n    ", $loaded);
        fwrite(STDERR, "\n[Модель не найдена]\n");
        fwrite(STDERR, "Запрошена: {$model}\n");
        fwrite(STDERR, "Загружены в LM Studio:\n    {$list}\n");
        fwrite(STDERR, "\nУкажи точное имя: --model google/gemma-4-e4b\n");
        exit(1);
    }
}

/**
 * Низкоуровневый HTTP-запрос к LM Studio API.
 *
 * @param  string  $host      Базовый URL сервера.
 * @param  string  $model     Идентификатор модели.
 * @param  array   $messages  Массив сообщений в формате OpenAI.
 * @param  array   $tools     Описания инструментов (пусто = без function calling).
 * @param  int     $timeout   Таймаут ожидания ответа в секундах.
 * @return array              Decoded JSON-ответ от API.
 */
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

/**
 * Отправляет одиночный запрос (обычный режим) и возвращает текст ответа.
 *
 * @param  string $host    Базовый URL LM Studio.
 * @param  string $model   Идентификатор модели.
 * @param  string $system  Системный промпт.
 * @param  string $user    Пользовательское сообщение.
 * @return string          Текст ответа модели.
 */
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

/**
 * Возвращает описания инструментов в формате OpenAI tools.
 *
 * @return array
 */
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
                            'description' => 'Относительный путь от корня проекта. Примеры: js/game.js, css/theme.css, index.html. Абсолютные пути и ../ запрещены.',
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
                'description' => 'Возвращает список файлов и поддиректорий. Директории помечены «/». Используй для навигации по проекту. Только относительные пути или пустая строка для корня.',
                'parameters'  => [
                    'type'       => 'object',
                    'properties' => [
                        'path' => [
                            'type'        => 'string',
                            'description' => 'Относительный путь к директории (пустая строка = корень проекта). Примеры: js, css, "" (корень). Абсолютные пути и ../ запрещены.',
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
                'description' => 'Запрашивает удаление файла у тимлида. Удалять файлы напрямую ЗАПРЕЩЕНО. Используй этот инструмент вместо удаления — он создаёт запрос который тимлид рассмотрит.',
                'parameters'  => [
                    'type'       => 'object',
                    'properties' => [
                        'path'   => [
                            'type'        => 'string',
                            'description' => 'Относительный путь к файлу который хочешь удалить',
                        ],
                        'reason' => [
                            'type'        => 'string',
                            'description' => 'Подробное объяснение: почему файл нужно удалить, что сломается если оставить, есть ли альтернатива',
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
                'description' => 'Записывает новое содержимое в файл проекта. Передавай файл ЦЕЛИКОМ, не фрагментами. Требует подтверждения пользователя. Только относительные пути внутри проекта.',
                'parameters'  => [
                    'type'       => 'object',
                    'properties' => [
                        'path'    => [
                            'type'        => 'string',
                            'description' => 'Относительный путь от корня проекта. Примеры: js/game.js, css/theme.css. Абсолютные пути, ../ и секреты (.env, .key, .pem) запрещены.',
                        ],
                        'content' => [
                            'type'        => 'string',
                            'description' => 'Полное новое содержимое файла целиком. Не фрагмент, не diff — весь файл.',
                        ],
                    ],
                    'required' => ['path', 'content'],
                ],
            ],
        ],
    ];
}

/**
 * Выполняет инструмент и возвращает результат для передачи модели.
 *
 * @param  string $name       Имя инструмента (read_file | list_dir | write_file).
 * @param  array  $args       Аргументы вызова.
 * @param  bool   $applyMode  Разрешена ли запись файлов.
 * @return string             Результат для следующего сообщения модели.
 */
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

            // Пустая строка = корень проекта, это разрешено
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

            // Генерируем имя файла запроса: DELETE_REQUEST_js_game.js.md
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

            // Убираем лишние отступы heredoc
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

/**
 * Агентный цикл с function calling.
 *
 * Отправляет сообщения модели, обрабатывает вызовы инструментов и повторяет
 * до тех пор пока модель не вернёт ответ без tool_calls или не достигнут лимит итераций.
 *
 * @param  string $host        Базовый URL LM Studio.
 * @param  string $model       Идентификатор модели.
 * @param  array  $messages    Начальный массив сообщений (system + user).
 * @param  array  $tools       Описания инструментов из getToolDefinitions().
 * @param  bool   $applyMode   Разрешена ли запись файлов.
 * @param  int    $maxIter     Максимальное число итераций цикла.
 * @return string              Финальный текстовый ответ модели.
 */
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

        // Добавляем ответ модели в историю
        $messages[] = $message;

        $toolCalls = $message['tool_calls'] ?? [];

        // Нет tool_calls → модель дала финальный ответ
        if (empty($toolCalls)) {
            return $message['content'] ?? '(пустой ответ)';
        }

        // Выполняем каждый tool call и добавляем результаты в историю
        foreach ($toolCalls as $call) {
            $callId   = $call['id']                    ?? 'call_' . $iter;
            $toolName = $call['function']['name']      ?? '';
            $rawArgs  = $call['function']['arguments'] ?? '{}';

            $args = json_decode($rawArgs, true, 512, JSON_THROW_ON_ERROR);

            // Показываем вызов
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

/**
 * Парсит ответ модели (обычный режим), ищет блоки === ФАЙЛ === и записывает их.
 *
 * @param  string $response  Текст ответа модели.
 * @return void
 */
function parseAndApply(string $response, bool $autoConfirm = false): void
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

        if ($autoConfirm) {
            if (writeProjectFile($filePath, $content)) {
                echo "  ✓ Записано: {$filePath}\n";
            }
            continue;
        }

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

/**
 * Последовательно выполняет все pending-задачи агента из PLAN.md.
 *
 * @param  array  $tasks         Список задач из parsePlanTasks().
 * @param  string $agentName     Имя агента.
 * @param  string $agentsContent Содержимое AGENTS.md.
 * @param  string $agentMd       Содержимое [AGENT].md.
 * @param  string $host          Хост LM Studio.
 * @param  string $model         Имя модели.
 * @param  bool   $applyMode     Разрешена ли запись файлов.
 * @param  bool   $toolsMode     Использовать ли function calling.
 * @return void
 */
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
        }

        echo "\n" . $response . "\n\n";

        if (!$toolsMode && $applyMode) {
            parseAndApply($response, autoConfirm: true);
        }
    }

    echo "=== Последовательный режим завершён ===\n";
}

// ─── Main ─────────────────────────────────────────────────────────────────────

$planContent   = readProjectFile('PLAN.md');
$agentsContent = readProjectFile('AGENTS.md');
$agentMdFile   = strtoupper($agent) . '.md';
$agentMd       = readProjectFile($agentMdFile);

// ─── Проверка доступности LM Studio ──────────────────────────────────────────

echo "Проверяю LM Studio на {$host}... ";
pingLmStudio($host, $model);
echo "OK (модель: {$model})\n\n";

// ─── Режим --all ──────────────────────────────────────────────────────────────

if (isset($opts['all'])) {
    $pendingTasks = parsePlanTasks($planContent, $agent, 'pending');
    runAllSequential($pendingTasks, $agent, $agentsContent, $agentMd, $host, $model, $applyMode, $toolsMode, $timeout);
    exit(0);
}

// ─── Определяем задачу ────────────────────────────────────────────────────────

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

// ─── Шапка вывода ─────────────────────────────────────────────────────────────

$modeLabel = $toolsMode ? 'tools (function calling)' : 'обычный';

echo "\n=== Brain Power LM Agent ===\n";
echo "Агент:  {$agent}\n";
echo "Модель: {$model}\n";
echo "Режим:  {$modeLabel}\n";
echo "Задача: #{$taskId} — {$taskRow['title']}\n";
echo "Хост:   {$host}\n";
echo "============================\n\n";

// ─── Режим --tools: агентный цикл ────────────────────────────────────────────

if ($toolsMode) {
    $messages = [
        ['role' => 'system', 'content' => buildSystemPromptTools($agent, $agentsContent, $agentMd)],
        ['role' => 'user',   'content' => "Выполни следующую задачу:\n{$taskDescription}"],
    ];

    $response = runAgentLoop($host, $model, $messages, getToolDefinitions(), $applyMode, 20, $timeout);

    echo "\n" . $response . "\n";
    exit(0);
}

// ─── Обычный режим ────────────────────────────────────────────────────────────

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
