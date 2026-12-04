import { Composer } from 'grammy';
import type { MyContext } from '@shared/types/SessionData';
import db from '@shared/db';
import menuStatistic from '@menus/modules/shared/sendout/statistic';
import constants from '@constants';

const selectiveStatisticsComposer = new Composer<MyContext>();

selectiveStatisticsComposer.callbackQuery(/^selectiveStatistic:/, async (ctx: MyContext) => {
    try {
        const menu = menuStatistic.selective(ctx);
        await ctx.editMessageText(menu.text, {
            reply_markup: menu.keyboard,
            parse_mode: "MarkdownV2"
        });
    } catch (error) {
        console.error('Ошибка в selectiveStatistic:', error);
    }
});

selectiveStatisticsComposer.callbackQuery(/^viewChats:/, async (ctx: MyContext) => {
    try {
        const resultId = Number(ctx.callbackQuery?.data!.split('#')[1]);
        ctx.session.result = await db.result.getById(resultId);

        const menu = menuStatistic.chats(ctx, 0);
        await ctx.editMessageText(menu.text, {
            parse_mode: 'MarkdownV2',
            reply_markup: menu.keyboard
        });
    } catch (error) {
        console.error('Ошибка в viewChats:', error);
    } finally {

    }
});

selectiveStatisticsComposer.callbackQuery(/^statChatsPage:/, async (ctx: MyContext) => {
    try {
        const rest = ctx.callbackQuery?.data!.split(':')[1]!;
        const [, resultId = 0, page = 0] = rest.split('#').map(Number);
        ctx.session.result = await db.result.getById(resultId);

        const menu = menuStatistic.chats(ctx, page);
        await ctx.editMessageText(menu.text, {
            parse_mode: 'MarkdownV2',
            reply_markup: menu.keyboard
        });
    } catch (error) {
        console.error('Ошибка в statChatsPage:', error);
    }
});

selectiveStatisticsComposer.callbackQuery(/^statChatsGrid:/, async (ctx: MyContext) => {
    try {
        const rest = ctx.callbackQuery?.data!.split(':')[1]!;
        const [, resultId = 0, current = 0] = rest.split('#').map(Number);
        ctx.session.result = await db.result.getById(resultId);

        const menu = menuStatistic.chatsGrid(ctx, current);
        await ctx.editMessageText(menu.text, {
            parse_mode: 'MarkdownV2',
            reply_markup: menu.keyboard
        });
    } catch (error) {
        console.error('Ошибка в statChatsGrid:', error);
    }
});

// Дата
selectiveStatisticsComposer.callbackQuery(/^calendar:date:(\d{4}-\d{2}-\d{2})$/, async (ctx) => {
    const results = await db.result.gets(ctx.session.sendout.id!);
    if (!results) await ctx.answerCallbackQuery({ text: ctx.t("modules.shared.sendout.view.statistic.selective.main.notDone"), show_alert: true });

    for (const result of results!) {
        // if (result.chats == 0 || result.chats == 1) continue;

        const targetDate = ctx.callbackQuery.data.split(/date:/)[1];
        const dateFromResult = result.date_time?.toLocaleDateString('sv-SE', { timeZone: constants.time.timeZone });
        
        if (targetDate == dateFromResult) {
            ctx.session.result = result;
            const menu = menuStatistic.targetDateOnCalendar(ctx);
            await ctx.editMessageText(menu.text, {
                reply_markup: menu.keyboard,
                parse_mode: "MarkdownV2"
            });
            return;
        }
    }

    await ctx.answerCallbackQuery({ text: ctx.t("modules.shared.sendout.view.statistic.selective.main.noData"), show_alert: true });
});

// Недоступная кнопка
selectiveStatisticsComposer.callbackQuery(/^calendar:ignore:/, async (ctx) => {
    await ctx.answerCallbackQuery({ text: ctx.t("modules.shared.sendout.view.statistic.selective.main.noAccess"), show_alert: true });
});

// Пред. месяц
selectiveStatisticsComposer.callbackQuery(/^calendar:prev:(\d{4}-\d{2}-\d{2})$/, async (ctx) => {
    const keyboard = menuStatistic.prev(ctx);
    await ctx.editMessageReplyMarkup({ reply_markup: keyboard });
});

// След. месяц
selectiveStatisticsComposer.callbackQuery(/^calendar:next:(\d{4}-\d{2}-\d{2})$/, async (ctx) => {
    const keyboard = menuStatistic.next(ctx);
    await ctx.editMessageReplyMarkup({ reply_markup: keyboard });
});

selectiveStatisticsComposer.callbackQuery(/^calendar:ignore:weekday$/, async (ctx) => {
    // Пусто
});

selectiveStatisticsComposer.callbackQuery(/^calendar:ignore:empty$/, async (ctx) => {
    // Пусто
});

selectiveStatisticsComposer.callbackQuery(/^calendar:ignore:disabled-\d+$/, async (ctx) => {
    // Пусто
});

selectiveStatisticsComposer.callbackQuery(/^calendar:ignore:month$/, async (ctx) => {
    // Пусто
});

export default selectiveStatisticsComposer;