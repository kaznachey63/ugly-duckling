import type { Menu } from '@shared/types/Menu';
import type { MyContext } from '@shared/types/SessionData';
import format from '@utils/formatting';
import { InlineKeyboard } from 'grammy';
import { BASE, typeLabel, type StopwordCode } from './shared';

/**
 * Результат операции (ручной ввод / применение импорта).
 */
function result(ctx: MyContext, type: StopwordCode, success: boolean): Menu<InlineKeyboard> {
    const text = [
        success
            ? ctx.t(`${BASE}.result.success`, { type: typeLabel(ctx, type) })
            : ctx.t(`${BASE}.result.error`),
        ctx.t(`${BASE}.result.path`, { type: typeLabel(ctx, type) })
    ].join('\n\n');

    const keyboard = new InlineKeyboard()
        .text(ctx.t("utils.shared.buttons.back"), `stopwordsType:${type}`);

    return { text: format.escapeMarkdown(text), keyboard };
}

/**
 * Результат очистки стоп-слов.
 */
function clearResult(ctx: MyContext, type: StopwordCode, success: boolean): Menu<InlineKeyboard> {
    const text = [
        success
            ? ctx.t(`${BASE}.clear.success`, { type: typeLabel(ctx, type) })
            : ctx.t(`${BASE}.clear.error`),
        ctx.t(`${BASE}.clear.path`, { type: typeLabel(ctx, type) })
    ].join('\n\n');

    const keyboard = new InlineKeyboard()
        .text(ctx.t("utils.shared.buttons.back"), `stopwordsType:${type}`);

    return { text: format.escapeMarkdown(text), keyboard };
}

export default {
    result,
    clearResult
};