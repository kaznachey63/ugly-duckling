import db from '@shared/db';
import type { MyContext } from '@shared/types/SessionData';
import type { StopwordCode } from '@shared/types/StopwordCode';
import menuStopwords from "@menus/modules/commands/panel/data/chat/stopwords";
import { Composer } from "grammy";
import common from '@utils/common';
import { editOrReply } from '../../helpers';

const importComposer = new Composer<MyContext>();

/**
 * Импорт стоп-слов из файла
 */
importComposer.callbackQuery(/^stopwordsImport:(include|blacklist)$/, async (ctx: MyContext) => {
    const type = ctx.callbackQuery!.data!.split(':')[1] as StopwordCode;
    ctx.session.stopword.type = type;
    ctx.session.import = { items: [] };
    common.resetSessionStates(ctx.session);
    ctx.session.state.importingStopword = true;

    await editOrReply(ctx, menuStopwords.importMenu(ctx, type));
});

/**
 * Применение импорта стоп-слов (дозаписать / заменить)
 */
importComposer.callbackQuery(/^applyImportStopwords:(include|blacklist)-(append|replace)$/, async (ctx: MyContext) => {
    const [typePart, modeRaw] = ctx.callbackQuery!.data!.split('-');
    const type = typePart!.split(':')[1] as StopwordCode;
    const mode = modeRaw as 'append' | 'replace';

    const items = ctx.session.import.items;

    try {
        if (!items.length) throw new Error('Нет данных для импорта');

        // Процесс небыстрый — показываем «обработку»
        try {
            await ctx.api.editMessageText(ctx.chatId!, ctx.session.other.ids.idForUpdateMessageFromState, ctx.t("utils.shared.processing"));
        } catch { }

        if (mode === 'replace') {
            await db.stopword.clearByType(type);
        }
        await db.stopword.insertByType(type, items);
        ctx.session.import = { items: [] };

        await editOrReply(ctx, menuStopwords.importResult(ctx, type, true));
    } catch (error) {
        console.error("Ошибка при применении импорта стоп-слов:", error);
        ctx.session.import = { items: [] };
        await editOrReply(ctx, menuStopwords.importResult(ctx, type, false));
    }
});

export default importComposer;