import db from '@shared/db';
import type { MyContext } from '@shared/types/SessionData';
import menuStopwords from "@menus/modules/commands/panel/data/chat/stopwords";
import { Composer } from "grammy";
import common from '@utils/common';

type StopwordType = 'include' | 'blacklist';

const importComposer = new Composer<MyContext>();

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
 * Импорт стоп-слов из файла
 */
importComposer.callbackQuery(/^stopwordsImport:(include|blacklist)$/, async (ctx: MyContext) => {
    const type = ctx.callbackQuery!.data!.split(':')[1] as StopwordType;
    ctx.session.stopword.type = type;
    ctx.session.import = { items: [] };
    common.resetSessionStates(ctx.session);
    ctx.session.state.importingStopword = true;

    const menu = menuStopwords.importMenu(ctx, type);
    const msg = await ctx.editMessageText(menu.text, {
        reply_markup: menu.keyboard,
        parse_mode: "MarkdownV2"
    });

    // Сохранение айди для последующего редактирования этого же сообщения
    if (typeof msg !== "boolean" && "message_id" in msg) {
        ctx.session.other.ids.idForUpdateMessageFromState = msg.message_id;
    }
});

/**
 * Применение импорта стоп-слов (дозаписать / заменить)
 */
importComposer.callbackQuery(/^applyImportStopwords:(include|blacklist)-(append|replace)$/, async (ctx: MyContext) => {
    const [typePart, modeRaw] = ctx.callbackQuery!.data!.split('-');
    const type = typePart!.split(':')[1] as StopwordType;
    const mode = modeRaw as 'append' | 'replace';

    const items = ctx.session.import.items;

    try {
        if (mode === 'replace') {
            await db.stopword.clearByType(type);
        }
        await db.stopword.insertByType(type, items);
        ctx.session.import = { items: [] };
        await editOrReply(ctx, menuStopwords.result(ctx, type, true));
    } catch (error) {
        console.error("Ошибка при применении импорта стоп-слов:", error);
        await editOrReply(ctx, menuStopwords.result(ctx, type, false));
    }
});

export default importComposer;