import db from '@shared/db';
import type { MyContext } from '@shared/types/SessionData';
import type { ExportType } from '@shared/types/ExportType';
import menuStopwords from "@menus/modules/commands/panel/data/chat/stopwords";
import { Composer, InputFile } from "grammy";
import { PdfService } from '@common/services/exports/PdfService';
import { WordService } from '@common/services/exports/WordService';
import { FileService } from '@common/services/FileService';
import constants from '@common/constants';
import common from '@utils/common';

type StopwordType = 'include' | 'blacklist';

const exportComposer = new Composer<MyContext>();

/**
 * Вспомогательный вывод меню: редактирует сообщение состояния,
 * при неудаче отправляет новое и запоминает его id.
 */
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

/**
 * Меню выбора формата экспорта
 */
exportComposer.callbackQuery(/^stopwordsExport:(include|blacklist)$/, async (ctx: MyContext) => {
    const type = ctx.callbackQuery!.data!.split(':')[1] as StopwordType;
    const menu = menuStopwords.exportMenu(ctx, type);
    await ctx.editMessageText(menu.text, {
        parse_mode: "MarkdownV2",
        reply_markup: menu.keyboard
    });
});

/**
 * Экспорт стоп-слов в файл (pdf / word / txt)
 */
exportComposer.callbackQuery(/^stopwordsExportFile:(include|blacklist)-(pdf|word|txt)$/, async (ctx: MyContext) => {
    const [typePart, fmtRaw] = ctx.callbackQuery!.data!.split('-');
    const type = typePart!.split(':')[1] as StopwordType;
    const fmt = fmtRaw as ExportType;

    try {
        const dateTime = `${common.getCurrentDate()} ${common.getCurrentTime().replace(/:/g, '-')}`;
        const words = await db.stopword.getByType(type);
        const data = words.join('\n');

        let buffer!: Buffer<ArrayBufferLike> | Uint8Array<ArrayBufferLike>;
        let fileName;

        switch (fmt) {
            case 'pdf': {
                const pdf = new PdfService();
                buffer = await pdf.write(data);
                fileName = `Стоп-слова ${type} ${dateTime}${constants.exportt.extension.pdf}`;
                break;
            }
            case 'word': {
                const word = new WordService();
                buffer = await word.write(data);
                fileName = `Стоп-слова ${type} ${dateTime}${constants.exportt.extension.docx}`;
                break;
            }
            case 'txt': {
                const file = new FileService();
                buffer = file.getBuffer(data);
                fileName = `Стоп-слова ${type} ${dateTime}${constants.exportt.extension.txt}`;
                break;
            }
        }

        const menu = menuStopwords.exportResult(ctx, type, fmt, true);
        await ctx.api.deleteMessage(ctx.chatId!, ctx.session.other.ids.idForUpdateMessageFromState);
        const msg = await ctx.replyWithDocument(new InputFile(Buffer.from(buffer), fileName), {
            caption: menu.text,
            parse_mode: 'MarkdownV2',
            reply_markup: menu.keyboard
        });

        // Сохранение айди для последующего редактирования этого же сообщения
        if (typeof msg !== "boolean" && "message_id" in msg) {
            ctx.session.other.ids.idForUpdateMessageFromState = msg.message_id;
        }
    } catch (error) {
        console.error("Ошибка при экспорте стоп-слов:", error);
        await editOrReply(ctx, menuStopwords.exportResult(ctx, type, fmt, false));
    }
});

export default exportComposer;