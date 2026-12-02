import db from '@shared/db';
import { Composer } from 'grammy';
import menuView from '@menus/modules/shared/sendout/message/view';
import { ServerManager } from "@common/services/ServerManager";
import type { MyContext } from '@shared/types/SessionData';
import common from '@utils/common';

const messageComposer = new Composer<MyContext>();

messageComposer.callbackQuery(/^removeMessage:/, async (ctx: MyContext) => {
    if (ctx.session.sendout.mode_active) {
        await common.alertSendoutIsActive(ctx);
        return;
    }

    const sendoutId = ctx.session.sendout.id!;
    const messageId = Number(ctx.callbackQuery?.data?.split(':')[1]!.split('#')[1]);

    const before = await db.message.getMessages(sendoutId);
    const deletedIndex = before.findIndex(m => m.id === messageId);
    const deletedPosition = before[deletedIndex]?.position ?? 0;

    await db.message.remove(messageId);

    const after = await db.message.getMessages(sendoutId);
    const removed = !after.some(m => m.id === messageId);

    let backCallback: string;

    if (removed) {
        await ServerManager.restartProcessOrNot(ctx.session.sendout.name!, true);

        if (!after.length) {
            // Сообщений не осталось — главное меню
            backCallback = `mainMessage:${sendoutId}`;
        }
        else {
            // Просмотр сообщения с индексом (удалённый − 1)
            let targetIndex = deletedIndex - 1;
            if (targetIndex < 0) targetIndex = 0;
            if (targetIndex > after.length - 1) targetIndex = after.length - 1;
            backCallback = `viewMessage:${sendoutId}#${after[targetIndex]!.position}-none`;
        }
    }
    else {
        // Не удалось удалить — возврат на просмотр того сообщения
        backCallback = `viewMessage:${sendoutId}#${deletedPosition}-none`;
    }

    const menu = menuView.removeMessage(ctx, removed, backCallback);
    await ctx.editMessageText(menu.text, {
        reply_markup: menu.keyboard,
        parse_mode: "MarkdownV2"
    });
});

messageComposer.callbackQuery(/^paginationMessages:/, async (ctx: MyContext) => {
    const messages = await db.message.getMessages(ctx.session.sendout.id!);
    const menu = menuView.pagination(ctx, messages);
    await ctx.editMessageText(menu.text, {
        reply_markup: menu.keyboard,
        parse_mode: "MarkdownV2"
    });
});

export default messageComposer;