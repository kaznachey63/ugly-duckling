import type { Menu } from '@shared/types/Menu';
import type { MyContext } from '@shared/types/SessionData';
import format from '@utils/formatting';
import constants from '@constants';
import { InlineKeyboard } from 'grammy';
import { BASE, typeLabel, type StopwordType } from './shared';

/**
 * Выбор формата экспорта.
 */
function exportMenu(ctx: MyContext, type: StopwordType): Menu<InlineKeyboard> {
    const text = [
        ctx.t(`${BASE}.export.title`),
        ctx.t(`${BASE}.export.path`, { type: typeLabel(ctx, type) })
    ].join('\n\n');

    const keyboard = new InlineKeyboard()
        .text(constants.exportt.type.pdf, `stopwordsExportFile:${type}-pdf`)
        .text(constants.exportt.type.docx, `stopwordsExportFile:${type}-word`)
        .text(constants.exportt.type.txt, `stopwordsExportFile:${type}-txt`).row()
        .text(ctx.t("utils.shared.buttons.back"), `stopwordsType:${type}`);

    return { text: format.escapeMarkdown(text), keyboard };
}

/**
 * Результат экспорта.
 */
function exportResult(ctx: MyContext, type: StopwordType, fmt: string, success: boolean): Menu<InlineKeyboard> {
    const text = [
        success
            ? ctx.t(`${BASE}.export.result.success`, { format: fmt })
            : ctx.t(`${BASE}.export.result.error`, { format: fmt }),
        ctx.t(`${BASE}.export.result.path`, { type: typeLabel(ctx, type), format: fmt })
    ].join('\n\n');

    const keyboard = new InlineKeyboard()
        .text(ctx.t("utils.shared.buttons.back"), `stopwordsType:${type}`);

    return { text: format.escapeMarkdown(text), keyboard };
}

export default {
    exportMenu,
    exportResult
};