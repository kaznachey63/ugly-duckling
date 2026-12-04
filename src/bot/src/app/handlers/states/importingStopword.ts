import type { MyContext } from '@shared/types/SessionData';
import ImportService from '@common/services/ImportService';
import { ImportError } from '@common/services/ImportService';
import menuStopwords from '@menus/modules/commands/panel/data/chat/stopwords';
import db from '@shared/db';

/**
 * Состояние: импорт стоп-слов из файла.
 * Скачивает файл, парсит стоп-слова и показывает меню выбора режима (дозаписать/заменить).
 */
export default async function importingStopword(ctx: MyContext) {
    const type = ctx.session.stopword.type;

    const resetState = () => {
        ctx.session.state.importingStopword = false;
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

    try {
        const file = await ImportService.download(ctx);

        if (!file || !ImportService.isSupported(file)) {
            throw new ImportError('type', 'Ожидается файл TXT или DOCX');
        }

        const items = ImportService.parseStopwords(file);

        if (!items.length) {
            throw new ImportError('empty', 'В файле не найдено стоп-слов');
        }

        ctx.session.import = { items };
        resetState();

        const currentCount = (await db.stopword.getByType(type)).length;

        await show(menuStopwords.importChoice(ctx, type, items.length, currentCount));
    } catch (error) {
        if (error instanceof ImportError) {
            // Невалидный ввод: режим импорта остаётся активным, можно прислать другой файл
            console.warn('Импорт стоп-слов: невалидный файл:', error.reason, error.message);
            await show(menuStopwords.importInvalid(ctx, type, error.reason));
            return;
        }

        console.error('Ошибка при импорте стоп-слов:', error);
        ctx.session.import = { items: [] };
        resetState();
        await show(menuStopwords.result(ctx, type, false));
    }
}