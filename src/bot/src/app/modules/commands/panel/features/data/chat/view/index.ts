import db from '@shared/db';
import type { MyContext } from '@shared/types/SessionData';
import menuView from "@menus/modules/commands/panel/data/chat/view";
import { Composer } from "grammy";

const viewComposer = new Composer<MyContext>();

/**
 * Просмотр чатов (пагинация)
 */
viewComposer.callbackQuery(/^viewChatsPage:/, async (ctx: MyContext) => {
    const page = Number(ctx.callbackQuery?.data?.split(':')[1] ?? 0);
    const chats = (await db.chat.get()) ?? [];
    const menu = menuView.main(ctx, chats, page);
    await ctx.editMessageText(menu.text, {
        parse_mode: "MarkdownV2",
        reply_markup: menu.keyboard
    });
});

/**
 * Сетка страниц для быстрого перехода
 */
viewComposer.callbackQuery(/^viewChatsGrid:/, async (ctx: MyContext) => {
    const current = Number(ctx.callbackQuery?.data?.split(':')[1] ?? 0);
    const chats = (await db.chat.get()) ?? [];
    const menu = menuView.pages(ctx, chats, current);
    await ctx.editMessageText(menu.text, {
        parse_mode: "MarkdownV2",
        reply_markup: menu.keyboard
    });
});

export default viewComposer;