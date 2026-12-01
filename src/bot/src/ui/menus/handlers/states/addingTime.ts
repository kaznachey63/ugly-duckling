import type { MyContext } from '@shared/types/SessionData';
import { InlineKeyboard } from "grammy";
import type { Menu } from "@shared/types/Menu";
import format from '@utils/formatting';
import constants from '@common/constants';

/**
 * Результат добавления времени
 */
export default function addingTime(ctx: MyContext, result: boolean, validate: boolean, reason?: string): Menu<InlineKeyboard> {
    const text = [
        ctx.t("handlers.states.addingTime.path", { call: ctx.session.sendout.call })
    ];
    const keyboard = new InlineKeyboard();

    if (!validate) {
        const reasonKey = `handlers.states.addingTime.invalid.${reason ?? 'format'}`;
        const reasonTitle = ctx.t(reasonKey);
        text.unshift(reasonTitle === reasonKey ? ctx.t("utils.shared.titles.validate") : reasonTitle);
        keyboard
            .url(ctx.t("utils.shared.buttons.instruction"), constants.link.instruction.time.add).row()
            .text(ctx.t("utils.shared.buttons.back"), `mainSchedule:${ctx.session.sendout.id}`)
        ;            
    }
    else {
        if (result) {
            text.unshift(ctx.t("handlers.states.addingTime.success"));
            keyboard
                .text(ctx.t("utils.shared.buttons.create"), `createTime:${ctx.session.sendout.id}`).style("success")
                .row().text(ctx.t("utils.shared.buttons.back"), `viewSchedule:${ctx.session.sendout.id}`)
            ;
        }
        else {
            text.unshift(ctx.t("handlers.states.addingTime.error"));
            keyboard
                .url(ctx.t("utils.shared.buttons.contactAdmin"), constants.link.tgAdmin)
                .row().text(ctx.t("utils.shared.buttons.back"), `mainSchedule:${ctx.session.sendout.id}`)
            ;            
        }
    }
    return { text: format.escapeMarkdown(text.join('\n\n')), keyboard };
};