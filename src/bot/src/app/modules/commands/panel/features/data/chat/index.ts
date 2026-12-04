import db from '@shared/db';
import type { MyContext } from '@shared/types/SessionData';
import type { ExportType } from '@shared/types/ExportType';
import menuChat from "@menus/modules/commands/panel/data/chat/main";
import menuView from "@menus/modules/commands/panel/data/chat/view";
import menuStopwords from "@menus/modules/commands/panel/data/chat/stopwords";
import { Composer, InputFile } from "grammy";
import { PdfService } from '@common/services/exports/PdfService';
import { WordService } from '@common/services/exports/WordService';
import { FileService } from '@common/services/FileService';
import constants from '@common/constants';
import common from '@utils/common';
import controlComposer from './control';

type StopwordType = 'include' | 'blacklist';

const chatComposer = new Composer<MyContext>();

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
 * Главная страница раздела чаты
 */
chatComposer.callbackQuery("mainChat", async (ctx: MyContext) => {
    const menu = menuChat(ctx, (await db.chat.get())?.length!);
    await ctx.editMessageText(menu.text, {
        parse_mode: "MarkdownV2",
        reply_markup: menu.keyboard
    });
});

/**
 * Просмотр чатов (пагинация)
 */
chatComposer.callbackQuery(/^viewChatsPage:/, async (ctx: MyContext) => {
    const page = Number(ctx.callbackQuery?.data?.split(':')[1] ?? 0);
    const chats = (await db.chat.get()) ?? [];
    const menu = menuView.main(ctx, chats, page);
    await ctx.editMessageText(menu.text, {
        parse_mode: "MarkdownV2",
        reply_markup: menu.keyboard
    });
});

/**
 * Сетка страниц для быстрого перехода
 */
chatComposer.callbackQuery(/^viewChatsGrid:/, async (ctx: MyContext) => {
    const current = Number(ctx.callbackQuery?.data?.split(':')[1] ?? 0);
    const chats = (await db.chat.get()) ?? [];
    const menu = menuView.pages(ctx, chats, current);
    await ctx.editMessageText(menu.text, {
        parse_mode: "MarkdownV2",
        reply_markup: menu.keyboard
    });
});

/**
 * Меню стоп-слов (выбор типа)
 */
chatComposer.callbackQuery("stopwordsMenu", async (ctx: MyContext) => {
    const menu = menuStopwords.main(ctx);
    await ctx.editMessageText(menu.text, {
        parse_mode: "MarkdownV2",
        reply_markup: menu.keyboard
    });
});

/**
 * Меню конкретного типа стоп-слов
 */
chatComposer.callbackQuery(/^stopwordsType:(include|blacklist)$/, async (ctx: MyContext) => {
    const type = ctx.callbackQuery!.data!.split(':')[1] as StopwordType;
    const menu = menuStopwords.type(ctx, type);
    await ctx.editMessageText(menu.text, {
        parse_mode: "MarkdownV2",
        reply_markup: menu.keyboard
    });
});

/**
 * Выбор способа создания стоп-слов
 */
chatComposer.callbackQuery(/^stopwordsCreate:(include|blacklist)$/, async (ctx: MyContext) => {
    const type = ctx.callbackQuery!.data!.split(':')[1] as StopwordType;
    const menu = menuStopwords.create(ctx, type);
    await ctx.editMessageText(menu.text, {
        parse_mode: "MarkdownV2",
        reply_markup: menu.keyboard
    });
});

/**
 * Очистка стоп-слов конкретного типа
 */
chatComposer.callbackQuery(/^stopwordsClear:(include|blacklist)$/, async (ctx: MyContext) => {
    const type = ctx.callbackQuery!.data!.split(':')[1] as StopwordType;
    try {
        await db.stopword.clearByType(type);
        await editOrReply(ctx, menuStopwords.result(ctx, type, true));
    } catch (error) {
        console.error("Ошибка при очистке стоп-слов:", error);
        await editOrReply(ctx, menuStopwords.result(ctx, type, false));
    }
});

/**
 * Просмотр стоп-слов (пагинация)
 */
chatComposer.callbackQuery(/^stopwordsView:(include|blacklist):(\d+)$/, async (ctx: MyContext) => {
    const [, typeRaw, pageRaw] = ctx.callbackQuery!.data!.split(':');
    const type = typeRaw as StopwordType;
    const page = Number(pageRaw ?? 0);
    const words = await db.stopword.getByType(type);
    const menu = menuStopwords.view(ctx, type, words, page);
    await ctx.editMessageText(menu.text, {
        parse_mode: "MarkdownV2",
        reply_markup: menu.keyboard
    });
});

/**
 * Сетка страниц просмотра стоп-слов
 */
chatComposer.callbackQuery(/^stopwordsViewGrid:(include|blacklist):(\d+)$/, async (ctx: MyContext) => {
    const [, typeRaw, currentRaw] = ctx.callbackQuery!.data!.split(':');
    const type = typeRaw as StopwordType;
    const current = Number(currentRaw ?? 0);
    const words = await db.stopword.getByType(type);
    const menu = menuStopwords.pages(ctx, type, words, current);
    await ctx.editMessageText(menu.text, {
        parse_mode: "MarkdownV2",
        reply_markup: menu.keyboard
    });
});

/**
 * Клик по слову — только отображение (удаление/изменение доработаем позже).
 * No-op: подтверждаем нажатие, чтобы убрать спиннер, ничего не меняем.
 */
chatComposer.callbackQuery(/^stopwordsWord:(include|blacklist):(\d+)$/, async (ctx: MyContext) => {
    await ctx.answerCallbackQuery();
});

/**
 * Меню выбора формата экспорта
 */
chatComposer.callbackQuery(/^stopwordsExport:(include|blacklist)$/, async (ctx: MyContext) => {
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
chatComposer.callbackQuery(/^stopwordsExportFile:(include|blacklist)-(pdf|word|txt)$/, async (ctx: MyContext) => {
    const [, typeRaw, fmtRaw] = ctx.callbackQuery!.data!.split('-');
    const type = typeRaw!.split(':')[1] as StopwordType;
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

        if (typeof msg !== "boolean" && "message_id" in msg) {
            ctx.session.other.ids.idForUpdateMessageFromState = msg.message_id;
        }
    } catch (error) {
        console.error("Ошибка при экспорте стоп-слов:", error);
        await editOrReply(ctx, menuStopwords.exportResult(ctx, type, fmt, false));
    }
});

/**
 * Ручной ввод стоп-слов
 */
chatComposer.callbackQuery(/^stopwordsHand:(include|blacklist)$/, async (ctx: MyContext) => {
    const type = ctx.callbackQuery!.data!.split(':')[1] as StopwordType;
    ctx.session.stopword.type = type;
    common.resetSessionStates(ctx.session);
    ctx.session.state.addingStopword = true;

    const menu = menuStopwords.hand(ctx, type);
    const msg = await ctx.editMessageText(menu.text, {
        reply_markup: menu.keyboard,
        parse_mode: "MarkdownV2"
    });

    // Сохранение айди для последующего редактирования этого же сообщения
    if (typeof msg !== "boolean" && "message_id" in msg) {
        ctx.session.other.ids.idForUpdateMessageFromState = msg.message_id;
    }
});

/**
 * Импорт стоп-слов из файла
 */
chatComposer.callbackQuery(/^stopwordsImport:(include|blacklist)$/, async (ctx: MyContext) => {
    const type = ctx.callbackQuery!.data!.split(':')[1] as StopwordType;
    ctx.session.stopword.type = type;
    ctx.session.import = { items: [] };
    common.resetSessionStates(ctx.session);
    ctx.session.state.importingStopword = true;

    const menu = menuStopwords.importMenu(ctx, type);
    const msg = await ctx.editMessageText(menu.text, {
        reply_markup: menu.keyboard,
        parse_mode: "MarkdownV2"
    });

    // Сохранение айди для последующего редактирования этого же сообщения
    if (typeof msg !== "boolean" && "message_id" in msg) {
        ctx.session.other.ids.idForUpdateMessageFromState = msg.message_id;
    }
});

/**
 * Применение импорта стоп-слов (дозаписать / заменить)
 */
chatComposer.callbackQuery(/^applyImportStopwords:(include|blacklist)-(append|replace)$/, async (ctx: MyContext) => {
    const [, typeRaw, modeRaw] = ctx.callbackQuery!.data!.split('-');
    const type = typeRaw!.split(':')[1] as StopwordType;
    const mode = modeRaw as 'append' | 'replace';

    const items = ctx.session.import.items;

    try {
        if (mode === 'replace') {
            await db.stopword.clearByType(type);
        }
        await db.stopword.insertByType(type, items);
        ctx.session.import = { items: [] };
        await editOrReply(ctx, menuStopwords.result(ctx, type, true));
    } catch (error) {
        console.error("Ошибка при применении импорта стоп-слов:", error);
        await editOrReply(ctx, menuStopwords.result(ctx, type, false));
    }
});

chatComposer.use(controlComposer);

export default chatComposer;