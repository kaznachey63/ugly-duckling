import db from '@shared/db';
import type { MyContext } from '@shared/types/SessionData';
import menuChat from "@menus/modules/commands/panel/data/chat/main";
import { Composer } from "grammy";
import reuploadComposer from './reupload';
import clearComposer from './clear';
import viewComposer from './view';
import stopwordsComposer from './stopwords';

const chatComposer = new Composer<MyContext>();

/**
 * Главная страница раздела чаты
 */
chatComposer.callbackQuery("mainChat", async (ctx: MyContext) => {
    const menu = menuChat(ctx, (await db.chat.get())?.length!);
    await ctx.editMessageText(menu.text, {
        parse_mode: "MarkdownV2",
        reply_markup: menu.keyboard
    });
});

chatComposer.use(reuploadComposer);
chatComposer.use(clearComposer);
chatComposer.use(viewComposer);
chatComposer.use(stopwordsComposer);

export default chatComposer;