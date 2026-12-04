import db from '@shared/db';
import type { MyContext } from '@shared/types/SessionData';
import type { StopwordCode } from '@shared/types/StopwordCode';
import menuStopwords from "@menus/modules/commands/panel/data/chat/stopwords";
import { Composer } from "grammy";
import common from '@utils/common';
import { editOrReply } from '../helpers';
import createComposer from './create';
import clearComposer from './clear';
import exportComposer from './export';
import viewComposer from './view';

const stopwordsComposer = new Composer<MyContext>();

/**
 * Меню стоп-слов (выбор типа)
 */
stopwordsComposer.callbackQuery("stopwordsMenu", async (ctx: MyContext) => {
    await editOrReply(ctx, menuStopwords.main(ctx));
});

/**
 * Меню конкретного типа стоп-слов
 */
stopwordsComposer.callbackQuery(/^stopwordsType:(include|blacklist)$/, async (ctx: MyContext) => {
    const type = ctx.callbackQuery!.data!.split(':')[1] as StopwordCode;
    common.resetSessionStates(ctx.session);
    const count = (await db.stopword.getByType(type)).length;
    await editOrReply(ctx, menuStopwords.type(ctx, type, count));
});

stopwordsComposer.use(createComposer);
stopwordsComposer.use(clearComposer);
stopwordsComposer.use(exportComposer);
stopwordsComposer.use(viewComposer);

export default stopwordsComposer;