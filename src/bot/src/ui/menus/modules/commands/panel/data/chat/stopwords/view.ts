import type { Menu } from '@shared/types/Menu';
import type { MyContext } from '@shared/types/SessionData';
import format from '@utils/formatting';
import constants from '@constants';
import { InlineKeyboard } from 'grammy';
import { BASE, typeLabel, type StopwordType } from './shared';

/**
 * Просмотр стоп-слов с пагинацией (perPage слов на страницу).
 */
function view(ctx: MyContext, type: StopwordType, words: string[], page: number): Menu<InlineKeyboard> {
    const perPage = constants.chat.perPage;
    const totalPages = Math.max(1, Math.ceil(words.length / perPage));
    const current = Math.min(Math.max(0, page), totalPages - 1);

    const slice = words.slice(current * perPage, current * perPage + perPage);

    const text = [
        ctx.t(`${BASE}.view.title`),
        ctx.t(`${BASE}.view.path`, { type: typeLabel(ctx, type) })
    ].join('\n\n');

    const keyboard = new InlineKeyboard();

    slice.forEach((word, i) => {
        const index = current * perPage + i;
        keyboard.text(word, `stopwordsWord:${type}:${index}`).row();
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
function pages(ctx: MyContext, type: StopwordType, words: string[], current: number): Menu<InlineKeyboard> {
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

export default {
    view,
    pages
};