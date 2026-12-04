import type { Menu } from '@shared/types/Menu';
import type { MyContext } from '@shared/types/SessionData';
import format from '@utils/formatting';
import { InlineKeyboard } from 'grammy';

/**
 * Меню результата очистки чатов
 */
export default function clear(ctx: MyContext, amountOfChats: number): Menu<InlineKeyboard> {
    const text = [
        amountOfChats == 0 ?
            ctx.t("modules.commands.panel.data.chat.clear.success") :
            ctx.t("modules.commands.panel.data.chat.clear.error")
        ,
        ctx.t("modules.commands.panel.data.chat.clear.path", { call: ctx.session.sendout.call })
    ].join('\n\n');

    const keyboard = new InlineKeyboard().text(ctx.t("utils.shared.buttons.back"), "mainChat");
    return { text: format.escapeMarkdown(text), keyboard }
}