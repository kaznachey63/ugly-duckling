import type { Menu } from '@shared/types/Menu';
import type { MyContext } from '@shared/types/SessionData';
import format from '@utils/formatting';
import { InlineKeyboard } from 'grammy';

/**
 * Меню раздела договоры
 */
function main(ctx: MyContext, amount: number): Menu<InlineKeyboard> {
    const userIsAdmin = ctx.session.isAdmin;
    let text = [
        ctx.t("modules.shared.contract.main.path", { menu: userIsAdmin ? ctx.t("utils.shared.titles.panel") : ctx.t("utils.shared.titles.cabinet") }),
    ];
    
    const keyboard = new InlineKeyboard();
    
    if (userIsAdmin) keyboard.text(ctx.t("utils.shared.buttons.create"), "chooseUsers").style("success");

    if (amount > 0) {
        text.unshift(
            ctx.t("modules.shared.contract.main.title", { amount: amount }), 
        );
        
        if (userIsAdmin) keyboard.text(ctx.t("utils.shared.buttons.clear"), "clearContracts").style("danger").row();

        keyboard.row().text(ctx.t("utils.shared.buttons.view"), "viewContracts").style("primary");
    }
    else text.unshift(ctx.t("modules.shared.contract.main.empty"));
    
    keyboard.row().text(ctx.t("utils.shared.buttons.back"), userIsAdmin ? "mainData" : "mainCabinet");

    return { text: format.escapeMarkdown(text.join('\n\n')), keyboard }
}

/**
 * Результат очистки договоров
 */
function clear(ctx: MyContext, result: boolean): Menu<InlineKeyboard> {
    const text = [
        result
            ? ctx.t("modules.shared.contract.main.clear.success")
            : ctx.t("modules.shared.contract.main.clear.error"),
        ctx.t("modules.shared.contract.main.clear.path", { menu: ctx.session.isAdmin ? ctx.t("utils.shared.titles.panel") : ctx.t("utils.shared.titles.cabinet") }),
    ].join('\n\n');

    const keyboard = new InlineKeyboard()
        .text(ctx.t("utils.shared.buttons.back"), ctx.session.isAdmin ? "mainData" : "mainCabinet");

    return { text: format.escapeMarkdown(text), keyboard }
}

export default {
    main,
    clear,
}