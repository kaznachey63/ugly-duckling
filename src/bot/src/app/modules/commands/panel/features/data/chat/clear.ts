import db from '@shared/db';
import type { MyContext } from '@shared/types/SessionData';
import menuClear from "@menus/modules/commands/panel/data/chat/clear";
import { Composer } from "grammy";

const clearComposer = new Composer<MyContext>();

/**
 * Обработка очистки чатов
 */
clearComposer.callbackQuery("clearChats", async (ctx: MyContext) => {
    await ctx.editMessageText(ctx.t("utils.shared.processing"));
    await db.chat.clear();

    const menu = menuClear(ctx, (await db.chat.get())?.length!);
    await ctx.editMessageText(menu.text, {
        parse_mode: "MarkdownV2",
        reply_markup: menu.keyboard
    });
});

export default clearComposer;