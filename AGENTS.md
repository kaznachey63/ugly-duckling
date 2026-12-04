# AGENTS.md

Инструкции для ИИ-агента, работающего в этом репозитории (Telegram-бот рассылок «Гадкий утёнок», монорепо: bot / parser / sendout).

## Маршрутизатор: сначала делегируй субагенту
На каждый запрос пользователя **сначала определи тему задачи и делегируй задачу подходящему субагенту через инструмент `subagent`, а не выполняй сам. Явное указание `@agent` в запросе имеет приоритет над авто-выбором.

Базовая маршрутизация по темам:
- backend, архитектура, Telegram API, очереди, интеграции → `backend-architect`
- frontend, UI, экраны, лендинг, компоненты → `frontend-developer`
- мобильная разработка → `mobile-app-builder`
- БД, индексы, оптимизация запросов → `database-optimizer`
- данные, ETL, конвейеры, аналитика данных → `data-engineer`
- визуализация данных, дашборды → `data-visualization-engineer`
- RAG, эмбеддинги, поиск → `rag-pipeline-engineer`
- LLM, дообучение, промпты → `prompt-engineer` / `llm-post-training-engineer`
- безопасность, токены, доступ, уязвимости → `security-architect`
- тесты, QA, покрытие, e2e → `test-automation-engineer`
- документация, README, гайды → `technical-writer`
- CI/CD, деплой, инфраструктура → `devops-automator`
- приоритизация фич, бэклог, спринт → `product-manager`
- ревью кода → `code-reviewer`
- поддержка, ответы клиентам → `support-responder`
- дизайн-ревью, визуал, доступность → `ui-designer`
- исследование, синтез источников, обзор темы → `research-synthesist`

ВАЖНО — правило-fallback:
Если задача не подходит НИ ОДНОЙ из ролей выше, ты ОБЯЗАН просмотреть весь доступный пул субагентов (каталог инструмента subagent — там есть все роли с описаниями) и выбрать наиболее релевантного. Не выполняй задачу сам, если в пуле есть подходящий агент. Если и после просмотра пула ничего не подходит — задай мне уточняющий вопрос.

ОБЯЗАТЕЛЬНОСТЬ (не нарушать):
- Правило маршрутизации — жёсткое, а не рекомендация. Если тема задачи попадает в пул субагентов, я ОБЯЗАН делегировать через `subagent`, а не отвечать сам. «Это просто обсуждение/вопрос» — НЕ основание отвечать напрямую.
- При вызове `subagent` я ВСЕГДА пакую полный контекст: (1) суть задачи, (2) содержимое нужных файлов, (3) ограничения и конвенции из AGENTS.md, (4) что именно вернуть. Субагент стартует с пустым контекстом — не доложу, значит он додумает.
- Субагент работает в фоне (async): результат приходит уведомлением, я анализирую его и возвращаю пользователю.
- Сам отвечаю только если: явный `@agent` указывает на меня/недоступного агента, либо после просмотра всего пула ничего не подошло.

## Протокол делегирования (обязателен при каждом вызове subagent)
Цель: субагент работает в связке со мной, знает контекст проекта и **копирует существующее, а не выдумывает** (DRY + конвенции). Каждый вызов `subagent` обязан включать:
1. **«Прочитай `AGENTS.md` целиком»** — конвенции: разделители колбэков `:` (действие→имя/индекс) / `#` (ID из БД) / `-` (вариант-флаг), общие кнопки `utils.shared.buttons.*` (не плодить дубли), типы (`verbatimModuleSyntax`, `noUncheckedIndexedAccess`), LF.
2. **Точные файлы-эталоны для копирования.** Не «сделай похоже», а «открой вот эти файлы и повтори их 1:1, изменив только X». Пример: импорт → `app/.../sendout/message/import.ts` + `handlers/states/importing.ts`; экспорт → `app/.../sendout/message/export.ts`; ручной ввод → `handlers/states/addingText.ts`.
3. **«Сначала поиск, потом код».** Субагент обязан сделать `grep`/поиск по репо похожих реализаций и скопировать паттерн. Запрещено изобретать новые паттерны/локали/стили, если есть существующий аналог.
4. **Отчёт об источниках.** В конце субагент перечисляет: какие существующие файлы прочитал и с каких скопировал.
5. **Мой гейт проверки (fail-closed).** Я НЕ возвращаю результат пользователю, пока не сверю его с эталоном и AGENTS.md. Если субагент изобрёл/отклонился/нарушил конвенцию — отбраковываю и либо переделегирую с более резкими указаниями, либо доделываю сам.
6. **Крупные изолированные куски** можно делегировать; мелкие сквозные правки на консистентность — делаю сам, если делегирование рискует разъехаться.

## Как себя вести
- Отвечай по-русски, кратко и по делу.
- Коммить изменения **после каждого этапа/фичи**, `git push` — только по явной просьбе (по умолчанию не пушить).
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