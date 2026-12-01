import type { MyContext } from '@shared/types/SessionData';
import ImportService from '@common/services/ImportService';
import { ImportError, type ImportKind } from '@common/services/ImportService';
import menuImport from '@menus/modules/shared/sendout/import';
import db from '@shared/db';

/**
 * Общая обработка присланного документа в режиме импорта.
 * Скачивает файл, парсит его и показывает меню выбора режима (дозаписать/заменить).
 */
async function handleImport(ctx: MyContext, kind: ImportKind): Promise<void> {
    const resetState = () => {
        if (kind === 'message') ctx.session.state.importingMessage = false;
        else ctx.session.state.importingSchedule = false;
    };

    const show = async (menu: { text: string; keyboard: any }) => {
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
    };

    const currentCount = async (): Promise<number> => {
        if (kind === 'message') {
            return (await db.message.getMessages(ctx.session.sendout.id!))?.length ?? 0;
        }
        return (await db.schedule.get(ctx.session.sendout.id!))?.length ?? 0;
    };

    try {
        const file = await ImportService.download(ctx);

        if (!file || !ImportService.isSupported(file)) {
            throw new ImportError('type', 'Ожидается файл TXT или DOCX');
        }

        const items = kind === 'message'
            ? ImportService.parseMessages(file)
            : ImportService.parseSchedule(file);

        if (!items.length) {
            throw new ImportError('empty', 'В файле не найдено данных для импорта');
        }

        ctx.session.import = { items };
        resetState();

        await show(menuImport.choice(ctx, kind, items.length, await currentCount()));
    } catch (error) {
        ctx.session.import = { items: [] };

        if (error instanceof ImportError) {
            // Невалидный ввод: режим импорта остаётся активным, можно прислать другой файл
            console.warn('Импорт: невалидный файл:', error.reason, error.message);
            await show(menuImport.invalid(ctx, kind, error.reason));
            return;
        }

        console.error('Ошибка при импорте документа:', error);
        resetState();
        await show(menuImport.result(ctx, kind, false, 0));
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