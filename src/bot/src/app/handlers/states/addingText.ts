import db from '@shared/db';
import type { MyContext } from '@shared/types/SessionData';
import menuAddingText from '@menus/handlers/states/addingText';
import { ServerManager } from "@common/services/ServerManager";
import common from '@utils/common';
import type { Message } from "@shared/types/DataBase";
import type { Prisma } from '@shared/db/generated/client';
import shared from './shared';

export default async function addingText(ctx: MyContext) {
    let menu;
    const text = ctx.message?.text?.trim()!;
    if (!shared.validateText(text)) {
        menu = menuAddingText(ctx, false, false, 'format');
    }
    else if (!shared.validateTextLength(text)) {
        menu = menuAddingText(ctx, false, false, 'length');
    }
    else {
        const message: Message = {
            caption: ctx.message?.text!.trim()!,
            entities: ctx.message?.entities! as unknown as Prisma.JsonArray,
            sendout_id: ctx.session.sendout.id!
        };
        
        await db.message.create(message);

        menu = menuAddingText(ctx, await ServerManager.restartProcessOrNot(ctx.session.sendout.name!, true), true);
        common.resetSessionStates(ctx.session);
    }
   
    await ctx.api.editMessageText(ctx.chatId!, ctx.session.other.ids.idForUpdateMessageFromState, menu.text, {
        reply_markup: menu.keyboard,
        parse_mode: "MarkdownV2"
    });
}