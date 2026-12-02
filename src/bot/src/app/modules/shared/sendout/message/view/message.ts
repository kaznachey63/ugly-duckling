import db from '@shared/db';
import { Composer } from 'grammy';
import menuView from '@menus/modules/shared/sendout/message/view';
import menuMessage from '@menus/modules/shared/sendout/message/main';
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

    await db.message.remove(messageId);
    await ServerManager.restartProcessOrNot(ctx.session.sendout.name!, true);

    const after = await db.message.getMessages(sendoutId);

    // Не осталось сообщений — главное меню (только «Создать»)
    if (!after.length) {
        const menu = menuMessage(ctx, 0, false);
        await ctx.editMessageText(menu.text, {
            reply_markup: menu.keyboard,
            parse_mode: "MarkdownV2"
        });
        return;
    }

    // Переходим на просмотр сообщения с индексом (удалённый − 1)
    let targetIndex = deletedIndex - 1;
    if (targetIndex < 0) targetIndex = 0;
    if (targetIndex > after.length - 1) targetIndex = after.length - 1;

    const target = after[targetIndex]!;
    ctx.session.message = target;

    const prevPosition = targetIndex > 0 ? after[targetIndex - 1]!.position : null;
    const nextPosition = targetIndex < after.length - 1 ? after[targetIndex + 1]!.position : null;

    const menu = menuView.main(
        ctx,
        after.length,
        targetIndex + 1,
        prevPosition!,
        nextPosition!,
        target.position
    );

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