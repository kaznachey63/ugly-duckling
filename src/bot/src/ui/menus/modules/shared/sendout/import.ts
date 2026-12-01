import type { MyContext } from '@shared/types/SessionData';
import { InlineKeyboard } from 'grammy';
import type { Menu } from '@shared/types/Menu';
import format from '@utils/formatting';
import constants from '@common/constants';
import type { ImportErrorReason, ImportKind } from '@common/services/ImportService';

function base(kind: ImportKind): string {
    return `modules.shared.sendout.view.${kind}.import`;
}

function backCallback(ctx: MyContext, kind: ImportKind): string {
    return kind === 'message'
        ? `mainCreateText:${ctx.session.sendout.id}`
        : `createTime:${ctx.session.sendout.id}`;
}

function mainCallback(ctx: MyContext, kind: ImportKind): string {
    return kind === 'message'
        ? `mainMessage:${ctx.session.sendout.id}`
        : `mainSchedule:${ctx.session.sendout.id}`;
}

function instructionUrl(kind: ImportKind): string {
    return kind === 'message'
        ? constants.link.instruction.import.message
        : constants.link.instruction.import.schedule;
}

/**
 * Меню «Пришлите файл для импорта»
 */
function main(ctx: MyContext, kind: ImportKind): Menu<InlineKeyboard> {
    const text = [
        ctx.t(`${base(kind)}.main.title`),
        ctx.t(`${base(kind)}.main.path`, {
            call: ctx.session.sendout.call,
            menu: ctx.session.isAdmin ? ctx.t("utils.shared.titles.panel") : ctx.t("utils.shared.titles.cabinet"),
        }),
    ].join('\n\n');

    const keyboard = new InlineKeyboard()
        .url(ctx.t("utils.shared.buttons.instruction"), instructionUrl(kind)).row()
        .text(ctx.t("utils.shared.buttons.back"), backCallback(ctx, kind));

    return { text: format.escapeMarkdown(text), keyboard };
}

/**
 * Меню выбора режима импорта (дозаписать / заменить).
 * Кнопка «Заменить» показывается только если есть текущие данные.
 */
function choice(ctx: MyContext, kind: ImportKind, count: number, currentCount: number): Menu<InlineKeyboard> {
    const text = [
        ctx.t(`${base(kind)}.choice.title`, { count }),
        ctx.t(`${base(kind)}.choice.path`, {
            call: ctx.session.sendout.call,
            menu: ctx.session.isAdmin ? ctx.t("utils.shared.titles.panel") : ctx.t("utils.shared.titles.cabinet"),
        }),
    ].join('\n\n');

    const callback = `applyImport${kind === 'message' ? 'Messages' : 'Schedule'}:${ctx.session.sendout.id}`;

    const keyboard = new InlineKeyboard()
        .text(ctx.t(`${base(kind)}.choice.append`), `${callback}-append`).style("success");

    if (currentCount > 0) {
        keyboard.text(ctx.t(`${base(kind)}.choice.replace`), `${callback}-replace`).style("danger");
    }

    keyboard.row().text(ctx.t("utils.shared.buttons.back"), backCallback(ctx, kind));

    return { text: format.escapeMarkdown(text), keyboard };
}

/**
 * Меню результата импорта
 */
function result(ctx: MyContext, kind: ImportKind, success: boolean, count: number): Menu<InlineKeyboard> {
    const title = success
        ? ctx.t(`${base(kind)}.result.success`, { count })
        : ctx.t(`${base(kind)}.result.error`);

    const path = ctx.t(`${base(kind)}.result.path`, {
        call: ctx.session.sendout.call,
        menu: ctx.session.isAdmin ? ctx.t("utils.shared.titles.panel") : ctx.t("utils.shared.titles.cabinet"),
    });

    const text = `*${format.escapeMarkdown(title)}*\n\n${format.escapeMarkdown(path)}`;

    const keyboard = new InlineKeyboard()
        .text(ctx.t("utils.shared.buttons.back"), mainCallback(ctx, kind));

    return { text, keyboard };
}

/**
 * Меню «Не удалось распознать файл» (без кнопки повтора — можно сразу слать новый файл).
 * Показывает конкретную причину (type/size/noCron/empty).
 */
function invalid(ctx: MyContext, kind: ImportKind, reason: ImportErrorReason): Menu<InlineKeyboard> {
    const reasonKey = `${base(kind)}.invalid.${reason}`;
    const reasonTitle = ctx.t(reasonKey);
    const title = reasonTitle === reasonKey ? ctx.t(`${base(kind)}.invalid.title`) : reasonTitle;

    const text = [
        title,
        ctx.t(`${base(kind)}.invalid.path`, {
            call: ctx.session.sendout.call,
            menu: ctx.session.isAdmin ? ctx.t("utils.shared.titles.panel") : ctx.t("utils.shared.titles.cabinet"),
        }),
    ].join('\n\n');

    const keyboard = new InlineKeyboard()
        .text(ctx.t("utils.shared.buttons.back"), backCallback(ctx, kind));

    return { text: format.escapeMarkdown(text), keyboard };
}

export default {
    main,
    choice,
    result,
    invalid,
};