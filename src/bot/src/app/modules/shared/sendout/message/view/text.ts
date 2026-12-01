import { Composer } from 'grammy';
import menuView from '@menus/modules/shared/sendout/message/view';
import menuUpdatingText from '@menus/handlers/states/updatingText';
import type { MyContext } from '@shared/types/SessionData';
import db from '@shared/db';
import common from '@utils/common';
import { ServerManager } from "@common/services/ServerManager";
import type { Prisma } from '@shared/db/generated/client';

const textComposer = new Composer<MyContext>();

textComposer.callbackQuery(/^updateText:/, async (ctx: MyContext) => {
    if (ctx.session.sendout.mode_active) {
        await common.alertSendoutIsActive(ctx);
        return;
    }

    ctx.session.state.updatingText = true;
    ctx.session.message = (await db.message.getById(Number(ctx.callbackQuery?.data?.split('#')[1])))!;
    const menu = menuView.updateText(ctx);

    // Сохранение айди для последующего редактирования этого же сообщения
    const msg = await ctx.editMessageText(menu.text, {
        reply_markup: menu.keyboard,
        parse_mode: "MarkdownV2"
    });

    if (typeof msg !== "boolean" && "message_id" in msg) {
        ctx.session.other.ids.idForUpdateMessageFromState = msg.message_id;
    }
});

/**
 * Подтверждение удаления медиа и изменения текста (или отмена)
 */
textComposer.callbackQuery(/^confirmUpdateText:(\d+)-(yes|no)$/, async (ctx: MyContext) => {
    if (ctx.session.sendout.mode_active) {
        await common.alertSendoutIsActive(ctx);
        return;
    }

    const action = ctx.callbackQuery!.data!.split('-')[1];

    if (action === 'no') {
        // Отмена: возвращаемся к вводу текста
        ctx.session.pendingText = null;
        ctx.session.state.updatingText = true;

        const menu = menuView.updateText(ctx);
        const msg = await ctx.editMessageText(menu.text, {
            reply_markup: menu.keyboard,
            parse_mode: "MarkdownV2"
        });
        if (typeof msg !== "boolean" && "message_id" in msg) {
            ctx.session.other.ids.idForUpdateMessageFromState = msg.message_id;
        }
        return;
    }

    // Подтверждение: удаляем медиа и меняем текст
    try {
        const pending = ctx.session.pendingText;
        const messageId = ctx.session.message?.id!;

        if (!pending || !messageId) throw new Error('Нет данных для изменения');

        await db.media.clear(messageId);
        await db.message.update({
            id: messageId,
            caption: pending.caption,
            entities: pending.entities as unknown as Prisma.JsonArray,
        });

        ctx.session.message.media = [];
        ctx.session.message.caption = pending.caption;
        ctx.session.pendingText = null;

        const menu = menuUpdatingText.updatingText(ctx, await ServerManager.restartProcessOrNot(ctx.session.sendout.name!, true), true);
        common.resetSessionStates(ctx.session);

        await ctx.editMessageText(ctx.chatId!, ctx.session.other.ids.idForUpdateMessageFromState, menu.text, {
            reply_markup: menu.keyboard,
            parse_mode: "MarkdownV2"
        });
    } catch (error) {
        console.error('Ошибка при подтверждении изменения текста:', error);
        ctx.session.pendingText = null;
        common.resetSessionStates(ctx.session);

        const menu = menuUpdatingText.updatingText(ctx, false, false);
        await ctx.editMessageText(ctx.chatId!, ctx.session.other.ids.idForUpdateMessageFromState, menu.text, {
            reply_markup: menu.keyboard,
            parse_mode: "MarkdownV2"
        });
    }
});

export default textComposer;