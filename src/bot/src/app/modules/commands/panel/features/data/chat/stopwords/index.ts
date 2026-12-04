import type { MyContext } from '@shared/types/SessionData';
import menuStopwords from "@menus/modules/commands/panel/data/chat/stopwords";
import { Composer } from "grammy";
import createComposer from './create';
import clearComposer from './clear';
import exportComposer from './export';
import viewComposer from './view';

type StopwordType = 'include' | 'blacklist';

const stopwordsComposer = new Composer<MyContext>();

/**
 * Меню стоп-слов (выбор типа)
 */
stopwordsComposer.callbackQuery("stopwordsMenu", async (ctx: MyContext) => {
    const menu = menuStopwords.main(ctx);
    await ctx.editMessageText(menu.text, {
        parse_mode: "MarkdownV2",
        reply_markup: menu.keyboard
    });
});

/**
 * Меню конкретного типа стоп-слов
 */
stopwordsComposer.callbackQuery(/^stopwordsType:(include|blacklist)$/, async (ctx: MyContext) => {
    const type = ctx.callbackQuery!.data!.split(':')[1] as StopwordType;
    const menu = menuStopwords.type(ctx, type);
    await ctx.editMessageText(menu.text, {
        parse_mode: "MarkdownV2",
        reply_markup: menu.keyboard
    });
});

/**
 * Выбор способа создания стоп-слов
 */
stopwordsComposer.callbackQuery(/^stopwordsCreate:(include|blacklist)$/, async (ctx: MyContext) => {
    const type = ctx.callbackQuery!.data!.split(':')[1] as StopwordType;
    const menu = menuStopwords.create(ctx, type);
    await ctx.editMessageText(menu.text, {
        parse_mode: "MarkdownV2",
        reply_markup: menu.keyboard
    });
});

stopwordsComposer.use(createComposer);
stopwordsComposer.use(clearComposer);
stopwordsComposer.use(exportComposer);
stopwordsComposer.use(viewComposer);

export default stopwordsComposer;