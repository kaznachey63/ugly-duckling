import db from '@shared/db';
import type { MyContext } from '@shared/types/SessionData';
import menuStopwords from "@menus/modules/commands/panel/data/chat/stopwords";
import { Composer } from "grammy";

type StopwordType = 'include' | 'blacklist';

const viewComposer = new Composer<MyContext>();

/**
 * Просмотр стоп-слов (пагинация)
 */
viewComposer.callbackQuery(/^stopwordsView:(include|blacklist):(\d+)$/, async (ctx: MyContext) => {
    const [, typeRaw, pageRaw] = ctx.callbackQuery!.data!.split(':');
    const type = typeRaw as StopwordType;
    const page = Number(pageRaw ?? 0);
    const words = await db.stopword.getByType(type);
    const menu = menuStopwords.view(ctx, type, words, page);
    await ctx.editMessageText(menu.text, {
        parse_mode: "MarkdownV2",
        reply_markup: menu.keyboard
    });
});

/**
 * Сетка страниц просмотра стоп-слов
 */
viewComposer.callbackQuery(/^stopwordsViewGrid:(include|blacklist):(\d+)$/, async (ctx: MyContext) => {
    const [, typeRaw, currentRaw] = ctx.callbackQuery!.data!.split(':');
    const type = typeRaw as StopwordType;
    const current = Number(currentRaw ?? 0);
    const words = await db.stopword.getByType(type);
    const menu = menuStopwords.pages(ctx, type, words, current);
    await ctx.editMessageText(menu.text, {
        parse_mode: "MarkdownV2",
        reply_markup: menu.keyboard
    });
});

/**
 * Клик по слову — только отображение (удаление/изменение доработаем позже).
 * No-op: подтверждаем нажатие, чтобы убрать спиннер, ничего не меняем.
 */
viewComposer.callbackQuery(/^stopwordsWord:(include|blacklist):(\d+)$/, async (ctx: MyContext) => {
    await ctx.answerCallbackQuery();
});

export default viewComposer;