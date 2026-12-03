import db from '@shared/db';
import type { MyContext } from '@shared/types/SessionData';
import menuChat from "@menus/modules/commands/panel/data/chat/main";
import menuView from "@menus/modules/commands/panel/data/chat/view";
import menuStopwords from "@menus/modules/commands/panel/data/chat/stopwords";
import { Composer } from "grammy";
import controlComposer from './control';

const chatComposer = new Composer<MyContext>();

/**
 * Главная страница раздела чаты
 */
chatComposer.callbackQuery("mainChat", async (ctx: MyContext) => {
    const menu = menuChat(ctx, (await db.chat.get())?.length!);
    await ctx.editMessageText(menu.text, {
        parse_mode: "MarkdownV2",
        reply_markup: menu.keyboard
    });
});

/**
 * Просмотр чатов (пагинация)
 */
chatComposer.callbackQuery(/^viewChatsPage:/, async (ctx: MyContext) => {
    const page = Number(ctx.callbackQuery?.data?.split(':')[1] ?? 0);
    const chats = (await db.chat.get()) ?? [];
    const menu = menuView.main(ctx, chats, page);
    await ctx.editMessageText(menu.text, {
        parse_mode: "MarkdownV2",
        reply_markup: menu.keyboard
    });
});

/**
 * Сетка страниц для быстрого перехода
 */
chatComposer.callbackQuery(/^viewChatsGrid:/, async (ctx: MyContext) => {
    const current = Number(ctx.callbackQuery?.data?.split(':')[1] ?? 0);
    const chats = (await db.chat.get()) ?? [];
    const menu = menuView.pages(ctx, chats, current);
    await ctx.editMessageText(menu.text, {
        parse_mode: "MarkdownV2",
        reply_markup: menu.keyboard
    });
});

/**
 * Меню стоп-слов
 */
chatComposer.callbackQuery("stopwordsMenu", async (ctx: MyContext) => {
    const menu = menuStopwords.main(ctx);
    await ctx.editMessageText(menu.text, {
        parse_mode: "MarkdownV2",
        reply_markup: menu.keyboard
    });
});

/**
 * Включённые стоп-слова (заглушка)
 */
chatComposer.callbackQuery("stopwordsInclude", async (ctx: MyContext) => {
    const menu = menuStopwords.inDevelopment(ctx);
    await ctx.editMessageText(menu.text, {
        parse_mode: "MarkdownV2",
        reply_markup: menu.keyboard
    });
});

/**
 * Исключённые стоп-слова (заглушка)
 */
chatComposer.callbackQuery("stopwordsExclude", async (ctx: MyContext) => {
    const menu = menuStopwords.inDevelopment(ctx);
    await ctx.editMessageText(menu.text, {
        parse_mode: "MarkdownV2",
        reply_markup: menu.keyboard
    });
});

chatComposer.use(controlComposer);

export default chatComposer;