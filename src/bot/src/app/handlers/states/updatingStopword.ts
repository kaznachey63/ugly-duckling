import db from '@shared/db';
import type { MyContext } from '@shared/types/SessionData';
import type { StopwordCode } from '@shared/types/StopwordCode';
import menuStopwords from '@menus/modules/commands/panel/data/chat/stopwords';
import common from '@utils/common';

/**
 * Состояние: изменение стоп-слова (in-place по id).
 * Валидный ввод — одно слово/фраза в одну строку (trim, без \n).
 */
export default async function updatingStopword(ctx: MyContext) {
    const type = ctx.session.stopword.type as StopwordCode;
    const id = ctx.session.stopword.id;
    const page = ctx.session.stopword.page;

    const rawText = ctx.message?.text;

    let menu;
    if (!rawText || !rawText.trim() || rawText.includes('\n')) {
        // Пусто / не текст / многострочие — меню ошибки
        menu = menuStopwords.updateError(ctx, type, page);
    } else {
        const word = rawText.trim();
        await db.stopword.update(id, word);
        common.resetSessionStates(ctx.session);
        menu = menuStopwords.updateResult(ctx, type, true, page);
    }

    try {
        await ctx.api.editMessageText(ctx.chatId!, ctx.session.other.ids.idForUpdateMessageFromState, menu.text, {
            reply_markup: menu.keyboard,
            parse_mode: "MarkdownV2"
        });
    } catch { }
}
