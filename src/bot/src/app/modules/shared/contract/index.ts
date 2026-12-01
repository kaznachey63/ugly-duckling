import db from "@shared/db";
import type { MyContext } from '@shared/types/SessionData';
import menuContract from "@menus/modules/shared/contract/main";
import { Composer } from "grammy";
import common from "@utils/common";
import exportComposer from "./export";
import controlComposer from "./control";
import viewComposer from "./view";

const contractComposer = new Composer<MyContext>();

/**
 * Очистка всех договоров (только админ)
 */
contractComposer.callbackQuery("clearContracts", async (ctx: MyContext) => {
    if (!ctx.session.isAdmin) return;

    try {
        await db.contract.clear();
        common.resetSessionStates(ctx.session);

        const menu = menuContract.clear(ctx, true);
        await ctx.editMessageText(menu.text, {
            parse_mode: "MarkdownV2",
            reply_markup: menu.keyboard
        });
    } catch (error) {
        console.error('Ошибка в clearContracts:', error);

        const menu = menuContract.clear(ctx, false);
        await ctx.editMessageText(menu.text, {
            parse_mode: "MarkdownV2",
            reply_markup: menu.keyboard
        });
    }
});

/**
 * Главное меню раздела договоры
 */
contractComposer.callbackQuery("mainContract", async (ctx: MyContext) => {
    common.resetSessionStates(ctx.session);
    clearContract(ctx);

    const contratsLength = ctx.session.isAdmin ? (await db.contract.getContracts())?.length! : (await db.contract.getContractsByUserId(BigInt(ctx.session.user.telegram_id!)))?.length!;

    const menu = menuContract.main(ctx, contratsLength);
    await ctx.editMessageText(menu.text, {
        parse_mode: "MarkdownV2",
        reply_markup: menu.keyboard
    });
});

function clearContract(ctx: MyContext) {
    ctx.session.contract = {
        date_end: new Date(),
        date_start: new Date(),
        price: 0,
        price_text: "",
        id: 0,
        user_id: 0,
        user: {
            telegram_id: BigInt(0),
            language: 'ru',
            name: "",
            phone: "",
            username: "",
            role: {
                id: 0,
                code: "unknown"
            },
            id: 0,
            role_id: 0,
            phone_index: ""
        }
    }
}

contractComposer.use(controlComposer);
contractComposer.use(exportComposer)
contractComposer.use(viewComposer)

export default contractComposer;