import type { MyContext } from '@shared/types/SessionData';
import ImportService from '@common/services/ImportService';
import type { ImportKind } from '@common/services/ImportService';
import menuImport from '@menus/modules/shared/sendout/import';

/**
 * Общая обработка присланного документа в режиме импорта.
 * Скачивает файл, парсит его и показывает меню выбора режима (дозаписать/заменить).
 */
async function handleImport(ctx: MyContext, kind: ImportKind): Promise<void> {
    const resetState = () => {
        if (kind === 'message') ctx.session.state.importingMessage = false;
        else ctx.session.state.importingSchedule = false;
    };

    try {
        const file = await ImportService.download(ctx);

        if (!file || !ImportService.isSupported(file)) {
            throw new Error('Файл не поддерживается (ожидается TXT или DOCX)');
        }

        const items = kind === 'message'
            ? ImportService.parseMessages(file)
            : ImportService.parseSchedule(file);

        if (!items.length) {
            throw new Error('В файле не найдено данных для импорта');
        }

        ctx.session.import = { items };
        resetState();

        const menu = menuImport.choice(ctx, kind, items.length);
        await ctx.api.editMessageText(
            ctx.chatId!,
            ctx.session.other.ids.idForUpdateMessageFromState,
            menu.text,
            { reply_markup: menu.keyboard, parse_mode: 'MarkdownV2' }
        );
    } catch (error) {
        console.error('Ошибка при импорте документа:', error);

        ctx.session.import = { items: [] };
        resetState();

        const menu = menuImport.result(ctx, kind, false, 0);
        try {
            await ctx.api.editMessageText(
                ctx.chatId!,
                ctx.session.other.ids.idForUpdateMessageFromState,
                menu.text,
                { reply_markup: menu.keyboard, parse_mode: 'MarkdownV2' }
            );
        } catch {
            await ctx.reply(menu.text, { reply_markup: menu.keyboard, parse_mode: 'MarkdownV2' });
        }
    }
}

/**
 * Состояние: импорт сообщений
 */
export async function importingMessage(ctx: MyContext): Promise<void> {
    await handleImport(ctx, 'message');
}

/**
 * Состояние: импорт графика
 */
export async function importingSchedule(ctx: MyContext): Promise<void> {
    await handleImport(ctx, 'schedule');
}

export default {
    importingMessage,
    importingSchedule,
};