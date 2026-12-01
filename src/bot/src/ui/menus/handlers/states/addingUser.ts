import type { MyContext } from '@shared/types/SessionData';
import { InlineKeyboard } from "grammy";
import type { Menu } from "@shared/types/Menu";
import format from '@utils/formatting';
import constants from '@common/constants';

/**
 * Результат добавления пользователя
 */
export default function addingUser(ctx: MyContext, result: boolean, validate: boolean, reason?: string): Menu<InlineKeyboard> {
    const text = [ ctx.t("handlers.states.addingUser.path") ];
    const keyboard = new InlineKeyboard();

    if (!validate){
        const reasonKey = `handlers.states.addingUser.invalid.${reason ?? 'format'}`;
        const reasonTitle = ctx.t(reasonKey);
        text.unshift(reasonTitle === reasonKey ? ctx.t("utils.shared.titles.validate") : reasonTitle);
        keyboard
            .url(ctx.t("utils.shared.buttons.instruction"), constants.link.instruction.user.add).row()
            .text(ctx.t("utils.shared.buttons.back"), "mainUser")
        ;
    } 
    else {
        if (result) {
            text.unshift(ctx.t("handlers.states.addingUser.success"));
            keyboard
                .text(ctx.t("utils.shared.buttons.create"), "mainUser").style("success")
                .row().text(ctx.t("utils.shared.buttons.back"), "viewUsers")
            ;
        }
        else {
            text.unshift(ctx.t("handlers.states.addingUser.error"));
            keyboard
                .url(ctx.t("utils.shared.buttons.contactAdmin"), constants.link.tgAdmin)
                .row().text(ctx.t("utils.shared.buttons.back"), "viewUser")
            ;
        }
    }

    return { text: format.escapeMarkdown(text.join('\n\n')), keyboard };
};