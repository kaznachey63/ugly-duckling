import type { Menu } from '@shared/types/Menu';
import type { MyContext } from '@shared/types/SessionData';
import format from '@utils/formatting';
import { InlineKeyboard } from 'grammy';

/**
 * Меню раздела стоп-слова
 */
function main(ctx: MyContext): Menu<InlineKeyboard> {
    const text = [
        ctx.t("modules.commands.panel.data.chat.stopwords.title"),
        ctx.t("modules.commands.panel.data.chat.stopwords.path")
    ].join('\n\n');

    const keyboard = new InlineKeyboard()
        .text(ctx.t("modules.commands.panel.data.chat.stopwords.buttons.include"), "stopwordsInclude").style("success")
        .text(ctx.t("modules.commands.panel.data.chat.stopwords.buttons.exclude"), "stopwordsExclude").style("danger").row()
        .text(ctx.t("utils.shared.buttons.back"), "mainChat");

    return { text: format.escapeMarkdown(text), keyboard };
}

/**
 * Заглушка «в разработке»
 */
function inDevelopment(ctx: MyContext): Menu<InlineKeyboard> {
    const text = [
        ctx.t("modules.commands.panel.data.chat.stopwords.development"),
        ctx.t("modules.commands.panel.data.chat.stopwords.path")
    ].join('\n\n');

    const keyboard = new InlineKeyboard().text(ctx.t("utils.shared.buttons.back"), "stopwordsMenu");

    return { text: format.escapeMarkdown(text), keyboard };
}

export default {
    main,
    inDevelopment
};