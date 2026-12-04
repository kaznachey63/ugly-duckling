import db from '@shared/db';
import type { MyContext } from '@shared/types/SessionData';
import menuStopwords from "@menus/modules/commands/panel/data/chat/stopwords";
import { Composer } from "grammy";

type StopwordType = 'include' | 'blacklist';

const clearComposer = new Composer<MyContext>();

/**
 * Вспомогательный вывод меню: редактирует сообщение состояния,
 * при неудаче отправляет новое и запоминает его id.
 */
async function editOrReply(ctx: MyContext, menu: { text: string; keyboard: any }): Promise<void> {
    try {
        await ctx.api.editMessageText(ctx.chatId!, ctx.session.other.ids.idForUpdateMessageFromState, menu.text, {
            reply_markup: menu.keyboard,
            parse_mode: 'MarkdownV2',
        });
    } catch {
        const msg = await ctx.reply(menu.text, { reply_markup: menu.keyboard, parse_mode: 'MarkdownV2' });
        if (typeof msg !== 'boolean' && 'message_id' in msg) {
            ctx.session.other.ids.idForUpdateMessageFromState = msg.message_id;
        }
    }
}

/**
 * Очистка стоп-слов конкретного типа
 */
clearComposer.callbackQuery(/^stopwordsClear:(include|blacklist)$/, async (ctx: MyContext) => {
    const type = ctx.callbackQuery!.data!.split(':')[1] as StopwordType;
    try {
        await db.stopword.clearByType(type);
        await editOrReply(ctx, menuStopwords.result(ctx, type, true));
    } catch (error) {
        console.error("Ошибка при очистке стоп-слов:", error);
        await editOrReply(ctx, menuStopwords.result(ctx, type, false));
    }
});

export default clearComposer;