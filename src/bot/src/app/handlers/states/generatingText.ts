import type { MyContext } from '@shared/types/SessionData';
import menuGeneratingText from '@menus/handlers/states/generatingText';
import common from '@utils/common';
import { gigaChat } from "@common/services/gigachat/GigaChatInstance";
import shared from './shared';

export default async function generatingText(ctx: MyContext) {
    const result = await gigaChat.ask(ctx.message?.text || "");

    if (!shared.validateTextLength(result)) {
        ctx.session.generate.text = "";
        ctx.session.generate.entities = [];

        const menu = menuGeneratingText.length(ctx);
        common.resetSessionStates(ctx.session);

        await ctx.api.editMessageText(ctx.chatId!, ctx.session.other.ids.idForUpdateMessageFromState, menu.text, {
            reply_markup: menu.keyboard,
            parse_mode: "MarkdownV2"
        });
        return;
    }

    ctx.session.generate.text = result;
    ctx.session.generate.entities = [];

    const menu = menuGeneratingText.generatingText(ctx, result);
    common.resetSessionStates(ctx.session);

    await ctx.api.editMessageText(ctx.chatId!, ctx.session.other.ids.idForUpdateMessageFromState, menu.text, {
        reply_markup: menu.keyboard,
        parse_mode: "MarkdownV2"
    });
}