import { Composer } from 'grammy';
import type { MyContext } from '@shared/types/SessionData';
import db from '@shared/db';
import menuImport from '@menus/modules/shared/sendout/import';
import common from '@utils/common';
import { ServerManager } from '@common/services/ServerManager';

const importComposer = new Composer<MyContext>();

/**
 * Показ меню «Пришлите файл для импорта сообщений»
 */
importComposer.callbackQuery(/^importMessages:/, async (ctx: MyContext) => {
    if (ctx.session.sendout.mode_active) {
        await common.alertSendoutIsActive(ctx);
        return;
    }

    ctx.session.import = { items: [] };
    common.resetSessionStates(ctx.session);
    ctx.session.state.importingMessage = true;

    const menu = menuImport.main(ctx, 'message');
    await editOrReply(ctx, menu);
});

/**
 * Применение импорта сообщений (дозаписать / заменить)
 */
importComposer.callbackQuery(/^applyImportMessages:(\d+)-(append|replace)$/, async (ctx: MyContext) => {
    if (ctx.session.sendout.mode_active) {
        await common.alertSendoutIsActive(ctx);
        return;
    }

    const mode = ctx.callbackQuery!.data!.split('-')[1] as 'append' | 'replace';
    const items = ctx.session.import.items;

    try {
        if (!items.length) throw new Error('Нет данных для импорта');

        try {
            await ctx.api.editMessageText(ctx.chatId!, ctx.session.other.ids.idForUpdateMessageFromState, ctx.t("utils.shared.processing"));
        } catch { }

        if (mode === 'replace') {
            await db.message.clear(ctx.session.sendout.id!);
        }

        for (const caption of items) {
            await db.message.create({ caption, sendout_id: ctx.session.sendout.id! });
        }

        const restart = await ServerManager.restartProcessOrNot(ctx.session.sendout.name!, true);
        ctx.session.import = { items: [] };

        await editOrReply(ctx, menuImport.result(ctx, 'message', restart, items.length));
    } catch (error) {
        console.error('Ошибка при применении импорта сообщений:', error);
        ctx.session.import = { items: [] };
        await editOrReply(ctx, menuImport.result(ctx, 'message', false, 0));
    }
});

async function editOrReply(ctx: MyContext, menu: { text: string; keyboard: any }): Promise<void> {
    try {
        await ctx.api.editMessageText(ctx.chatId!, ctx.session.other.ids.idForUpdateMessageFromState, menu.text, {
            reply_markup: menu.keyboard,
            parse_mode: 'MarkdownV2',
        });
    } catch {
        const msg = await ctx.reply(menu.text, { reply_markup: menu.keyboard, parse_mode: 'MarkdownV2' });
        if (typeof msg !== 'boolean' && 'message_id' in msg) {
            ctx.session.other.ids.idForUpdateMessageFromState = msg.message_id;
        }
    }
}

export default importComposer;