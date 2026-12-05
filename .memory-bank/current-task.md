# Текущая задача

## Этап B-2 — Стоп-слова: правки по ревью (тексты без падежей + код-блок + удаление последнего)

### Цель
Доработать экраны стоп-слов по ревью:
1. Меню типа при 0 слов — показать «Стоп-слов нет.»
2. Слово показывать как код-блок (```), копируется по клику (как время). Без стрелки «→».
3. Тексты — без падежей (переформулировать, одна форма типа — существующая `types`: «Включённые»/«Исключённые»).
4. Удаление последнего слова: показать экран «удалено», а его «Назад» ведёт в главное меню типа (`stopwordsType:<type>`), а не в пустой просмотр.

### Решения (согласованы)
- Русские формы — без падежей, переформулировать (одна форма типа).
- Удаление последнего слова — экран «удалено» → «Назад» в меню типа.

### Файлы и изменения

**1. `assets/bot/i18n/locales/ru.json`** (секция `modules.commands.panel.data.chat.stopwords`):
- В `type` добавить `"empty": "Стоп-слов нет."`.
- `view.updateOrRemove.title` → `"Выбранное стоп-слово."` (plain, код-блок строится в TS).
- `view.update.title` → `"Изменяем стоп-слово.\nТип: {{type}}."` (plain).
- `view.update.success` → `"✅ Стоп-слово успешно изменено!"`.
- `view.update.error` → `"❌ Стоп-слово не изменено!Обратитесь к администратору"`.
- `view.update.invalid` → без изменений.
- `view.remove.success` → `"✅ Стоп-слово удалено!"`.
- `view.remove.error` → `"❌ Стоп-слово не удалено!Обратитесь к администратору"`.

**2. `src/bot/src/ui/menus/modules/commands/panel/data/chat/stopwords/main.ts`** — `type()`:
- Если `count === 0`, добавить в text строку `ctx.t(`${BASE}.type.empty`)` (через `filter(Boolean)`).

**3. `src/bot/src/ui/menus/modules/commands/panel/data/chat/stopwords/view.ts`**:
- `updateOrRemove(ctx, type, word, id, page)`: text = `safeTitle\n\`\`\`\n${word}\n\`\`\`\n\n${safePath}` (title/path — `format.escapeMarkdown`, код-блок — сырой, НЕ escapeMarkdown целиком).
- `update(ctx, type, word, id)`: аналогично, title с `{{type}}`.
- `remove(ctx, type, success, page, last)`: `back = last ? `stopwordsType:${type}` : `stopwordsView:${type}:${page}``.

**4. `src/bot/src/app/modules/commands/panel/features/data/chat/stopwords/view/index.ts`** — `removeStopword`:
- После `db.stopword.remove(id)` вычислить `const remaining = await db.stopword.getWordsWithIds(type); const last = remaining.length === 0;`
- `editOrReply(ctx, menuStopwords.remove(ctx, type, true, ctx.session.stopword.page, last))`.

### Эталоны
- Код-блок времени: `src/bot/src/ui/menus/modules/shared/sendout/schedule/view.ts` (`update()` — escape title/path, code block сырой).
- Меню типа: `.../stopwords/main.ts` (`type()`).

### Конвенции (AGENTS.md)
- `verbatimModuleSyntax`: типы — `import type`.
- `noUncheckedIndexedAccess`: дефолты в `split`.
- Код-блок не прогонять через `escapeMarkdown` целиком (бэктики экранируются).
- Не хардкодить лимиты; состояние — в `session.state`.
- После правки — LF, коммит. `tsc`/build — на Windows.

### Приёмка
- `git diff` на соответствие ТЗ и флагам TS.
- Смоук: 0 слов → «Стоп-слов нет»; слово в коде (копируется); «Изменить» in-place; удаление последнего → «удалено» → Назад в меню типа.