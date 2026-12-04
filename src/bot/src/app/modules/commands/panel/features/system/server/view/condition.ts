import { Composer } from 'grammy';
import type { MyContext } from '@shared/types/SessionData';
import type { ProcessStatus } from '@shared/types/ProcessStatus';
import { ServerManager } from '@common/services/ServerManager';
import common from '@utils/common';
import menuCondition from '@menus/modules/commands/panel/system/server/condition';
import { sleep } from "telegram/Helpers.js";

const conditionComposer = new Composer<MyContext>();

conditionComposer.callbackQuery("mainCondition", async (ctx: MyContext) => {
    try {
        const status = await ServerManager.getProcessStatus(ctx.session.server.processName);
        const menu = menuCondition(ctx, status);

        await common.safeEdit(ctx, menu.text, {
            parse_mode: 'MarkdownV2',
            reply_markup: menu.keyboard
        });
    } catch (error) {
        console.error('Ошибка в mainCondition:', error);
    }
});

conditionComposer.callbackQuery("startProcess", async (ctx: MyContext) => {
    try {
        await common.safeEdit(ctx, ctx.t("utils.shared.processing"));
        await ServerManager.startProcess(ctx.session.server.processName);
        await sleep(250);
        const status = await ServerManager.getProcessStatus(ctx.session.server.processName);
        const menu = menuCondition(ctx, status);

        await common.safeEdit(ctx, menu.text, {
            parse_mode: 'MarkdownV2',
            reply_markup: menu.keyboard
        });
    } catch (error) {
        console.error('Ошибка в startProcess:', error);
    }
});

conditionComposer.callbackQuery("stopProcess", async (ctx: MyContext) => {
    try {
        const isBot = ctx.session.server.processName?.startsWith("ugly-duckling-bot");
        await common.safeEdit(ctx, ctx.t(isBot ? "utils.shared.stopping" : "utils.shared.processing"));
        await ServerManager.stopProcess(ctx.session.server.processName);
        await sleep(250);
        const status = await ServerManager.getProcessStatus(ctx.session.server.processName);
        const menu = menuCondition(ctx, status);

        await common.safeEdit(ctx, menu.text, {
            parse_mode: 'MarkdownV2',
            reply_markup: menu.keyboard
        });
    } catch (error) {
        console.error("Ошибка в stopProcess", error);
    }
});

conditionComposer.callbackQuery("restartProcess", async (ctx: MyContext) => {
    try {
        await common.safeEdit(ctx, ctx.t("utils.shared.processing"));
        await ServerManager.restartProcess(ctx.session.server.processName);
        await sleep(250);
        const status = await ServerManager.getProcessStatus(ctx.session.server.processName);
        const menu = menuCondition(ctx, status);

        await common.safeEdit(ctx, menu.text, {
            parse_mode: 'MarkdownV2',
            reply_markup: menu.keyboard
        });
    } catch (error) {
        console.error("Ошибка в restartProcess", error);
    }
});

export default conditionComposer;