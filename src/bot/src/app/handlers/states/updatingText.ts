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
    // Пока висит подтверждение удаления медиа — игнорируем новый ввод, показываем подтверждение снова
    if (ctx.session.pendingText) {
        const menu = menuUpdatingText.confirmMedia(ctx, ctx.session.pendingText.caption.length);
        await ctx.api.editMessageText(ctx.chatId!, ctx.session.other.ids.idForUpdateMessageFromState, menu.text, {
            reply_markup: menu.keyboard,
            parse_mode: "MarkdownV2"
        });
        return;
    }

    let menu;
    const text = ctx.message?.text?.trim()!;

    if (!shared.validateText(text)) menu = menuUpdatingText.updatingText(ctx, false, false, 'format');
    else if (!shared.validateTextLength(text)) menu = menuUpdatingText.updatingText(ctx, false, false, 'length');
    else {
        const hasMedia = (ctx.session.message?.media?.length ?? 0) > 0;

        // Медиа + подпись > 1024: нужен выбор (удалить медиа и изменить / отмена)
        if (hasMedia && text.length > constants.media.maxCharsCaption) {
            ctx.session.pendingText = {
                caption: text,
                entities: ctx.message?.entities as unknown as Prisma.JsonArray,
            };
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