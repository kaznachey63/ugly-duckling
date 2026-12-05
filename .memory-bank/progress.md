# Прогресс проекта «Гадкий утёнок»

Журнал состояния. Обновляется после каждого этапа/фичи. Коммиты — автоматически (с нормализацией LF), `git push` — только по явной просьбе.

## Текущее состояние (на 2026-12-05)

- Ветка `main`, **ahead origin/main на 23 коммитов** (локальная работа не запушена).
- Последние коммиты:
  - `c20da59` fix(stopwords): тексты без падежей, код-блок слова, удаление последнего
  - `bb2eff3` feat(bot): stop-words edit/remove in-place (mirror time schedule)
  - `3e03f52` fill memory-bank
  - `c3a4dad` change agents.md with use memory-bank + add frame
  - `5025ef7` add codebase-memory
  - `29717b1` change agents.md with use codemap-memory-mcp
  - `dd705aa` fix(bot): import choice question on new line (messages/time/stop-words)
  - `9e8c972` feat(bot): clear result text, type menu create-only when empty, unify create button order
  - `4ef9606` fix(bot): back from stop-words result/error goes to type menu
  - `9017405` fix(bot): hide 1/1 pagination (messages/logs/groups); exclamation in stop-words result
  - `86e4bc7` fix(bot): stop-words reset only on type/create, back to main from result, import/result texts
- Индекс графа: `full`, генерация `2026-12-05T11:12:49Z`, 12 987 узлов / 16 394 рёбер, статус `ready`.

## Недавние фиксы (bot)
- Стоп-слова (B-2): тексты без падежей, слово код-блоком (копируется), «Стоп-слов нет» при 0, удаление последнего → «удалено» → Назад в меню типа.
- Стоп-слова: «Изменить / Удалить» зеркально графику времени (in-place update по id, удаление сразу, «Назад» на ту же страницу, сброс флагов при `stopwordsView` и при клике по слову).
- Сброс стоп-слов только на type/create; навигация «назад» из result; тексты import/result.
- Скрытие пагинации `1/1` (messages/logs/groups); восклицательный знак в result стоп-слов.
- Порядок кнопок create унифицирован; очистка result-текста; type-меню create-only при пустом списке.

## Долги / заметки
- 18 локальных коммитов не запушены (push — только по явной просьбе, через Windows-`git.exe`).
- `tsc`/build/prisma generate — запускает пользователь на Windows (в WSL не работает).
- Не-ru локали (56 шт) не обновляются — только `ru.json`.
- Sendout-ядро не трогать без прямого запроса.