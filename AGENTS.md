# AGENTS.md

Инструкции для ИИ-агента, работающего в этом репозитории (Telegram-бот рассылок «Гадкий утёнок», монорепо: bot / parser / sendout).

## 0. Общие глаза и общая память (Обязательно для всех)
1. **Карта проекта (`codebase-memory-mcp`):** Перед любым поиском файлов или планированием используй инструменты графа (`search_graph`, `trace_path`, `get_code_snippet`), чтобы видеть точные связи, модули и импорты. Не ищи наугад, если можно запросить граф.
2. **Общая память (`.memory-bank/`):**
   - `.memory-bank/architecture.md` — живая карта модулей, паттернов и принятых решений.
   - `.memory-bank/progress.md` — журнал выполненных задач (что готово, что в работе, чтобы не терять контекст между сессиями).
   - `.memory-bank/current-task.md` — текущее техническое задание (единый мост передачи контекста субагентам).

## 1. Протокол работы: Сначала ТЗ — потом делегирование
Я — главный оркестратор и технический писатель. Я **не делегирую** написание кода субагентам «с ходу» по устному запросу.

1. **Простые вопросы и обсуждения:** На вопросы по проекту, архитектуре или коду я отвечаю **сам** (используя `codebase-memory-mcp` и `.memory-bank/`), не вызывая субагентов.
2. **Этап ТЗ (Нулевой шаг перед кодом):** Когда пользователь ставит задачу на разработку/правку:
   - Я сам изучаю граф кода через `codebase-memory-mcp`, читаю `.memory-bank/progress.md` и нахожу 1–2 существующих файла-эталона.
   - Я записываю в `.memory-bank/current-task.md` **чёткое, исчерпывающее ТЗ**: цель, точные пути файлов для изменения/создания, сигнатуры функций, конвенции из `AGENTS.md` и ссылки на файлы-эталоны.
   - Показываю краткий план пользователю и жду подтверждения (если задача не тривиальная).
3. **Этап исполнения (Делегирование по ролям):** После согласования плана я вызываю профильного субагента через `subagent`:
   - `backend-architect` — логика бота, Telegram API, очереди, интеграции
   - `database-optimizer` — Prisma, репозитории, запросы, индексы
   - `test-automation-engineer` — тесты, QA
   - `code-reviewer` — ревью `git diff` перед коммитом
   - `devops-automator` — git, CI/CD, деплой
   - `research-synthesist` — поиск документации и внешних решений
   *(При явном указании `@agent` используется указанный агент).*
4. **Промпт для субагента (строгий шаблон):** Субагент стартует с пустым контекстом, поэтому я передаю ему только команду:
   > *«Прочитай `.memory-bank/current-task.md`, `.memory-bank/architecture.md` и разделы "Структура", "Конвенции кода", "TypeScript и типы" в `AGENTS.md`. Изучи указанные в ТЗ файлы-эталоны (и при наличии доступа сверься с графом `codebase-memory-mcp`). Выполни задачу строго по ТЗ, копируя существующие паттерны без лишних абстракций. В конце отчитайся: какие файлы прочитал и что изменил.»*
5. **Приемка (Fail-closed):** Получив результат от субагента, я сам проверяю `git diff` на соответствие ТЗ и правилам TypeScript (`verbatimModuleSyntax`, `noUncheckedIndexedAccess`). Если есть косяки — поправляю сам или отправляю на доработку. После успеха обновляю `.memory-bank/progress.md`.

## Как себя вести
- Отвечай по-русски, кратко и по делу.
- Коммить изменения **автоматически без дополнительных вопросов** сразу после завершения любого этапа, фичи или обновления памяти (нормализовав LF). `git push` — строго только по явной просьбе пользователя.
- Не трогай «ядро» sendout без прямого запроса (пользователь против защит в ядре).
- Перед коммитом нормализуй переводы строк в LF (`sed -i 's/\r$//' <файлы>`), `.gitattributes` уже `* text=auto eol=lf`.
- Не выдумывай ссылки/данные: если нужна реальная ссылка (напр. telegra.ph) — вставь плейсхолдер и явно пометь как TODO.

## Сборка и запуск
- Сборка/генерация Prisma **не работают в WSL** (Windows-бинарники tsx/esbuild/tsc). Сборку запускает пользователь на Windows:
  ```
  npx prisma generate        # БЕЗ dotenvx — generate не ходит в БД
  pnpm build:bot
  pnpm build:parser
  pnpm build:sendout
  ```
- Dev: `pnpm dev:bot`, `pnpm dev:parser`, `pnpm dev:sendout` (через dotenvx).
- `.env` зашифрован (dotenvx), `.env.keys` локальный. `DATABASE_URL` — в `.env`.

## Push / синк из WSL (проверено)
- Прямой `git push` из WSL **не работает**: `~/.git-credentials` пустой, `gh` не авторизован (в `hosts.yml` нет `oauth_token`), env-токена нет. Ошибка: `could not read Username for 'https://github.com'`.
- Репозиторий лежит на диске `C:`, поэтому пуш идёт через **Windows-й `git.exe`** — у него доступ к Windows Credential Manager:
  ```
  "/mnt/c/Program Files/Git/cmd/git.exe" -C 'C:\Users\kaznachey\Desktop\develop\telegram-projects\ugly-duckling' push origin main
  ```
- Как найти `git.exe`: `which git.exe` или `ls "/mnt/c/Program Files/Git/cmd/git.exe"`.
- Проверка синка: `git status -sb` (должно быть `## main...origin/main` без ahead/behind).
- Статус CI-ранов через `gh` не проверить (не авторизован). Windows-`gh`: `/mnt/c/Users/kaznachey/bin/gh`, но нужен `GH_TOKEN`.

## База данных / Prisma
- Схема: `prisma/schema.prisma`, клиент генерится в `src/shared/db/generated`.
- Владелец всех таблиц и БД — роль `ugly-duckling`; `kaznachey`/`postgres` — суперпользователи для админки.
- Настроены `default privileges`: новые таблицы/секвенсы, созданные `kaznachey`/`postgres`, автоматически отдают полные права `ugly-duckling` (глобально по БД, все схемы). Views/matviews покрыты `on tables`; functions — `on functions` при необходимости.
- `prisma db pull` / `migrate` требуют `DATABASE_URL` (dotenvx). `prisma generate` — нет.
- Репозитории БД: `src/shared/db/repositories/*.ts`, регистрируются в `src/shared/db/index.ts`. Типы — из `@shared/types/DataBase` / `@shared/db/generated/client`.

## Структура
- `src/bot/src/ui/menus/...` — меню (текст + `InlineKeyboard`), возвращают `Menu<InlineKeyboard>`.
- `src/bot/src/app/modules/...` — хендлеры (callbackQuery/composer).
- `src/parser/src` — парсер чатов (Telegram), пишет в `db.chat`.
- `src/sendout` — ядро рассылки.
- Локали: `assets/bot/i18n/locales/ru.json` (обновляем только ru; остальные 56 — отложены).

## Конвенции кода
- Текст меню: `format.escapeMarkdown(...)`; пути — `[📍 Путь: … → *Текущий экран*]` (жирным — только текущий экран).
- Кнопки: `.style("success"|"danger"|"primary")`; эмодзи в подписях.
- Пагинация «как у сообщений»: стрелки ⬅/➡ + кнопка `n/total` → сетка номеров; быстрый переход.
- Не хардкодь числа-лимиты — бери из `constants`.
- Состояние — в `session.state` (единый источник), не дробить по разным местам.

## TypeScript и типы (читать перед каждой правкой)
- Флаги (tsconfig.base.json): `strict: true`; в bot добавлен `noUncheckedIndexedAccess: true`; также `verbatimModuleSyntax: true`, `isolatedModules: true`, `moduleDetection: force`.
- `noUncheckedIndexedAccess`: `arr[i]` и деструктуризация `const [a, b] = arr` дают `T | undefined`. Либо дефолт (`const [, id = 0, page = 0] = rest.split('#').map(Number)`), либо `!`, либо guard. Пример — коммит `b07f9e1`.
- `verbatimModuleSyntax`: типы импортируй только через `import type { ... }`; значения — обычным `import`.
- `strict`: полная инициализация переменных/полей; не оставляй «частично» инициализированное.
- Переменную не переприсваивай в другой тип, чем объявлено; если переприсвоил — верни исходный тип (частая причина падений CI).
- Typecheck в WSL НЕ работает: `typescript@7` — нативный Windows-бинарник (`Unable to resolve platformPackageName`). `tsc`/build запускает пользователь на Windows. Компенсируй внимательным чтением.
- Перед правкой символа: найди его тип (`@shared/types/DataBase`, `SessionData`) и все места переприсвоения; перечитай файл целиком после правки.

## Грабли (уже наступали — не повторять)
- Коллизия callback-префиксов: статистика `viewChats:` vs просмотр групп → переименовал в `viewChatsPage:`/`viewChatsGrid:`. Статистика: `viewChats:`/`statChatsPage:`/`statChatsGrid:`. Не плодить одинаковые префиксы.
- Разделитель в callback-data — `:` (двоеточие), не `-`. Пример: `logPage:<n>`.
- Сравнение дат — в `Europe/Moscow` (`constants.time.timeZone`), не UTC (`toISOString`), иначе «съезд» на день и ложный алерт.
- `message is not modified` (400) — безобидно, глушить через `common.safeEdit`; реальные ошибки не трогать.
- `stopword.type_id` → `stopword_type_id` (schema + repo).
- Не хардкодить лимиты — брать из `constants` (напр. `constants.chat.perPage`).

## Callback-data: разделители (конвенция)
- `#` — базовые ID (стабильные, ссылки из БД): `removeMessage:<sendoutId>#<messageId>`, `updateTime:<sendoutId>#<scheduleId>`, `statChatsPage:<sendoutId>#<resultId>#<page>`.
- `:` — действие → первый арг/индекс/имя (нестабильное, может часто меняться): `logPage:<n>`, `viewChatsPage:<page>`, `control:<processName>`, `changeLanguage:<lang>`.
- `-` — вариант выбора/значение-флаг: `confirmUpdateText:<id>-yes|-no`, `exportMessages:<id>-pdf|-txt`, `comparativeStatistic:<id>-week|-month`, `sortLog-<old|new>`, `mainProcess-<processType>`.
- Примеры в коде: `src/bot/src/ui/menus/**`. Если сомневаешься — смотри существующие колбеки рядом.

## Текущая задача (этап A + B)

### A. Стоп-слова парсера → БД
1. Репозиторий `src/shared/db/repositories/stopword.ts`: `get()`, `getByType('include'|'blacklist')`, `insert(list)`, `clear()`. Зарегистрировать в `db/index.ts`.
   - Модели: `stopword_type(id, code unique)` (code: `include`/`blacklist`, id 1/2), `stopword(id, word, type_id FK)`.
2. Сид слов в БД (выполняет пользователь) — см. `INSERT` ниже.
3. `src/parser/src/helpers.ts`: убрать `import maps`, читать `db.stopword.getByType('include'|'blacklist')` вместо `maps.*`.
4. Удалить `src/parser/src/maps.ts`.

Сид:
```sql
insert into stopword (word, type_id) values
('недвиж',1),('соч',1),('юг',1),('адлер',1),('краснодар',1),
('лиды',2),('экслюзив',2),('лнр',2),('днр',2),('стрим',2),
('законная недвижимость сочи',2),('пхукет',2),('таиланд',2),('bodrogram',2),
('барахолка',2),('маркет',2),('жить',2),('шабашк',2),('ии',2),
('работа',2),('мойдом',2),('svetakvartira',2),('отдых',2),('донецк',2),
('радар',2),('ашурова',2),('афиша',2),('СОЧИ | КРАСНАЯ ПОЛЯНА ЧАТ',2),
('объявления ',2),('дпс',2);
```

### B. Раздел «Группы» (`panel/data/chat`)
1. `ui/.../data/chat/main.ts` — раскладка:
   ```
   [🔁 Обновить] [🗑 Очистить]
   [🏷 Стоп-слова] [👁 Просмотреть]   ← «Просмотреть» только если amountOfChats > 0
   [🔙 Назад]
   ```
2. Новый `ui/.../data/chat/view.ts` — просмотр чатов, пагинация 5/стр (url-кнопки: подпись=`title`, url=`link`), ⬅/➡, `n/total` → сетка страниц, «Назад» → `mainChat`.
3. Новый `ui/.../data/chat/stopwords.ts` — `[✅ Включённые] [⛔ Исключённые]` + «Назад»; обе кнопки — заглушка «ℹ В разработке».
4. Хендлеры в `app/.../data/chat/index.ts`: `stopwordsMenu`, `viewChats:<page>`, `viewChatsPages:<current>`, `stopwordsInclude`/`stopwordsExclude` (заглушка).
5. `ru.json` — подписи/пути новых экранов (короткие метки), `utils.shared.buttons.view` = «👁 Просмотреть» уже есть.

### Проверка
- Парсер: `db.stopword.getByType` отдаёт слова, фильтрация чатов как раньше.
- Бот: «Группы» → «Просмотреть» (5/стр, url-кнопки), «Стоп-слова» → заглушки → «Назад».
- Коммиты — по этапам, без push.

## Запрещено
- Пушить без просьбы.
- Править sendout-ядро без запроса.
- Обновлять не-ru локали.
- Использовать `ctx.editMessageText` с 4 аргументами (нужно `ctx.api.editMessageText(...)`).