# Текущая задача

## Этап B — Стоп-слова: «Изменить / Удалить» (зеркало графика времени)

### Цель
Добавить в раздел «Стоп-слова» (Группы) поведение, идентичное графику времени:
просмотр списка → клик по слову → меню «Выбранное слово» с кнопками **Изменить** / **Удалить** / Назад.
«Изменить» — in-place правка слова по `id` (не delete+create). «Удалить» — сразу, без подтверждения.
После любой операции «Назад» возвращает на **ту же страницу** списка. При клике «Просмотреть» (`stopwordsView`) сбрасываются все флаги сессии.

### Решения (согласованы)
- **Назад после операции** → на ту же страницу списка (запоминаем `page` в сессии).
- **Валидный ввод при «изменить»** → одно слово/фраза (trim, одна строка). Многострочие / пусто / не-текст → ошибка.
- **Удаление** → сразу, без подтверждения (как время).

### Файлы и изменения

**1. `src/shared/db/repositories/stopword.ts`** (добавить + экспортировать в default):
- `getWordsWithIds(type: 'include'|'blacklist'): Promise<{ id: number; word: string }[]>` — `findMany({where:{stopword_type:{code:type}}, select:{id:true, word:true}})`.
- `getById(id: number): Promise<Stopword | undefined>` — `findFirst({where:{id}})`.
- `update(id: number, word: string): Promise<void>` — `prisma.stopword.update({where:{id}, data:{word}})` (in-place, position не трогаем — у stopword position нет).
- `remove(id: number): Promise<void>` — `prisma.stopword.delete({where:{id}})`.
- Паттерн: `async` + `try/catch` + `console.error` + «тихий» возврат.

**2. Сессия / типы:**
- `src/shared/types/SessionData.ts`: `stopword: { type: 'include'|'blacklist'; id: number; word: string; page: number }`; в `state` добавить `updatingStopword: boolean`.
- `src/bot/src/common/utils/initialize.ts`: `stopword: { type:"include", id:0, word:"", page:0 }`; `state.updatingStopword: false`.
- `src/bot/src/common/utils/common.ts` (`resetSessionStates`): `session.state.updatingStopword = false;`.

**3. `src/bot/src/ui/menus/modules/commands/panel/data/chat/stopwords/view.ts`:**
- В `view()` кнопка слова → `stopwordsWord:${type}:${id}` (id из `getWordsWithIds`, вместо индекса массива). Пагинация и `pages()` остаются.
- Новый `updateOrRemove(ctx, type, word, id, page)` — «Выбранное слово: → *word*» + путь; кнопки: **Изменить** `updateStopword:${type}#${id}`, **Удалить** `removeStopword:${type}#${id}` (`.style('danger')`), Назад `stopwordsView:${type}:${page}`.
- Новый `update(ctx, type, word, id)` — «Изменяем слово!» + путь; Назад → `stopwordsWord:${type}:${id}`.
- Новый `remove(ctx, type, success, page)` — «✅ Слово удалено!» / «❌ Слово не удалено!Обратитесь к администратору» + путь; Назад → `stopwordsView:${type}:${page}`.
- Все экспортировать (через спред в `index.ts` — функции уже попадут; убедиться, что `view.ts` default экспортирует их).

**4. `src/bot/src/app/modules/commands/panel/features/data/chat/stopwords/view/index.ts`:**
- `stopwordsView` → в начале `common.resetSessionStates(ctx.session)` (сброс флагов) + `ctx.session.stopword.page = page`. Использовать `getWordsWithIds` (id) вместо `getByType`.
- `stopwordsViewGrid` → `ctx.session.stopword.page = current`.
- `stopwordsWord:type:id` (было `:index`) → `ctx.session.stopword.id = id`; `word = (await db.stopword.getById(id))?.word`; `editOrReply(ctx, menuStopwords.updateOrRemove(ctx, type, word, id, page))`.
- Новый `updateStopword:type#id` → `ctx.session.state.updatingStopword = true`; загрузить слово в сессию; `editOrReply(ctx, menuStopwords.update(ctx, type, word, id))`.
- Новый `removeStopword:type#id` → `await db.stopword.remove(id)`; `editOrReply(ctx, menuStopwords.remove(ctx, type, true, page))`.

**5. `src/bot/src/app/handlers/states/updatingStopword.ts` (новый) + `index.ts`:**
- Валидация: `ctx.message?.text` есть; `trim()` непустой; **одна строка** (нет `\n`). Иначе — меню ошибки (Назад → `stopwordsView:${type}:${page}`).
- Валидное → `await db.stopword.update(id, word)`; `common.resetSessionStates(ctx.session)`; результат «Слово изменено» (Назад → список на `page`).
- Рендер через `ctx.api.editMessageText(ctx.chatId!, ctx.session.other.ids.idForUpdateMessageFromState, ...)` в try/catch (как в `addingStopword.ts`).
- Зарегистрировать `updatingStopword` в `stateHandlers` (`src/bot/src/app/handlers/states/index.ts`).

**6. i18n `assets/bot/i18n/locales/ru.json`** (секция `modules.commands.panel.data.chat.stopwords.view`, по образцу `schedule.view.time`):
- `view.updateOrRemove.{title,path}`: «Выбранное слово:\n→ *{{word}}*.» / путь …→ *Выбор действия*.
- `view.update.{title,path}`: «Изменяем слово!» / путь …→ *Изменение слова*.
- `view.remove.{success,error,path}`: «✅ Слово удалено!» / «❌ Слово не удалено!Обратитесь к администратору» / путь …→ *Удаление слова*.
- Обновить только `ru.json` (остальные 56 локалей не трогаем).

### Эталоны
- Меню времени: `src/bot/src/ui/menus/modules/shared/sendout/schedule/view.ts` (функции `updateOrRemove/update/remove`).
- App времени: `src/bot/src/app/modules/shared/sendout/schedule/view.ts` (колбэки `updateOrRemoveTime/updateTime/removeTime`).
- Состояние времени: `src/bot/src/app/handlers/states/updatingTime.ts`, `src/bot/src/ui/menus/handlers/states/updatingTime.ts`.
- Репозиторий времени: `src/shared/db/repositories/schedule.ts` (`update`/`remove`).
- i18n эталон: `schedule.view.time.*` в `ru.json`.

### Конвенции (AGENTS.md)
- `verbatimModuleSyntax`: типы — `import type { ... }`.
- `noUncheckedIndexedAccess`: деструктуризация `split` → дефолты (`const [, typeRaw, pageRaw] = ...; Number(pageRaw ?? 0)`).
- Callback-разделители: `#` — стабильные id (`updateStopword:<type>#<id>`), `:` — действие/индекс/тип (`stopwordsWord:<type>:<id>`).
- Текст меню — `format.escapeMarkdown(...)`; путь — `[📍 Путь: … → *Текущий экран*]`.
- Кнопки — `.style("success"|"danger"|"primary")`; лимиты — из `constants` (`constants.chat.perPage`).
- Не хардкодить лимиты; состояние — в `session.state`.
- После правки — нормализовать LF, коммит. `tsc`/build/prisma — на Windows (в WSL не работает).

### Приёмка
- Проверить `git diff` на соответствие ТЗ и TypeScript-флагам.
- Смоук: просмотр → клик по слову → «Изменить» (in-place, позиция в списке сохраняется) → «Удалить» → «Назад» на ту же страницу; сброс флагов при `stopwordsView`.