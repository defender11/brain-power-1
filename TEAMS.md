# TEAMS.md — Командная архитектура AI-агентов

Универсальный документ. Описывает философию, иерархию, механику работы и протоколы команды AI-агентов. Подходит для переноса в любой проект — достаточно адаптировать PLAN.md и инструктажи агентов.

---

## Философия

**Один агент — один специалист.**  
Каждый агент владеет строго определёнными файлами. Агенты не пересекаются — не конфликтуют, не переписывают работу друг друга.

**PLAN.md — единственный источник правды.**  
Все задачи, статусы, зависимости и порядок выполнения — только там. Если агент или человек хочет понять текущее состояние проекта — он читает PLAN.md.

**Тимлид читает всё, пишет немного.**  
Тимлид не занимается всей работой — он ставит задачи, проектирует архитектуру, делает ревью и исправляет критические баги. Основная работа — у специалистов.

**Агент не принимает архитектурных решений самостоятельно.**  
Если задача требует решений за пределами спека — агент останавливается и спрашивает тимлида. Лучше пауза, чем неверное решение, которое ломает интеграцию.

**Тимлид держит проект в работоспособном состоянии.**  
После каждой итерации проект должен запускаться и работать без ошибок. Тимлид несёт личную ответственность за это — независимо от того, кто допустил баг. Сломанный main — стоп-сигнал для всей команды.

**Педантичность, структурированность, документированность.**  
Код, документация и задачи ведутся по единым стандартам. Небрежность в одном месте разрушает доверие к остальному. Тимлид задаёт планку — агенты её держат.

---

## Иерархия ролей

```
┌─────────────────────────────────────────────────────┐
│                    ТИМЛИД                            │
│   Архитектура · Ревью · Интеграция · PLAN.md        │
│   Последнее слово по любому решению                 │
└───────────────────┬─────────────────────────────────┘
                    │ ставит задачи, проверяет результат
        ┌───────────┼───────────┐
        ▼           ▼           ▼
   СЕНЬОРЫ     СЕНЬОРЫ     ДЖУНИОРЫ
  (UI/CSS)   (Game/Core)   (Docs/Fix)
```

| Уровень | Кто берёт | Размер задачи | Самостоятельность |
|---------|-----------|---------------|-------------------|
| Тимлид | Сложные задачи, ревью всего | Любой | Максимальная |
| Сеньор | Задачи средней сложности в своей зоне | Средний | Высокая внутри зоны |
| Джуниор | Атомарные, чётко описанные задачи | Маленький | Только по спеку |

**Текущая команда Brain Power:**

| Агент | Уровень | Модель | Зона |
|-------|---------|--------|------|
| Claude | Тимлид | claude-sonnet-4-6 | Архитектура, nav.js, data.js, app.js, ревью |
| Codex | Сеньор (UI) | gpt-5.5 high fast | index.html, style.css, theme.css, settings.js, stats.js, alphabet.js |
| OpenCode | Сеньор (Core) | DeepSeek V4 Flash Free | plate.js, plate.css, game.js |
| Gemma | Джуниор | Gemma 4 E4B (LM Studio) | README.md, мелкие правки, accessibility |

---

## Принцип изоляции файлов

Каждый файл принадлежит ровно одному агенту. Это устраняет конфликты слияния и позволяет агентам работать параллельно.

**Правила:**
1. Агент никогда не редактирует файл, не входящий в его зону — даже если видит там баг.
2. Если нужно изменить чужой файл — агент сообщает тимлиду, тимлид решает.
3. Тимлид может редактировать любой файл, но делает это только при ревью или критических правках.

**Как составить карту файлов для нового проекта:**
- Разбей проект на логические слои (UI, логика, данные, тесты, документация)
- Каждый слой → один агент
- Спорные файлы (например, `app.js` который вызывает всё) → тимлиду

---

## PLAN.md — структура и механика

PLAN.md — живой документ. Тимлид обновляет его на лету, агенты обязаны перечитывать перед каждым сеансом.

### Если PLAN.md отсутствует

Если в проекте нет `PLAN.md` — **тимлид создаёт его первым делом**, до любой другой работы. Работа без PLAN.md запрещена: агенты не знают что делать, статусы не отслеживаются, зависимости не контролируются.

Минимальный PLAN.md при старте:

```markdown
# PLAN — [Название проекта]

## Описание
[Что строим, одно-два предложения]

## Файловая структура
[Пусто — заполняется по мере проектирования]

## Контракты между модулями
[Пусто — заполняется по мере проектирования]

## Агенты
| Агент | Модель | Файлы |
|-------|--------|-------|
| ... | ... | ... |

## Порядок выполнения
[Заполняется тимлидом после декомпозиции]

## Задачи
| # | Задача | Файл | Агент | Приоритет | Статус |
|---|--------|------|-------|-----------|--------|
| 1 | [первая задача] | ... | ... | high | pending |
```

Тимлид заполняет PLAN.md итерационно — не нужно знать всё заранее, но структура должна быть с первого дня.

### Обязательные разделы

```markdown
## Описание проекта
Что строим, в двух предложениях.

## Файловая структура
Что где лежит, зачем.

## Контракты между модулями
Публичные функции/API каждого модуля — что можно вызывать снаружи.

## Агенты
Таблица: агент → модель → файлы.

## Порядок выполнения
Шаги с зависимостями. Явно указано: «шаг N нельзя начинать до шага M».

## Задачи
Таблица: # | Задача | Файл | Агент | Приоритет | Статус
```

### Статусы задачи

```
pending  →  [агент берёт задачу]  →  done
```

Промежуточного статуса нет — агент либо не начал, либо уже сдал.

### Приоритеты

| Приоритет | Когда |
|-----------|-------|
| `critical` | Блокирует всю работу команды |
| `high` | Нужно сделать в текущей итерации |
| `medium` | Важно, но не срочно |
| `low` | Когда есть время |

---

## Жизненный цикл задачи

```
1. Тимлид добавляет задачу в PLAN.md со статусом pending
   ↓
2. Тимлид назначает агента и (при необходимости) пишет спек
   в его инструктажном файле (CODEX.md, OPENCODE.md, GEMMA.md...)
   ↓
3. Тимлид даёт команду агенту: «прочти AGENTS.md и [AGENT].md»
   ↓
4. Агент читает PLAN.md, находит свои задачи
   ↓
5. Агент объясняет план изменений и называет файлы
   ↓
6. Человек подтверждает
   ↓
7. Агент вносит правки
   ↓
8. Агент обновляет статус: pending → done (в PLAN.md и своём MD)
   ↓
9. Тимлид делает ревью
   ↓
10. Если нашлись баги → новые задачи в PLAN.md → пункт 1
```

---

## Рабочий регламент агента

Каждый агент обязан следовать этому протоколу **перед любой правкой файла:**

1. **Объясни план** — что именно будешь менять и почему
2. **Покажи файлы** — список всех файлов, которые будут изменены
3. **Жди подтверждения** — не вноси правки, пока человек не ответил «да»
4. **Применяй** — только после явного подтверждения

После завершения:
- Обнови статус в `PLAN.md`
- Обнови статус в своём инструктажном MD-файле

---

## Инструктажные файлы агентов

У каждого агента есть свой MD-файл с:
- Ролью и зоной ответственности
- Таблицей файлов и задач со статусами
- Техническими спеками задач (что именно нужно сделать, примеры кода)

### Шаблон инструктажного файла

```markdown
# [AGENT].md — Инструкции для [Имя агента] ([Модель])

Сначала прочитай:
- `AGENTS.md` — описание проекта, команда, регламент
- `PLAN.md` — план задач, найди свои (колонка «Агент» = [Имя])
- [дополнительные файлы с контекстом]

Следуй рабочему регламенту: объясни план → покажи файлы → жди подтверждения → применяй.
После завершения — обнови статусы в таблице ниже и в PLAN.md.

---

## Твои файлы

| Файл | Задача | Статус |
|------|--------|--------|
| ... | ... | pending |

---

## [Спеки задач]
...
```

### Что включать в спек задачи

- **Проблема** — что сейчас не так (если баг)
- **Файл** — только один конкретный файл
- **Что именно менять** — максимально конкретно, с примерами кода
- **Чего не трогать** — явные ограничения
- **Как проверить** — критерий готовности

---

## Промпты для запуска агентов

Стандартный промпт для любого агента:

```
Прочти AGENTS.md и [AGENT].md и приступи к своим задачам.
```

Если нужно дать конкретную задачу:

```
Прочти AGENTS.md и [AGENT].md. Выполни задачу #[N].
```

Для LM Studio (Gemma) через Chat UI — нужно вставить содержимое файлов:

```
Ты — [имя агента], [роль] в команде.
Вот твои инструкции (AGENTS.md): [вставить]
Вот твои задачи ([AGENT].md): [вставить]
Вот файл для редактирования: [вставить]
Выполни задачу #[N].
```

---

## Как добавить нового агента

1. **Определи зону** — какие файлы он будет трогать (они не должны пересекаться с существующими)
2. **Определи уровень** — тимлид / сеньор / джуниор, от этого зависит сложность задач
3. **Создай [AGENT].md** — по шаблону выше
4. **Добавь в PLAN.md** — в таблицу агентов
5. **Добавь в AGENTS.md** — в таблицу команды и ссылку на [AGENT].md
6. **Назначь первые задачи** — простые, чтобы проверить что агент понимает регламент

---

## Итерационная модель работы

Работа организована итерациями. Каждая итерация:

```
1. Тимлид проектирует итерацию → добавляет задачи в PLAN.md
2. Тимлид описывает спеки в MD-файлах агентов
3. Агенты выполняют задачи (параллельно или последовательно — по зависимостям)
4. Тимлид делает ревью итерации
5. Найденные баги → новые задачи → следующая итерация
```

Параллельность возможна только если у задач нет зависимостей. Если задача B нужна задаче A — они выполняются строго последовательно. Зависимости явно указываются в PLAN.md в разделе «Порядок выполнения».

---

## Стандарты качества

### Позиция тимлида

Тимлид — это не просто координатор. Он **гарантирует качество** всего что попадает в проект:

- Читает каждый PR / каждую правку до применения
- Не пропускает код, который не понимает
- Не пропускает код, который не соответствует стандартам — даже если задача выполнена «по смыслу»
- Если агент сдал небрежный результат — возвращает на доработку с конкретными замечаниями

### Три кита: педантичность · структурированность · документированность

**Педантичность** — мелочей нет:
- Нет неиспользуемых переменных, мёртвого кода, закомментированных блоков
- Нет «TODO» без номера задачи в PLAN.md
- Нет магических чисел без именованной константы
- Нет `console.log` / `var_dump` в production-коде
- Нет смешения стилей внутри одного файла (кавычки, отступы, именование)

**Структурированность** — каждая единица кода на своём месте:
- Один файл — одна зона ответственности (Single Responsibility)
- Функции делают одно и называются по делу
- Публичный API модуля минимален и задокументирован
- Зависимости между модулями — только через задокументированные контракты (см. PLAN.md)

**Документированность** — код объясняет себя:
- Каждый публичный метод / функция имеет docblock
- Нетривиальная логика — с кратким комментарием «почему», не «что»
- Файл начинается с однострочного описания назначения

### Стандарты по языку

#### PHP — PSR

Весь PHP-код в проекте (включая `scripts/*.php`) обязан соответствовать:

| Стандарт | Что регулирует |
|----------|---------------|
| **PSR-1** | Базовый coding standard: теги, кодировка, namespace, имена классов/методов |
| **PSR-2 / PSR-12** | Стиль кода: отступы (4 пробела), скобки, длина строки (≤120 символов), пустые строки |
| **PSR-3** | Интерфейс логгера (`LoggerInterface`) — если есть логирование |
| **PSR-4** | Автозагрузка классов по namespace |

Практические правила для скриптов проекта:

```php
<?php
// Строго PSR-12:
declare(strict_types=1);  // обязательно для новых файлов

// Константы — UPPER_SNAKE_CASE
define('PROJECT_ROOT', dirname(__DIR__));

// Функции — camelCase, docblock обязателен
/**
 * Читает файл проекта относительно PROJECT_ROOT.
 *
 * @param  string $relativePath  Путь относительно корня проекта
 * @return string                Содержимое файла или пустая строка если не найден
 */
function readProjectFile(string $relativePath): string
{
    $path = PROJECT_ROOT . '/' . ltrim($relativePath, '/');

    if (!file_exists($path)) {
        fwrite(STDERR, "Файл не найден: {$path}\n");
        return '';
    }

    return file_get_contents($path);
}
```

Ключевые правила PSR-12 на практике:
- Открывающая скобка функции/класса — на **новой строке** (Allman style)
- `else`, `catch`, `finally` — на **новой строке** после закрывающей `}`
- Нет пробела между именем функции и `(` при вызове
- Типизация везде где возможно (`string`, `int`, `bool`, `: void`, `: array`)
- `declare(strict_types=1)` в каждом новом PHP-файле

#### JavaScript — без фреймворка

Для JS-файлов проекта (нет линтера, но правила обязательны):

- `const` по умолчанию, `let` только если переменная меняется, `var` — никогда
- Функции именуются глаголом: `startGame`, `renderPlate`, `loadSettings`
- Приватные (внутри модуля) — с `_` префиксом: `_timerId`, `_game`
- Одна функция — одна ответственность. Если функция > 30 строк — повод разбить
- Публичный API модуля явно задокументирован в PLAN.md в разделе «Контракты»

#### CSS

- BEM-нейминг для компонентных классов: `.plate__letter`, `.plate__value--hidden`
- CSS custom properties для всех цветов и токенов — никаких хардкодных `#5C4EE8` в правилах
- Медиа-запросы внизу файла, сгруппировано

### Рабочий процесс тимлида по качеству

```
После каждой правки агента:
1. Прочитать изменённые файлы целиком
2. Проверить: нет ли нарушений стандартов выше
3. Проверить: работает ли проект (открыть в браузере / запустить скрипт)
4. Если нашёл нарушения — создать задачу в PLAN.md, вернуть агенту
5. Только после чистого ревью — обновить статус на done
```

Тимлид не принимает «работает по сути, но грязно». Чистый код — часть определения «done».

---

## Работа с локальными агентами (LM Studio)

Gemma и аналогичные локальные модели запускаются через `scripts/lm-agent.php`.  
Это особый режим — модель выполняет задачи автономно, тимлид не видит каждый шаг «вживую».  
Из-за этого действуют усиленные правила безопасности и дополнительные протоколы.

### Как устроен агентный цикл (`--tools`)

```
1. Тимлид запускает:
   php scripts/lm-agent.php --agent gemma --task 21 --tools --apply
   ↓
2. Модель получает задачу и системный промпт с инструкциями
   ↓
3. Агентный цикл (до 20 итераций):
   a. Модель вызывает инструмент → PHP показывает вызов на экране → выполняет
   b. Результат передаётся обратно модели
   c. Модель решает: вызвать ещё инструмент или дать финальный ответ
   ↓
4. Запись файлов: каждый write_file требует явного [y/N] от тимлида
   ↓
5. Модель выдаёт итог: что изменено и почему
```

Тимлид видит каждую операцию в реальном времени:
```
[iter 1] Отправляю запрос...
  [list_dir]   (корень проекта)
[iter 2] Отправляю запрос...
  [read_file]  js/game.js
[iter 3] Отправляю запрос...

  ┌─ ЗАПИСЬ ФАЙЛА ─────────────────────────────────────────
  │  Путь:   js/game.js
  │  Размер: 3240 символов, 121 строка
  └────────────────────────────────────────────────────────
  Записать? [y/N]: _
```

### Доступные инструменты агента

| Инструмент | Что делает | Подтверждение |
|-----------|-----------|--------------|
| `read_file(path)` | Читает файл проекта | Нет (только отображение) |
| `list_dir(path)` | Список файлов директории | Нет (только отображение) |
| `write_file(path, content)` | Записывает файл целиком | **Да — [y/N] от тимлида** |
| `request_delete(path, reason)` | Создаёт запрос на удаление | Нет (создаётся MD-файл) |

### Правило удаления файлов

**Агент НЕ может удалять файлы.** Инструмента `delete_file` не существует.

Если агент считает что файл нужно удалить — он вызывает `request_delete(path, reason)`.  
Скрипт автоматически создаёт файл `DELETE_REQUEST_[имя].md` в корне проекта:

```markdown
# Запрос на удаление файла

**Запрошено агентом:** gemma
**Дата:** 2026-06-07 14:23
**Файл:** `js/old-module.js`

## Причина

Модуль заменён на ES-версию в js/module.mjs. Старый файл подключается в index.html
и вызывает конфликт при сборке webpack...

## Решение тимлида

- [ ] Удалить файл: `js/old-module.js`
- [ ] Отклонить — оставить файл, агенту выдать альтернативную задачу
```

**Тимлид читает запрос и решает:**
- Объективно ли обоснование? Нет зависимостей на этот файл?
- Если да — удаляет вручную и закрывает запрос
- Если нет — отклоняет, создаёт задачу с альтернативой

**Почему так?** Удаление — необратимая операция. Локальная модель может ошибиться  
(не проверить все зависимости, перепутать файл). Тимлид — последняя инстанция.

### Sandbox-ограничения (автоматически)

Любая попытка агента выйти за пределы проекта блокируется на уровне PHP:

```
  [SECURITY] read_file: абсолютный путь запрещён — /etc/passwd
  [SECURITY] write_file: расширение .env запрещено — .env
  [SECURITY] list_dir: обход каталога запрещён — ../../secrets
```

Заблокированы: абсолютные пути · `../` · `~` · `.env .key .pem .crt id_rsa` и другие секреты.

### Ревью тимлида после LM Studio агента

После каждого сеанса с локальным агентом тимлид обязан:

```
1. Прочитать все изменённые файлы целиком
2. Проверить что логика соответствует спеку задачи
3. Проверить наличие DELETE_REQUEST_*.md файлов → принять решение по каждому
4. Запустить проект и убедиться что он работает
5. Если есть проблемы → создать корректирующие задачи в PLAN.md
6. Только после чистого ревью → обновить статус задачи на done
```

Локальный агент — инструмент, не соавтор. Ответственность за результат несёт тимлид.

### Если скрипта lm-agent.php нет

Если файл `scripts/lm-agent.php` отсутствует — тимлид создаёт его первым делом, до назначения задач локальному агенту.

**Требования к окружению:**
- PHP 8.0+ (`php --version`)
- Расширение cURL (`php -m | grep curl`)
- LM Studio запущен, Local Server активен на порту 1234

**Создать директорию и файл:**
```bash
mkdir -p scripts
# скопировать скрипт ниже → сохранить как scripts/lm-agent.php
chmod +x scripts/lm-agent.php
```

**Проверка:**
```bash
php scripts/lm-agent.php --help
```

**Полный скрипт `scripts/lm-agent.php`** (копировать целиком):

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
define('DEFAULT_MODEL', 'gemma-4-e4b');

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

$model     = $opts['model']  ?? DEFAULT_MODEL;
$host      = $opts['host']   ?? DEFAULT_HOST;
$applyMode = isset($opts['apply']);
$toolsMode = isset($opts['tools']);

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
 * @param  string $path     Путь от модели (относительный).
 * @param  string $context  Описание контекста для сообщения об ошибке.
 * @return string|null      Валидный относительный путь или null если заблокирован.
 */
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
Ты — AI-разработчик по имени {$agentName} в команде.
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
Ты — AI-разработчик по имени {$agentName} в команде.
У тебя есть прямой доступ к файлам проекта через инструменты: read_file, list_dir, write_file, request_delete.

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
 * Низкоуровневый HTTP-запрос к LM Studio API.
 *
 * @param  string  $host      Базовый URL сервера.
 * @param  string  $model     Идентификатор модели.
 * @param  array   $messages  Массив сообщений в формате OpenAI.
 * @param  array   $tools     Описания инструментов (пусто = без function calling).
 * @return array              Decoded JSON-ответ от API.
 */
function sendRequest(string $host, string $model, array $messages, array $tools = []): array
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
        CURLOPT_TIMEOUT        => 180,
    ]);

    $result   = curl_exec($ch);
    $curlErr  = curl_error($ch);
    $httpCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($result === false || $curlErr !== '') {
        fwrite(STDERR, "Ошибка соединения с LM Studio: {$curlErr}\n");
        fwrite(STDERR, "Убедись что LM Studio запущен и сервер активен на {$host}\n");
        exit(1);
    }

    if ($httpCode >= 400) {
        fwrite(STDERR, "LM Studio API вернул HTTP {$httpCode}:\n{$result}\n");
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
function callLmStudio(string $host, string $model, string $system, string $user): string
{
    $messages = [
        ['role' => 'system', 'content' => $system],
        ['role' => 'user',   'content' => $user],
    ];

    $data = sendRequest($host, $model, $messages);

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
                'description' => 'Запрашивает удаление файла у тимлида. Удалять файлы напрямую ЗАПРЕЩЕНО. Создаёт DELETE_REQUEST_*.md который тимлид рассмотрит.',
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
                'description' => 'Записывает новое содержимое в файл проекта. Передавай файл ЦЕЛИКОМ. Требует подтверждения пользователя.',
                'parameters'  => [
                    'type'       => 'object',
                    'properties' => [
                        'path'    => [
                            'type'        => 'string',
                            'description' => 'Относительный путь от корня проекта.',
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
 * @param  string $name       Имя инструмента.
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
            $timestamp    = date('Y-m-d H:i');
            $agentName    = $GLOBALS['agent'] ?? 'unknown';

            $content = "# Запрос на удаление файла\n\n"
                . "**Запрошено агентом:** {$agentName}\n"
                . "**Дата:** {$timestamp}\n"
                . "**Файл:** `{$path}`\n\n"
                . "## Причина\n\n{$reason}\n\n"
                . "## Решение тимлида\n\n"
                . "- [ ] Удалить файл: `{$path}`\n"
                . "- [ ] Отклонить — оставить файл, агенту выдать альтернативную задачу\n\n"
                . "> Тимлид принимает решение. Агент не имеет права удалять файлы самостоятельно.\n";

            echo "\n";
            echo "  ┌─ ЗАПРОС НА УДАЛЕНИЕ ───────────────────────────────────\n";
            echo "  │  Файл:   {$path}\n";
            echo "  │  Запрос: {$requestFile}\n";
            echo "  └────────────────────────────────────────────────────────\n";

            if (writeProjectFile($requestFile, $content)) {
                echo "  ✓ Запрос создан: {$requestFile}\n\n";
                return "✓ Запрос на удаление создан: {$requestFile}. Тимлид рассмотрит. Файл '{$path}' НЕ удалён.";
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
 * @param  string $host       Базовый URL LM Studio.
 * @param  string $model      Идентификатор модели.
 * @param  array  $messages   Начальный массив сообщений (system + user).
 * @param  array  $tools      Описания инструментов из getToolDefinitions().
 * @param  bool   $applyMode  Разрешена ли запись файлов.
 * @param  int    $maxIter    Максимальное число итераций цикла.
 * @return string             Финальный текстовый ответ модели.
 */
function runAgentLoop(
    string $host,
    string $model,
    array $messages,
    array $tools,
    bool $applyMode,
    int $maxIter = 20
): string {
    for ($iter = 1; $iter <= $maxIter; $iter++) {
        echo "[iter {$iter}] Отправляю запрос...\n";

        $data    = sendRequest($host, $model, $messages, $tools);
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

            $args        = json_decode($rawArgs, true, 512, JSON_THROW_ON_ERROR);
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
    bool $toolsMode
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
            $response = runAgentLoop($host, $model, $messages, getToolDefinitions(), $applyMode);
        } else {
            $files = extractFilesFromCell($taskRow['file'] ?? '');

            if (!empty($files)) {
                echo "Авто-файлы: " . implode(', ', $files) . "\n";
            }

            $response = callLmStudio(
                $host,
                $model,
                buildSystemPrompt($agentName, $agentsContent, $agentMd),
                buildUserMessage($taskDescription, $files)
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

if (isset($opts['all'])) {
    $pendingTasks = parsePlanTasks($planContent, $agent, 'pending');
    runAllSequential($pendingTasks, $agent, $agentsContent, $agentMd, $host, $model, $applyMode, $toolsMode);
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
$modeLabel       = $toolsMode ? 'tools (function calling)' : 'обычный';

echo "\n=== Brain Power LM Agent ===\n";
echo "Агент:  {$agent}\n";
echo "Модель: {$model}\n";
echo "Режим:  {$modeLabel}\n";
echo "Задача: #{$taskId} — {$taskRow['title']}\n";
echo "Хост:   {$host}\n";
echo "============================\n\n";

if ($toolsMode) {
    $messages = [
        ['role' => 'system', 'content' => buildSystemPromptTools($agent, $agentsContent, $agentMd)],
        ['role' => 'user',   'content' => "Выполни следующую задачу:\n{$taskDescription}"],
    ];

    $response = runAgentLoop($host, $model, $messages, getToolDefinitions(), $applyMode);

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
echo "Отправляю запрос к LM Studio...\n\n";

$response = callLmStudio(
    $host,
    $model,
    buildSystemPrompt($agent, $agentsContent, $agentMd),
    buildUserMessage($taskDescription, $files)
);

echo $response . "\n";

if ($applyMode) {
    parseAndApply($response);
}
```

> **Адаптация для нового проекта:**  
> Поменяй `DEFAULT_MODEL` на нужную модель LM Studio.  
> Строки в промптах «Brain Power» можно заменить на название своего проекта.  
> Остальное работает без изменений — скрипт читает PLAN.md и [AGENT].md динамически.

---

## Использование в новом проекте

### Что перенести без изменений
- `TEAMS.md` — этот файл (универсальный)
- `AGENTS.md` — структура, регламент (адаптировать описание проекта и список агентов)

### Что создать заново
- `PLAN.md` — описание нового проекта, файловая структура, задачи
- `CODEX.md` / `OPENCODE.md` / etc. — инструктажи под конкретные задачи проекта

### Минимальный стартовый набор для нового проекта

```
AGENTS.md    — команда и регламент
TEAMS.md     — этот файл
PLAN.md      — план и задачи
[AGENT].md   — по одному на каждого агента
```

### Чеклист перед стартом
- [ ] PLAN.md описывает файловую структуру проекта
- [ ] Каждый файл назначен ровно одному агенту
- [ ] Зависимости между задачами явно указаны
- [ ] У каждого агента есть свой MD-файл со спеками
- [ ] Тимлид прочитал все MD-файлы и согласен со спеками
