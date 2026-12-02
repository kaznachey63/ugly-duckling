import type { MyContext } from '@shared/types/SessionData';
import { InlineKeyboard } from "grammy";
import type { Menu } from "@shared/types/Menu";
import format from '@utils/formatting';
import constants from '@common/constants';

/**
 * Результат обновления текста
 */
function updatingText(ctx: MyContext, result: boolean, validate: boolean, reason?: string): Menu<InlineKeyboard> {
    const text = [
        ctx.t("handlers.states.updatingText.path", { call: ctx.session.sendout.call, menu: ctx.session.isAdmin ? ctx.t("utils.shared.titles.panel") : ctx.t("utils.shared.titles.cabinet") })
    ];
    const keyboard = new InlineKeyboard().text(ctx.t("utils.shared.buttons.back"), `viewMessage:${ctx.session.sendout.id}#${ctx.session.message.position}-none`);

    if (!validate) {
        const reasonKey = `handlers.states.updatingText.invalid.${reason ?? 'format'}`;
        const reasonTitle = ctx.t(reasonKey);
        text.unshift(reasonTitle === reasonKey ? ctx.t("utils.shared.titles.validate") : reasonTitle);
    }
    else {
        if (result) text.unshift(ctx.t("handlers.states.updatingText.success"));
        else text.unshift(ctx.t("handlers.states.updatingText.error"));
    }
    return { text: format.escapeMarkdown(text.join('\n\n')), keyboard };
};

/**
 * Подтверждение удаления медиа при обновлении текста на >1024
 */
function confirmMedia(ctx: MyContext, length: number): Menu<InlineKeyboard> {
    const max = constants.media.maxCharsCaption;

    const title = format.escapeMarkdown(ctx.t("handlers.states.updatingText.confirmMedia.title", { length, max }))
        .replace(String(max), `_${max}_`)
        .replace(String(length), `_${length}_`);

    const path = format.escapeMarkdown(ctx.t("handlers.states.updatingText.confirmMedia.path", {
        call: ctx.session.sendout.call,
        menu: ctx.session.isAdmin ? ctx.t("utils.shared.titles.panel") : ctx.t("utils.shared.titles.cabinet"),
    }));

    const text = `${title}\n\n${path}`;

    const keyboard = new InlineKeyboard()
        .text(ctx.t("handlers.states.updatingText.confirmMedia.yes"), `confirmUpdateText:${ctx.session.sendout.id}-yes`).style("success")
        .text(ctx.t("handlers.states.updatingText.confirmMedia.no"), `confirmUpdateText:${ctx.session.sendout.id}-no`).style("danger").row()
        .text(ctx.t("utils.shared.buttons.back"), `viewMessage:${ctx.session.sendout.id}#${ctx.session.message.position}-none`)
    ;

    return { text, keyboard };
}

/**
 * Текст не изменён (пользователь отказался удалять медиа)
 */
function notChanged(ctx: MyContext): Menu<InlineKeyboard> {
    const text = [
        ctx.t("handlers.states.updatingText.notChanged.title"),
        ctx.t("handlers.states.updatingText.notChanged.path", {
            call: ctx.session.sendout.call,
            menu: ctx.session.isAdmin ? ctx.t("utils.shared.titles.panel") : ctx.t("utils.shared.titles.cabinet"),
        }),
    ].join('\n\n');

    const keyboard = new InlineKeyboard()
        .text(ctx.t("utils.shared.buttons.back"), `viewMessage:${ctx.session.sendout.id}#${ctx.session.message.position}-none`);

    return { text: format.escapeMarkdown(text), keyboard };
}

export default {
    updatingText,
    confirmMedia,
    notChanged,
};