import db from '@shared/db';
import type { MyContext } from '@shared/types/SessionData';
import type { StopwordCode } from '@shared/types/StopwordCode';
import menuStopwords from "@menus/modules/commands/panel/data/chat/stopwords";
import { Composer } from "grammy";
import common from '@utils/common';
import { editOrReply } from '../helpers';

const clearComposer = new Composer<MyContext>();

/**
 * Очистка стоп-слов конкретного типа
 */
clearComposer.callbackQuery(/^stopwordsClear:(include|blacklist)$/, async (ctx: MyContext) => {
    const type = ctx.callbackQuery!.data!.split(':')[1] as StopwordCode;
    try {
        await db.stopword.clearByType(type);
        await editOrReply(ctx, menuStopwords.clearResult(ctx, type, true));
    } catch (error) {
        console.error("Ошибка при очистке стоп-слов:", error);
        await editOrReply(ctx, menuStopwords.clearResult(ctx, type, false));
    }
});

export default clearComposer;