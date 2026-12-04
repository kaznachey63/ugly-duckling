import db from '@shared/db';
import type { MyContext } from '@shared/types/SessionData';
import menuReupload from "@menus/modules/commands/panel/data/chat/reupload";
import { ServerManager } from "@common/services/ServerManager";
import { Composer } from "grammy";

const reuploadComposer = new Composer<MyContext>();

/**
 * Обработка переформирования чатов
 */
reuploadComposer.callbackQuery("reuploadChats", async (ctx: MyContext) => {
    await ctx.editMessageText(ctx.t("utils.shared.processing"));

    const processName = "ugly-duckling-parser.service";
    let success = false;
    try {
        const code = await ServerManager.startProcessAndWait(processName);
        const chats = await db.chat.get();
        success = code === 0 && chats!.length > 0;
    } catch (e) {
        console.error("reuploadChats:", e);
    }

    const menu = menuReupload(ctx, success);
    await ctx.editMessageText(menu.text, {
        parse_mode: "MarkdownV2",
        reply_markup: menu.keyboard,
    });
});

export default reuploadComposer;