import db from '@shared/db';
import type { MyContext } from '@shared/types/SessionData';
import menuUpdatingText from '@menus/handlers/states/updatingText';
import { ServerManager } from "@common/services/ServerManager";
import common from '@utils/common';
import constants from '@constants';
import type { Message } from "@shared/types/DataBase";
import type { Prisma } from '@shared/db/generated/client';
import shared from './shared';

export default async function updatingText(ctx: MyContext) {
    let menu;
    const text = ctx.message?.text?.trim()!;

    if (!shared.validateText(text)) menu = menuUpdatingText.updatingText(ctx, false, false, 'format');
    else if (!shared.validateTextLength(text)) menu = menuUpdatingText.updatingText(ctx, false, false, 'length');
    else {
        const hasMedia = (ctx.session.message?.media?.length ?? 0) > 0;

        // Медиа + подпись > 1024: сохраняем черновик и показываем подтверждение.
        // updatingText выключаем, чтобы ввод больше не перехватывался (сообщения игнорируются).
        if (hasMedia && text.length > constants.media.maxCharsCaption) {
            ctx.session.pendingText = {
                caption: text,
                entities: ctx.message?.entities as unknown as Prisma.JsonArray,
            };
            ctx.session.state.updatingText = false;

            menu = menuUpdatingText.confirmMedia(ctx, text.length);

            await ctx.api.editMessageText(ctx.chatId!, ctx.session.other.ids.idForUpdateMessageFromState, menu.text, {
                reply_markup: menu.keyboard,
                parse_mode: "MarkdownV2"
            });
            return;
        }

        const formatMessage: Message = {
            id: ctx.session.message?.id!,
            caption: text,
            entities: ctx.message?.entities as unknown as Prisma.JsonArray,
        }

        await db.message.update(formatMessage);

        menu = menuUpdatingText.updatingText(ctx, await ServerManager.restartProcessOrNot(ctx.session.sendout.name!, true), true);
        common.resetSessionStates(ctx.session);
    }

    await ctx.api.editMessageText(ctx.chatId!, ctx.session.other.ids.idForUpdateMessageFromState, menu.text, {
        reply_markup: menu.keyboard,
        parse_mode: "MarkdownV2"
    });
}