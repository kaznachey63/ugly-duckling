import db from '@shared/db';
import type { MyContext } from '@shared/types/SessionData';
import menuView from "@menus/modules/commands/panel/data/chat/view";
import { Composer } from "grammy";
import { editOrReply } from '../helpers';

const viewComposer = new Composer<MyContext>();

/**
 * Просмотр чатов (пагинация)
 */
viewComposer.callbackQuery(/^viewChatsPage:/, async (ctx: MyContext) => {
    const page = Number(ctx.callbackQuery?.data?.split(':')[1] ?? 0);
    const chats = (await db.chat.get()) ?? [];
    await editOrReply(ctx, menuView.main(ctx, chats, page));
});

/**
 * Сетка страниц для быстрого перехода
 */
viewComposer.callbackQuery(/^viewChatsGrid:/, async (ctx: MyContext) => {
    const current = Number(ctx.callbackQuery?.data?.split(':')[1] ?? 0);
    const chats = (await db.chat.get()) ?? [];
    await editOrReply(ctx, menuView.pages(ctx, chats, current));
});

export default viewComposer;