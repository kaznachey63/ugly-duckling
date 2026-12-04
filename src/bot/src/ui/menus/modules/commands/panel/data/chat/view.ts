import type { Menu } from '@shared/types/Menu';
import type { MyContext } from '@shared/types/SessionData';
import format from '@utils/formatting';
import constants from '@constants';
import type { Chat } from "@shared/types/DataBase";
import { InlineKeyboard } from 'grammy';

/**
 * Просмотр чатов с пагинацией
 */
function main(ctx: MyContext, chats: Chat[], page: number): Menu<InlineKeyboard> {
    const perPage = constants.chat.perPage;
    const totalPages = Math.max(1, Math.ceil(chats.length / perPage));
    const current = Math.min(Math.max(0, page), totalPages - 1);

    const slice = chats.slice(current * perPage, current * perPage + perPage);

    const text = [
        ctx.t("modules.commands.panel.data.chat.view.title"),
        ctx.t("modules.commands.panel.data.chat.view.path")
    ].join('\n\n');

    const keyboard = new InlineKeyboard();

    for (const chat of slice) {
        keyboard.url(chat.title!, chat.link!).row();
    }

    // === ПАГИНАЦИЯ (только если страниц больше одной) ===
    if (totalPages > 1) {
        const paginationLabel = `${current + 1}/${totalPages}`;
        const paginationCb = `viewChatsGrid:${current}`;

        if (current > 0) {
            keyboard.text("⬅", `viewChatsPage:${current - 1}`);
        }
        keyboard.text(paginationLabel, paginationCb);
        if (current < totalPages - 1) {
            keyboard.text("➡", `viewChatsPage:${current + 1}`);
        }
        keyboard.row();
    }

    keyboard.text(ctx.t("utils.shared.buttons.back"), "mainChat");

    return { text: format.escapeMarkdown(text), keyboard };
}

/**
 * Сетка страниц для быстрого перехода
 */
function pages(ctx: MyContext, chats: Chat[], current: number): Menu<InlineKeyboard> {
    const perPage = constants.chat.perPage;
    const totalPages = Math.max(1, Math.ceil(chats.length / perPage));

    const text = [
        ctx.t("modules.commands.panel.data.chat.view.pagination.title"),
        ctx.t("modules.commands.panel.data.chat.view.pagination.path")
    ].join('\n\n');

    const keyboard = new InlineKeyboard();

    for (let i = 0; i < totalPages; i++) {
        if (i % 5 == 0) keyboard.row();
        keyboard.text((i + 1).toString(), `viewChatsPage:${i}`);
    }

    keyboard.row().text(ctx.t("utils.shared.buttons.back"), `viewChatsPage:${current}`);

    return { text: format.escapeMarkdown(text), keyboard };
}

export default {
    main,
    pages
};