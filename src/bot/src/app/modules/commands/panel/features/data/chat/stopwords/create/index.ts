import type { MyContext } from '@shared/types/SessionData';
import menuStopwords from "@menus/modules/commands/panel/data/chat/stopwords";
import { Composer } from "grammy";
import common from '@utils/common';
import importComposer from './import';

type StopwordType = 'include' | 'blacklist';

const createComposer = new Composer<MyContext>();

/**
 * Ручной ввод стоп-слов
 */
createComposer.callbackQuery(/^stopwordsHand:(include|blacklist)$/, async (ctx: MyContext) => {
    const type = ctx.callbackQuery!.data!.split(':')[1] as StopwordType;
    ctx.session.stopword.type = type;
    common.resetSessionStates(ctx.session);
    ctx.session.state.addingStopword = true;

    const menu = menuStopwords.hand(ctx, type);
    const msg = await ctx.editMessageText(menu.text, {
        reply_markup: menu.keyboard,
        parse_mode: "MarkdownV2"
    });

    // Сохранение айди для последующего редактирования этого же сообщения
    if (typeof msg !== "boolean" && "message_id" in msg) {
        ctx.session.other.ids.idForUpdateMessageFromState = msg.message_id;
    }
});

createComposer.use(importComposer);

export default createComposer;