import type { MyContext } from '@shared/types/SessionData';
import ImportService from '@common/services/ImportService';
import type { ImportKind } from '@common/services/ImportService';
import menuImport from '@menus/modules/shared/sendout/import';

/**
 * Обработка присланного документа в режиме импорта.
 * Скачивает файл, парсит его и показывает меню выбора режима (дозаписать/заменить).
 */
export async function handleImport(ctx: MyContext, kind: ImportKind): Promise<void> {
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

        ctx.session.import = { kind, items };

        try { await ctx.deleteMessage(); } catch { }

        const menu = menuImport.choice(ctx, kind, items.length);
        await ctx.api.editMessageText(
            ctx.chatId!,
            ctx.session.other.ids.idForUpdateMessageFromState,
            menu.text,
            { reply_markup: menu.keyboard, parse_mode: 'MarkdownV2' }
        );
    } catch (error) {
        console.error('Ошибка при импорте документа:', error);

        ctx.session.import = { kind: null, items: [] };

        try { await ctx.deleteMessage(); } catch { }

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

export default { handleImport };