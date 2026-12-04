import db from '@shared/db';
import type { MyContext } from '@shared/types/SessionData';
import menuStopwords from '@menus/modules/commands/panel/data/chat/stopwords';
import common from '@utils/common';

/**
 * Состояние: ручной ввод стоп-слов.
 * Разбивает присланный текст на строки, сохраняет их в БД выбранного типа.
 */
export default async function addingStopword(ctx: MyContext) {
    const type = ctx.session.stopword.type;

    const rawText = ctx.message?.text;

    let menu;
    if (!rawText) {
        // Прислали не текст (фото/файл) — показываем информативное меню
        menu = menuStopwords.handError(ctx, type);
    } else {
        const words = rawText
            .split('\n')
            .map(line => line.trim())
            .filter(Boolean);

        if (!words.length) {
            menu = menuStopwords.result(ctx, type, false);
        } else {
            await db.stopword.insertByType(type, words);
            common.resetSessionStates(ctx.session);
            menu = menuStopwords.result(ctx, type, true);
        }
    }

    try {
        await ctx.api.editMessageText(ctx.chatId!, ctx.session.other.ids.idForUpdateMessageFromState, menu.text, {
            reply_markup: menu.keyboard,
            parse_mode: "MarkdownV2"
        });
    } catch { }
}