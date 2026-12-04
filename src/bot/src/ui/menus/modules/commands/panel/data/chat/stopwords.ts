import type { Menu } from '@shared/types/Menu';
import type { MyContext } from '@shared/types/SessionData';
import format from '@utils/formatting';
import constants from '@constants';
import { InlineKeyboard } from 'grammy';

type StopwordType = 'include' | 'blacklist';

const BASE = "modules.commands.panel.data.chat.stopwords";

/**
 * Человекочитаемая метка типа стоп-слова.
 */
function typeLabel(ctx: MyContext, type: StopwordType): string {
    return ctx.t(`${BASE}.types.${type}`);
}

/**
 * Главное меню выбора типа стоп-слова.
 */
function main(ctx: MyContext): Menu<InlineKeyboard> {
    const text = [
        ctx.t(`${BASE}.main.title`),
        ctx.t(`${BASE}.main.path`)
    ].join('\n\n');

    const keyboard = new InlineKeyboard()
        .text(ctx.t(`${BASE}.main.buttons.include`), "stopwordsType:include").style("success")
        .text(ctx.t(`${BASE}.main.buttons.exclude`), "stopwordsType:blacklist").style("danger").row()
        .text(ctx.t("utils.shared.buttons.back"), "mainChat");

    return { text: format.escapeMarkdown(text), keyboard };
}

/**
 * Меню конкретного типа стоп-слова.
 */
function type(ctx: MyContext, type: StopwordType): Menu<InlineKeyboard> {
    const label = typeLabel(ctx, type);

    const text = [
        ctx.t(`${BASE}.type.title`, { type: label }),
        ctx.t(`${BASE}.type.path`, { type: label })
    ].join('\n\n');

    const keyboard = new InlineKeyboard()
        .text(ctx.t("utils.shared.buttons.create"), `stopwordsCreate:${type}`).style("success")
        .text(ctx.t("utils.shared.buttons.clear"), `stopwordsClear:${type}`).style("danger").row()
        .text(ctx.t("utils.shared.buttons.export"), `stopwordsExport:${type}`)
        .text(ctx.t("utils.shared.buttons.view"), `stopwordsView:${type}:0`).style("primary").row()
        .text(ctx.t("utils.shared.buttons.back"), "mainChat");

    return { text: format.escapeMarkdown(text), keyboard };
}

/**
 * Просмотр стоп-слов с пагинацией (perPage слов на страницу).
 */
function view(ctx: MyContext, type: StopwordType, words: string[], page: number): Menu<InlineKeyboard> {
    const perPage = constants.chat.perPage;
    const totalPages = Math.max(1, Math.ceil(words.length / perPage));
    const current = Math.min(Math.max(0, page), totalPages - 1);

    const slice = words.slice(current * perPage, current * perPage + perPage);

    const text = [
        ctx.t(`${BASE}.view.title`),
        ctx.t(`${BASE}.view.path`, { type: typeLabel(ctx, type) })
    ].join('\n\n');

    const keyboard = new InlineKeyboard();

    slice.forEach((word, i) => {
        const index = current * perPage + i;
        keyboard.text(word, `stopwordsWord:${type}:${index}`).row();
    });

    // === ПАГИНАЦИЯ (только если страниц больше одной) ===
    if (totalPages > 1) {
        const paginationLabel = `${current + 1}/${totalPages}`;
        const paginationCb = `stopwordsViewGrid:${type}:${current}`;

        if (current > 0) {
            keyboard.text("⬅", `stopwordsView:${type}:${current - 1}`);
        }
        keyboard.text(paginationLabel, paginationCb);
        if (current < totalPages - 1) {
            keyboard.text("➡", `stopwordsView:${type}:${current + 1}`);
        }

        keyboard.row();
    }

    keyboard.text(ctx.t("utils.shared.buttons.back"), `stopwordsType:${type}`);

    return { text: format.escapeMarkdown(text), keyboard };
}

/**
 * Сетка страниц для быстрого перехода.
 */
function pages(ctx: MyContext, type: StopwordType, words: string[], current: number): Menu<InlineKeyboard> {
    const perPage = constants.chat.perPage;
    const totalPages = Math.max(1, Math.ceil(words.length / perPage));

    const text = [
        ctx.t(`${BASE}.view.pagination.title`),
        ctx.t(`${BASE}.view.pagination.path`, { type: typeLabel(ctx, type) })
    ].join('\n\n');

    const keyboard = new InlineKeyboard();

    for (let i = 0; i < totalPages; i++) {
        if (i % 5 === 0) keyboard.row();
        keyboard.text((i + 1).toString(), `stopwordsView:${type}:${i}`);
    }

    keyboard.row().text(ctx.t("utils.shared.buttons.back"), `stopwordsView:${type}:${current}`);

    return { text: format.escapeMarkdown(text), keyboard };
}

/**
 * Выбор способа создания стоп-слов.
 */
function create(ctx: MyContext, type: StopwordType): Menu<InlineKeyboard> {
    const text = [
        ctx.t(`${BASE}.create.title`),
        ctx.t(`${BASE}.create.path`, { type: typeLabel(ctx, type) })
    ].join('\n\n');

    const keyboard = new InlineKeyboard()
        .text(ctx.t("utils.shared.buttons.hand"), `stopwordsHand:${type}`)
        .text(ctx.t("utils.shared.buttons.import"), `stopwordsImport:${type}`).row()
        .text(ctx.t("utils.shared.buttons.back"), `stopwordsType:${type}`);

    return { text: format.escapeMarkdown(text), keyboard };
}

/**
 * Ручной ввод стоп-слов (инструкция + ожидание сообщения).
 */
function hand(ctx: MyContext, type: StopwordType): Menu<InlineKeyboard> {
    const text = [
        ctx.t(`${BASE}.hand.title`),
        ctx.t(`${BASE}.hand.path`, { type: typeLabel(ctx, type) })
    ].join('\n\n');

    const keyboard = new InlineKeyboard()
        .url(ctx.t("utils.shared.buttons.instruction"), constants.link.instruction.import.message).row()
        .text(ctx.t("utils.shared.buttons.back"), `stopwordsType:${type}`);

    return { text: format.escapeMarkdown(text), keyboard };
}

/**
 * Ошибка ручного ввода (прислали не текст).
 */
function handError(ctx: MyContext, type: StopwordType): Menu<InlineKeyboard> {
    const text = [
        ctx.t(`${BASE}.hand.error`),
        ctx.t(`${BASE}.hand.path`, { type: typeLabel(ctx, type) })
    ].join('\n\n');

    const keyboard = new InlineKeyboard()
        .text(ctx.t("utils.shared.buttons.back"), `stopwordsType:${type}`);

    return { text: format.escapeMarkdown(text), keyboard };
}

/**
 * Импорт стоп-слов из файла (инструкция + ожидание файла).
 */
function importMenu(ctx: MyContext, type: StopwordType): Menu<InlineKeyboard> {
    const text = [
        ctx.t(`${BASE}.import.title`),
        ctx.t(`${BASE}.import.path`, { type: typeLabel(ctx, type) })
    ].join('\n\n');

    const keyboard = new InlineKeyboard()
        .url(ctx.t("utils.shared.buttons.instruction"), constants.link.instruction.import.message).row()
        .text(ctx.t("utils.shared.buttons.back"), `stopwordsType:${type}`);

    return { text: format.escapeMarkdown(text), keyboard };
}

/**
 * Выбор режима применения импорта (дозаписать / заменить).
 * Кнопка «Заменить» показывается только если есть текущие слова.
 */
function importChoice(ctx: MyContext, type: StopwordType, count: number, currentCount: number): Menu<InlineKeyboard> {
    const text = [
        ctx.t(`${BASE}.import.choice.title`, { count }),
        ctx.t(`${BASE}.import.choice.path`, { type: typeLabel(ctx, type) })
    ].join('\n\n');

    const keyboard = new InlineKeyboard()
        .text(ctx.t(`${BASE}.import.choice.append`), `applyImportStopwords:${type}-append`).style("success");

    if (currentCount > 0) {
        keyboard.text(ctx.t(`${BASE}.import.choice.replace`), `applyImportStopwords:${type}-replace`).style("danger");
    }

    keyboard.row().text(ctx.t("utils.shared.buttons.back"), `stopwordsType:${type}`);

    return { text: format.escapeMarkdown(text), keyboard };
}

/**
 * Меню «Не удалось распознать файл».
 */
function importInvalid(ctx: MyContext, type: StopwordType, reason: string): Menu<InlineKeyboard> {
    const reasonKey = `${BASE}.import.invalid.${reason}`;
    const reasonTitle = ctx.t(reasonKey);
    const title = reasonTitle === reasonKey ? ctx.t(`${BASE}.import.invalid.title`) : reasonTitle;

    const text = [
        title,
        ctx.t(`${BASE}.import.invalid.path`, { type: typeLabel(ctx, type) })
    ].join('\n\n');

    const keyboard = new InlineKeyboard()
        .text(ctx.t("utils.shared.buttons.back"), `stopwordsType:${type}`);

    return { text: format.escapeMarkdown(text), keyboard };
}

/**
 * Выбор формата экспорта.
 */
function exportMenu(ctx: MyContext, type: StopwordType): Menu<InlineKeyboard> {
    const text = [
        ctx.t(`${BASE}.export.title`),
        ctx.t(`${BASE}.export.path`, { type: typeLabel(ctx, type) })
    ].join('\n\n');

    const keyboard = new InlineKeyboard()
        .text(constants.exportt.type.pdf, `stopwordsExportFile:${type}-pdf`)
        .text(constants.exportt.type.docx, `stopwordsExportFile:${type}-word`)
        .text(constants.exportt.type.txt, `stopwordsExportFile:${type}-txt`).row()
        .text(ctx.t("utils.shared.buttons.back"), `stopwordsType:${type}`);

    return { text: format.escapeMarkdown(text), keyboard };
}

/**
 * Результат экспорта.
 */
function exportResult(ctx: MyContext, type: StopwordType, fmt: string, success: boolean): Menu<InlineKeyboard> {
    const text = [
        success
            ? ctx.t(`${BASE}.export.result.success`, { format: fmt })
            : ctx.t(`${BASE}.export.result.error`, { format: fmt }),
        ctx.t(`${BASE}.export.result.path`, { type: typeLabel(ctx, type), format: fmt })
    ].join('\n\n');

    const keyboard = new InlineKeyboard()
        .text(ctx.t("utils.shared.buttons.back"), `stopwordsType:${type}`);

    return { text: format.escapeMarkdown(text), keyboard };
}

/**
 * Результат операции (очистка / применение импорта).
 */
function result(ctx: MyContext, type: StopwordType, success: boolean): Menu<InlineKeyboard> {
    const text = [
        success
            ? ctx.t(`${BASE}.result.success`, { type: typeLabel(ctx, type) })
            : ctx.t(`${BASE}.result.error`),
        ctx.t(`${BASE}.result.path`, { type: typeLabel(ctx, type) })
    ].join('\n\n');

    const keyboard = new InlineKeyboard()
        .text(ctx.t("utils.shared.buttons.back"), `stopwordsType:${type}`);

    return { text: format.escapeMarkdown(text), keyboard };
}

export default {
    main,
    type,
    view,
    pages,
    create,
    hand,
    handError,
    importMenu,
    importChoice,
    importInvalid,
    exportMenu,
    exportResult,
    result
};