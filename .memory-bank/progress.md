# Прогресс проекта «Гадкий утёнок»

Журнал состояния. Обновляется после каждого этапа/фичи (без push).

## Текущее состояние (на 2026-12-05)

- Ветка `main`, **ahead origin/main на 16 коммитов** (локальная работа не запушена).
- Последние коммиты:
  - `c3a4dad` change agents.md with use memory-bank + add frame
  - `5025ef7` add codebase-memory
  - `29717b1` change agents.md with use codemap-memory-mcp
  - `dd705aa` fix(bot): import choice question on new line (messages/time/stop-words)
  - `9e8c972` feat(bot): clear result text, type menu create-only when empty, unify create button order
  - `4ef9606` fix(bot): back from stop-words result/error goes to type menu
  - `9017405` fix(bot): hide 1/1 pagination (messages/logs/groups); exclamation in stop-words result
  - `86e4bc7` fix(bot): stop-words reset only on type/create, back to main from result, import/result texts
- Индекс графа: `full`, генерация `2026-12-05T09:20:52Z`, 12 970 узлов / 16 336 рёбер, статус `ready`.

## Этап A — Стоп-слова парсера → БД (выполнено)
- `src/shared/db/repositories/stopword.ts` — `get`, `getByType`, `insert`, `clear`,
  `clearByType`, `insertByType`; зарегистрирован в `src/shared/db/index.ts`.
- `src/parser/src/utils.ts` — фильтрация чатов через `db.stopword.getByType('include'|'blacklist')`.
- `src/parser/src/maps.ts` — удалён.
- Сид слов в БД — выполняет пользователь (SQL в `current-task.md`).

## Этап B — Раздел «Группы» (`panel/data/chat`) (в работе)
- `ui/.../data/chat/main.ts` — раскладка: Обновить / Очистить / Стоп-слова / Просмотреть (если chats>0) / Назад.
- `ui/.../data/chat/view.ts` — просмотр чатов, пагинация 5/стр (url-кнопки title→link), ⬅/➡, `n/total` → сетка, Назад.
- `ui/.../data/chat/stopwords.ts` — Включённые / Исключённые + Назад (заглушки «в разработке»).
- Хендлеры `app/.../data/chat/index.ts`: `stopwordsMenu`, `viewChats:<page>`, `viewChatsPages:<current>`,
  `stopwordsInclude`/`stopwordsExclude` (заглушка).
- `ru.json` — подписи/пути новых экранов.

## Недавние фиксы (bot)
- Сброс стоп-слов только на type/create; навигация «назад» из result; тексты import/result.
- Скрытие пагинации `1/1` (messages/logs/groups); восклицательный знак в result стоп-слов.
- Порядок кнопок create унифицирован; очистка result-текста; type-меню create-only при пустом списке.

## Долги / заметки
- 16 локальных коммитов не запушены (push — только по явной просьбе, через Windows-`git.exe`).
- `tsc`/build/prisma generate — запускает пользователь на Windows (в WSL не работает).
- Не-ru локали (56 шт) не обновляются — только `ru.json`.
- Sendout-ядро не трогать без прямого запроса.