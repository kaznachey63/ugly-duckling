import type { MyContext } from '@shared/types/SessionData';
import type { StopwordCode } from '@shared/types/StopwordCode';
import menuStopwords from "@menus/modules/commands/panel/data/chat/stopwords";
import { Composer } from "grammy";
import common from '@utils/common';
import { editOrReply } from '../../helpers';
import importComposer from './import';

const createComposer = new Composer<MyContext>();

/**
 * Выбор способа создания стоп-слов (главное меню создания)
 */
createComposer.callbackQuery(/^stopwordsCreate:(include|blacklist)$/, async (ctx: MyContext) => {
    const type = ctx.callbackQuery!.data!.split(':')[1] as StopwordCode;
    await editOrReply(ctx, menuStopwords.create(ctx, type));
});

/**
 * Ручной ввод стоп-слов
 */
createComposer.callbackQuery(/^stopwordsHand:(include|blacklist)$/, async (ctx: MyContext) => {
    const type = ctx.callbackQuery!.data!.split(':')[1] as StopwordCode;
    ctx.session.stopword.type = type;
    common.resetSessionStates(ctx.session);
    ctx.session.state.addingStopword = true;

    await editOrReply(ctx, menuStopwords.hand(ctx, type));
});

createComposer.use(importComposer);

export default createComposer;