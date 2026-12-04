import type { Menu } from '@shared/types/Menu';
import type { MyContext } from '@shared/types/SessionData';
import format from '@utils/formatting';
import constants from '@constants';
import { InlineKeyboard } from 'grammy';
import { BASE, typeLabel, type StopwordCode } from './shared';

/**
 * Импорт стоп-слов из файла (инструкция + ожидание файла).
 */
function importMenu(ctx: MyContext, type: StopwordCode): Menu<InlineKeyboard> {
    const text = [
        ctx.t(`${BASE}.import.title`),
        ctx.t(`${BASE}.import.path`, { type: typeLabel(ctx, type) })
    ].join('\n\n');

    const keyboard = new InlineKeyboard()
        .url(ctx.t("utils.shared.buttons.instruction"), constants.link.instruction.import.message).row()
        .text(ctx.t("utils.shared.buttons.back"), `stopwordsCreate:${type}`);

    return { text: format.escapeMarkdown(text), keyboard };
}

/**
 * Выбор режима применения импорта (дозаписать / заменить).
 * Кнопка «Заменить» показывается только если есть текущие слова.
 */
function importChoice(ctx: MyContext, type: StopwordCode, count: number, currentCount: number): Menu<InlineKeyboard> {
    const text = [
        ctx.t(`${BASE}.import.choice.title`, { count }),
        ctx.t(`${BASE}.import.choice.path`, { type: typeLabel(ctx, type) })
    ].join('\n\n');

    const keyboard = new InlineKeyboard()
        .text(ctx.t(`${BASE}.import.choice.append`), `applyImportStopwords:${type}-append`).style("success");

    if (currentCount > 0) {
        keyboard.text(ctx.t(`${BASE}.import.choice.replace`), `applyImportStopwords:${type}-replace`).style("danger");
    }

    keyboard.row().text(ctx.t("utils.shared.buttons.back"), `stopwordsCreate:${type}`);

    return { text: format.escapeMarkdown(text), keyboard };
}

/**
 * Меню «Не удалось распознать файл».
 */
function importInvalid(ctx: MyContext, type: StopwordCode, reason: string): Menu<InlineKeyboard> {
    const reasonKey = `${BASE}.import.invalid.${reason}`;
    const reasonTitle = ctx.t(reasonKey);
    const title = reasonTitle === reasonKey ? ctx.t(`${BASE}.import.invalid.title`) : reasonTitle;

    const text = [
        title,
        ctx.t(`${BASE}.import.invalid.path`, { type: typeLabel(ctx, type) })
    ].join('\n\n');

    const keyboard = new InlineKeyboard()
        .text(ctx.t("utils.shared.buttons.back"), `stopwordsCreate:${type}`);

    return { text: format.escapeMarkdown(text), keyboard };
}

/**
 * Результат импорта стоп-слов.
 */
function importResult(ctx: MyContext, type: StopwordCode, success: boolean): Menu<InlineKeyboard> {
    const text = [
        success
            ? ctx.t(`${BASE}.import.result.success`)
            : ctx.t(`${BASE}.import.result.error`),
        ctx.t(`${BASE}.import.result.path`, { type: typeLabel(ctx, type) })
    ].join('\n\n');

    const keyboard = new InlineKeyboard()
        .text(ctx.t("utils.shared.buttons.back"), `stopwordsCreate:${type}`);

    return { text: format.escapeMarkdown(text), keyboard };
}

export default {
    importMenu,
    importChoice,
    importInvalid,
    importResult
};