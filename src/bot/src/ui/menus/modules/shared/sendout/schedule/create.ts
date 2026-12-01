import type { MyContext } from '@shared/types/SessionData';
import { InlineKeyboard } from "grammy";
import type { Menu } from "@shared/types/Menu";
import format from '@utils/formatting';
import constants from "@common/constants";

/**
 * Меню выбора способа добавления времени (ручной ввод / импорт)
 */
function main(ctx: MyContext): Menu<InlineKeyboard> {
    const text = [
        ctx.t("modules.shared.sendout.view.schedule.create.main.title"),
        ctx.t("modules.shared.sendout.view.schedule.create.main.path", { call: ctx.session.sendout.call, menu: ctx.session.isAdmin ? ctx.t("utils.shared.titles.panel") : ctx.t("utils.shared.titles.cabinet") }),
    ].join('\n\n');

    const keyboard = new InlineKeyboard()
        .text(ctx.t("utils.shared.buttons.hand"), `handTime:${ctx.session.sendout.id}`).style("success").row()
        .text(ctx.t("utils.shared.buttons.import"), `importSchedule:${ctx.session.sendout.id}`).row()
        .text(ctx.t("utils.shared.buttons.back"), `mainSchedule:${ctx.session.sendout.id}`)
    ;
    return { text: format.escapeMarkdown(text), keyboard }
}

/**
 * Меню ручного ввода времени
 */
function hand(ctx: MyContext): Menu<InlineKeyboard> {
    const text = [
        ctx.t("modules.shared.sendout.view.schedule.create.title"),
        ctx.t("modules.shared.sendout.view.schedule.create.path", { call: ctx.session.sendout.call, menu: ctx.session.isAdmin ? ctx.t("utils.shared.titles.panel") : ctx.t("utils.shared.titles.cabinet") }),
    ].join('\n\n');

    const keyboard = new InlineKeyboard()
        .url(ctx.t("utils.shared.buttons.instruction"), constants.link.instruction.time.add).row()
        .text(ctx.t("utils.shared.buttons.back"), `mainSchedule:${ctx.session.sendout.id}`)
    ;
    return { text: format.escapeMarkdown(text), keyboard }
}

export default {
    main,
    hand,
}