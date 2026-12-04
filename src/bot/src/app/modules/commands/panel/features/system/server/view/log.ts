import { Composer } from 'grammy';
import type { MyContext } from '@shared/types/SessionData';
import menuLog from '@menus/modules/commands/panel/system/server/log';
import type { LogSortType } from '@shared/types/LogSortType';
import { ServerManager } from '@common/services/ServerManager';

const logComposer = new Composer<MyContext>();

logComposer.callbackQuery("mainLog", async (ctx: MyContext) => {
    try {
        ctx.session.server.logPage = 0;

        const logs = await ServerManager.getLogsByProcessName(ctx.session.server.processName);        

        const menu = menuLog.main(ctx, logs);

        await ctx.editMessageText(menu.text, {
            parse_mode: 'MarkdownV2',
            reply_markup: menu.keyboard,
            link_preview_options: { is_disabled: true }
        });
    } catch (error) {
        console.error("Ошибка в mainLog", error);
    }
});

logComposer.callbackQuery(/^sortLog-/, async (ctx: MyContext) => {
    try {
        ctx.session.server.logPage = 0;

        ctx.session.server.logSort = ctx.callbackQuery?.data?.split('-')[1] as LogSortType;
        const logs = await ServerManager.getLogsByProcessName(ctx.session.server.processName);

        const menu = menuLog.main(ctx, logs);

        await ctx.editMessageText(menu.text, {
            parse_mode: 'MarkdownV2',
            reply_markup: menu.keyboard,
            link_preview_options: { is_disabled: true }
        });
    } catch (error) {
        console.error("Ошибка в mainLog", error);
    }
});

logComposer.callbackQuery(/^logPage:(\d+)$/, async (ctx: MyContext) => {
    try {
        ctx.session.server.logPage = Number(ctx.match![1]!);

        const logs = await ServerManager.getLogsByProcessName(ctx.session.server.processName);

        const menu = menuLog.main(ctx, logs);

        await ctx.editMessageText(menu.text, {
            parse_mode: 'MarkdownV2',
            reply_markup: menu.keyboard,
            link_preview_options: { is_disabled: true }
        });
    } catch (error) {
        console.error("Ошибка в logPage", error);
    }
});

logComposer.callbackQuery("logInfo", async (ctx: MyContext) => {
    try {
        const logs = await ServerManager.getLogsByProcessName(ctx.session.server.processName);

        const menu = menuLog.pages(ctx, logs);

        await ctx.editMessageText(menu.text, {
            parse_mode: 'MarkdownV2',
            reply_markup: menu.keyboard,
            link_preview_options: { is_disabled: true }
        });
    } catch (error) {
        console.error("Ошибка в logInfo", error);
    }
});

export default logComposer;