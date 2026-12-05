import type { Menu } from '@shared/types/Menu';
import type { MyContext } from '@shared/types/SessionData';
import format from '@utils/formatting';
import constants from '@constants';
import { InlineKeyboard } from 'grammy';
import { BASE, typeLabel, type StopwordCode } from './shared';

/**
 * Просмотр стоп-слов с пагинацией (perPage слов на страницу).
 */
function view(ctx: MyContext, type: StopwordCode, words: { id: number; word: string }[], page: number): Menu<InlineKeyboard> {
    const perPage = constants.chat.perPage;
    const totalPages = Math.max(1, Math.ceil(words.length / perPage));
    const current = Math.min(Math.max(0, page), totalPages - 1);

    const slice = words.slice(current * perPage, current * perPage + perPage);

    const text = [
        ctx.t(`${BASE}.view.title`),
        ctx.t(`${BASE}.view.path`, { type: typeLabel(ctx, type) })
    ].join('\n\n');

    const keyboard = new InlineKeyboard();

    slice.forEach(({ id, word }) => {
        keyboard.text(word, `stopwordsWord:${type}:${id}`).row();
    });

    // === ПАГИНАЦИЯ (только если страниц больше одной) ===
    if (totalPages > 1) {
        const paginationLabel = `${current + 1}/${totalPages}`;
        const paginationCb = `stopwordsViewGrid:${type}:${current}`;

        if (current > 0) {
            keyboard.text("⬅", `stopwordsView:${type}:${current - 1}`);
        }
        keyboard.text(paginationLabel, paginationCb);
        if (current < totalPages - 1) {
            keyboard.text("➡", `stopwordsView:${type}:${current + 1}`);
        }

        keyboard.row();
    }

    keyboard.text(ctx.t("utils.shared.buttons.back"), `stopwordsType:${type}`);

    return { text: format.escapeMarkdown(text), keyboard };
}

/**
 * Сетка страниц для быстрого перехода.
 */
function pages(ctx: MyContext, type: StopwordCode, words: { id: number; word: string }[], current: number): Menu<InlineKeyboard> {
    const perPage = constants.chat.perPage;
    const totalPages = Math.max(1, Math.ceil(words.length / perPage));

    const text = [
        ctx.t(`${BASE}.view.pagination.title`),
        ctx.t(`${BASE}.view.pagination.path`, { type: typeLabel(ctx, type) })
    ].join('\n\n');

    const keyboard = new InlineKeyboard();

    for (let i = 0; i < totalPages; i++) {
        if (i % 5 === 0) keyboard.row();
        keyboard.text((i + 1).toString(), `stopwordsView:${type}:${i}`);
    }

    keyboard.row().text(ctx.t("utils.shared.buttons.back"), `stopwordsView:${type}:${current}`);

    return { text: format.escapeMarkdown(text), keyboard };
}

/**
 * Выбранное слово: выбор действия (изменить / удалить).
 */
function updateOrRemove(ctx: MyContext, type: StopwordCode, word: string, id: number, page: number): Menu<InlineKeyboard> {
    const safeTitle = format.escapeMarkdown(ctx.t(`${BASE}.view.updateOrRemove.title`));
    const safePath = format.escapeMarkdown(ctx.t(`${BASE}.view.updateOrRemove.path`, { type: typeLabel(ctx, type) }));

    const text = `${safeTitle}\n\`\`\`\n${word}\n\`\`\`\n\n${safePath}`;

    const keyboard = new InlineKeyboard()
        .text(ctx.t("utils.shared.buttons.update"), `updateStopword:${type}#${id}`)
        .text(ctx.t("utils.shared.buttons.remove"), `removeStopword:${type}#${id}`).style("danger").row()
        .text(ctx.t("utils.shared.buttons.back"), `stopwordsView:${type}:${page}`);

    return { text, keyboard };
}

/**
 * Экран изменения слова (ожидание ввода).
 */
function update(ctx: MyContext, type: StopwordCode, word: string, id: number): Menu<InlineKeyboard> {
    const safeTitle = format.escapeMarkdown(ctx.t(`${BASE}.view.update.title`, { type: typeLabel(ctx, type) }));
    const safePath = format.escapeMarkdown(ctx.t(`${BASE}.view.update.path`, { type: typeLabel(ctx, type) }));

    const text = `${safeTitle}\n\`\`\`\n${word}\n\`\`\`\n\n${safePath}`;

    const keyboard = new InlineKeyboard()
        .text(ctx.t("utils.shared.buttons.back"), `stopwordsWord:${type}:${id}`);

    return { text, keyboard };
}

/**
 * Результат удаления слова.
 */
function remove(ctx: MyContext, type: StopwordCode, success: boolean, page: number, last: boolean): Menu<InlineKeyboard> {
    const text = [
        success
            ? ctx.t(`${BASE}.view.remove.success`)
            : ctx.t(`${BASE}.view.remove.error`),
        ctx.t(`${BASE}.view.remove.path`, { type: typeLabel(ctx, type) })
    ].join('\n\n');

    const back = last ? `stopwordsType:${type}` : `stopwordsView:${type}:${page}`;

    const keyboard = new InlineKeyboard()
        .text(ctx.t("utils.shared.buttons.back"), back);

    return { text: format.escapeMarkdown(text), keyboard };
}

/**
 * Результат изменения слова (успех).
 */
function updateResult(ctx: MyContext, type: StopwordCode, success: boolean, page: number): Menu<InlineKeyboard> {
    const text = [
        success
            ? ctx.t(`${BASE}.view.update.success`)
            : ctx.t(`${BASE}.view.update.error`),
        ctx.t(`${BASE}.view.update.path`, { type: typeLabel(ctx, type) })
    ].join('\n\n');

    const keyboard = new InlineKeyboard()
        .text(ctx.t("utils.shared.buttons.back"), `stopwordsView:${type}:${page}`);

    return { text: format.escapeMarkdown(text), keyboard };
}

/**
 * Ошибка ввода при изменении слова.
 */
function updateError(ctx: MyContext, type: StopwordCode, page: number): Menu<InlineKeyboard> {
    const text = [
        ctx.t(`${BASE}.view.update.invalid`),
        ctx.t(`${BASE}.view.update.path`, { type: typeLabel(ctx, type) })
    ].join('\n\n');

    const keyboard = new InlineKeyboard()
        .text(ctx.t("utils.shared.buttons.back"), `stopwordsView:${type}:${page}`);

    return { text: format.escapeMarkdown(text), keyboard };
}

export default {
    view,
    pages,
    updateOrRemove,
    update,
    remove,
    updateResult,
    updateError
};
