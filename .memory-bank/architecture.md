# Архитектура «Гадкий утёнок»

Живая карта модулей, паттернов и БД. Источник структурных фактов — граф `codebase-memory-mcp`
(проект `mnt-c-Users-kaznachey-Desktop-develop-telegram-projects-ugly-duckling`, генерация
`2026-12-05T11:12:49Z`, режим `full`, 12 987 узлов / 16 394 ребра, 285 файлов, 2 языка: TypeScript + YAML).

## 1. Монорепо (pnpm workspace, 5 пакетов)

Корень `ugly-duckling/`, `type: module`, сборка — esbuild (ESM, `--packages=external`),
запуск — `tsx` (dev) / `node dist/*.js` (prod) через `dotenvx`.

| Пакет | Роль | Точка входа |
|-------|------|-------------|
| `bot` | Telegram-бот на grammY (меню, команды, состояния) | `src/bot/src/app/core/index.ts` |
| `parser` | Парсер супергрупп Telegram (GramJS) → таблица `chat` | `src/parser/src/core/index.ts` |
| `sendout` | Ядро рассылки (cron → отправка сообщений) | `src/sendout/src/core/index.ts` |
| `shared` | БД (Prisma) + общие типы | `src/shared/db`, `src/shared/types` |
| `schema` | Prisma-схема | `prisma/schema.prisma` |

Слои по графу: `bot` (entry, только исходящие), `parser` (entry), `sendout` (internal, fan-in=1/fan-out=8),
`shared` (core, fan-in=34, fan-out=0 — «ядро», ни от кого не зависит).

## 2. Слой БД (`shared`)

- Клиент: `src/shared/db/config.ts` — `PrismaClient` с адаптером `@prisma/adapter-pg`,
  строка подключения из `DATABASE_URL`. Клиент генерится в `src/shared/db/generated`.
- Репозитории: `src/shared/db/repositories/*.ts` (12 шт: `chat, sendout, message, result,
  schedule, user, general, contract, media, auth_limit, stopword, shared`), регистрируются
  в `src/shared/db/index.ts` (default-объект `db`).
- Паттерн репозитория: функции `async`, обёрнуты в `try/catch` с `console.error` и «тихим»
  возвратом (`undefined` / `[]` / `false`) — без проброса ошибок наружу.
- Типы-сущности: `src/shared/types/DataBase.ts` — `Partial<Prisma.*GetPayload<...>>`
  (напр. `Sendout`, `User`, `Message`), с include-графами (`includeSendout`).

### Модели Prisma (`prisma/schema.prisma`, PostgreSQL)
`chat`, `contract`, `credential`, `media`, `message`, `result`, `role`, `schedule`,
`sendout`, `user`, `general`, `auth_limit`, `stopword`, `stopword_type`.
Связи: `sendout` — центральная сущность ( FK на `credential`, `user`, `contract`);
`message`/`media`, `schedule`, `result` висят на `sendout` (onDelete Cascade).
`stopword` → `stopword_type` (code `include` / `blacklist`). Миграций в репозитории нет
(схема наведена `prisma db pull`).

## 3. `bot` (grammY)

- Ядро `app/core/index.ts`: `new Bot<MyContext>(BOT_TOKEN)`, middleware-цепочка:
  private-only → `session` (`createDefaultSession`) → `i18nMiddleware` → проверка
  существования пользователя в БД → root `message` / `callback_query` (rate-limit команд,
  `lockCallback`, `checkMaintenace`, `setPrimaryValuesSession`) → `modulesComposer` → `eventsComposer`.
  Глобальные `bot.catch`, `unhandledRejection`, `uncaughtException` только логируют.
- Модули `app/modules/` — `Composer`-дерево: `commands` (cabinet, settings, panel, start, auth)
  + `shared` (sendout, contract). Каждый лист — `index.ts`, экспортирующий `Composer`.
- UI `ui/menus/` — чистое построение экранов: функции возвращают `Menu<InlineKeyboard>`
  (текст + клавиатура). `ui/calendar` — календарь, `ui/i18n` — локализация.
- Состояния `app/handlers/states/*` — машины состояний (addingText, addingMedia, updatingTime,
  importing, passingAuthorization и т.д.), диспетчер `dispatchState`.
- `common/` — утилиты и сервисы: `constants`, `utils` (init/common/formatting/localization),
  `services` (`ServerManager` по SSH, `QuickChartService`, `ImportService`, `GigaChatService`,
  `FileService`, `CryptoService`, `exports/{Word,Pdf}Service`), `maps`.
- Локали: `assets/bot/i18n/locales/ru.json` (обновляем только ru).

## 4. `parser`

- `core/index.ts`: `db.chat.clear()` → `db.sendout.getSendoutsInfoWithCredentials()` →
  для каждой рассылки `utils.auth` + `utils.chatsFromClient` → `createUniqueList` →
  `db.chat.insert`. Завершается `process.exit`.
- `utils.ts`: `chatsFromClient` берёт диалоги GramJS, фильтрует супергруппы (`-100`),
  оставляет те, где в `title` есть include-слово и нет blacklist-фразы
  (`db.stopword.getByType('include'|'blacklist')`). `auth` — интерактивный вход через `prompts`.
- `maps.ts` удалён — стоп-слова читаются из БД (см. current-task, этап A).

## 5. `sendout` (ядро рассылки)

- `core/index.ts`: `main()` находит рассылку по `process.argv[2]` среди
  `getSendoutsInfoWithCredentials`, поднимает `TelegramClient` (StringSession), `utils.auth.start`,
  `new Sendout(...).initialize()`. Обработчики `SIGTERM`/`SIGINT` → `shutdown`.
- `modules/Sendout.ts` — тонкая обёртка над `Scheduler`.
- `modules/Scheduler.ts` — читает `schedule` (cron), `message`, `chat`; `cron.schedule(...,
  { timezone: "Europe/Moscow" })`, по событию `setModeActive(true)` + `execute`.
  `selectMessage` выбирает сообщение по дню недели (воскресенье — выходной).
  Перед рассылкой считает статистику (`getSendingStats`: всего/доступно/можно/нельзя).
- `modules/Sender.ts` — отправка через GramJS: `entitiesToHtml` (entities → HTML с вложенностью),
  медиагруппы/одиночные сообщения, `analyzeError` (расшифровка CHANNEL_INVALID, FLOOD_WAIT и др.).
  Тестовый режим шлёт в фиксированный чат с `replyTo`/`topMsgId` = `telegram_topic_id`.
- `utils/` — `auth`, `error`, `log`, `index`.

## 6. Ключевые паттерны

- **Репозиторий + «тихий» try/catch** во всех `repositories/*`.
- **Composer-дерево** в боте (modules → commands/shared → лист-`index.ts`).
- **Разделение UI/логики**: `ui/menus` строит экран, `app/modules` + `handlers/states` — поведение.
- **Состояние сессии — единый источник** (`session.state`), сброс `resetSessionStates`.
- **Стоп-слова в БД** (`stopword`/`stopword_type`), парсер фильтрует по ним.
- **Callback-data**: `#` — стабильные ID, `:` — действие/индекс, `-` — вариант-флаг.
- **Даты/время — `Europe/Moscow`** (`constants.time.timeZone`), не UTC.
- **Конфиги через dotenvx** (`.env` зашифрован), секреты — `CRYPTO_KEY`/`CRYPTO_SALT`.
- **Сборка/генерация Prisma — только на Windows** (WSL не тянет нативные бинарники tsx/esbuild/tsc).

## 7. Переменные окружения (граф `EnvVar`)

`DATABASE_URL`, `BOT_TOKEN`, `RESOURCES_DIR`, `GIGA_CHAT_API`, `CRYPTO_KEY`, `CRYPTO_SALT`.

## 8. CI/CD

`.github/workflows/ci.yml`, `.github/workflows/deploy.yml` (YAML). Деплой/сервер — через
`ServerManager` (node-ssh). Пуш из WSL — только через Windows-`git.exe` (см. AGENTS.md).