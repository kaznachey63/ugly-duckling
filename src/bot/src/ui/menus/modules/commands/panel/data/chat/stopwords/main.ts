import type { Menu } from '@shared/types/Menu';
import type { MyContext } from '@shared/types/SessionData';
import format from '@utils/formatting';
import { InlineKeyboard } from 'grammy';
import { BASE, typeLabel, typeLabelGen, type StopwordCode } from './shared';

/**
 * Главное меню выбора типа стоп-слова.
 */
function main(ctx: MyContext): Menu<InlineKeyboard> {
    const text = [
        ctx.t(`${BASE}.main.title`),
        ctx.t(`${BASE}.main.path`)
    ].join('\n\n');

    const keyboard = new InlineKeyboard()
        .text(ctx.t(`${BASE}.main.buttons.include`), "stopwordsType:include").style("success")
        .text(ctx.t(`${BASE}.main.buttons.exclude`), "stopwordsType:blacklist").style("danger").row()
        .text(ctx.t("utils.shared.buttons.back"), "mainChat");

    return { text: format.escapeMarkdown(text), keyboard };
}

/**
 * Меню конкретного типа стоп-слова.
 */
function type(ctx: MyContext, type: StopwordCode, count: number): Menu<InlineKeyboard> {
    const label = typeLabel(ctx, type);

    const title = count === 0
        ? ctx.t(`${BASE}.type.empty`, { type: typeLabelGen(ctx, type) })
        : ctx.t(`${BASE}.type.title`, { type: label });

    const text = [
        title,
        ctx.t(`${BASE}.type.path`, { type: label })
    ].join('\n\n');

    const keyboard = new InlineKeyboard()
        .text(ctx.t("utils.shared.buttons.create"), `stopwordsCreate:${type}`).style("success");

    if (count > 0) {
        keyboard
            .text(ctx.t("utils.shared.buttons.clear"), `stopwordsClear:${type}`).style("danger").row()
            .text(ctx.t("utils.shared.buttons.export"), `stopwordsExport:${type}`)
            .text(ctx.t("utils.shared.buttons.view"), `stopwordsView:${type}:0`).style("primary");
    }

    keyboard.row().text(ctx.t("utils.shared.buttons.back"), "stopwordsMenu");

    return { text: format.escapeMarkdown(text), keyboard };
}

export default {
    main,
    type
};