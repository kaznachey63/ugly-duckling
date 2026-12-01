import type { MyContext } from '@shared/types/SessionData';
import { InlineKeyboard } from "grammy";
import type { Menu } from "@shared/types/Menu";
import format from '@utils/formatting';

/**
 * Результат обновления времени
 */
export default function updatingTime(ctx: MyContext, resultRestart: boolean, validate: boolean, reason?: string): Menu<InlineKeyboard> {
    const text = [
        ctx.t("handlers.states.updatingTime.path", { call: ctx.session.sendout.call })
    ];
    const keyboard = new InlineKeyboard();

    if (!validate) {
        const reasonKey = `handlers.states.updatingTime.invalid.${reason ?? 'format'}`;
        const reasonTitle = ctx.t(reasonKey);
        text.unshift(reasonTitle === reasonKey ? ctx.t("utils.shared.titles.validate") : reasonTitle);
        keyboard.text(ctx.t("utils.shared.buttons.back"), `mainSchedule:${ctx.session.sendout.id}`);            
    }
    else {
        if (resultRestart) {
            text.unshift(ctx.t("handlers.states.updatingTime.success"));
            keyboard.text(ctx.t("utils.shared.buttons.back"), `viewSchedule:${ctx.session.sendout.id}`);
        }
        else {
            text.unshift(ctx.t("handlers.states.updatingTime.error"));
            keyboard.text(ctx.t("utils.shared.buttons.back"), `mainSchedule:${ctx.session.sendout.id}`);            
        }
    }
    return { text: format.escapeMarkdown(text.join('\n\n')), keyboard };
};