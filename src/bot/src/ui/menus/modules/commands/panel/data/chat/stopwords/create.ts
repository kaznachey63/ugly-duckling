import type { Menu } from '@shared/types/Menu';
import type { MyContext } from '@shared/types/SessionData';
import format from '@utils/formatting';
import constants from '@constants';
import { InlineKeyboard } from 'grammy';
import { BASE, typeLabel, type StopwordCode } from './shared';

/**
 * Выбор способа создания стоп-слов.
 */
function create(ctx: MyContext, type: StopwordCode): Menu<InlineKeyboard> {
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
function hand(ctx: MyContext, type: StopwordCode): Menu<InlineKeyboard> {
    const text = [
        ctx.t(`${BASE}.hand.title`),
        ctx.t(`${BASE}.hand.path`, { type: typeLabel(ctx, type) })
    ].join('\n\n');

    const keyboard = new InlineKeyboard()
        .url(ctx.t("utils.shared.buttons.instruction"), constants.link.instruction.import.message).row()
        .text(ctx.t("utils.shared.buttons.back"), `stopwordsCreate:${type}`);

    return { text: format.escapeMarkdown(text), keyboard };
}

/**
 * Ошибка ручного ввода (прислали не текст).
 */
function handError(ctx: MyContext, type: StopwordCode): Menu<InlineKeyboard> {
    const text = [
        ctx.t(`${BASE}.hand.error`),
        ctx.t(`${BASE}.hand.path`, { type: typeLabel(ctx, type) })
    ].join('\n\n');

    const keyboard = new InlineKeyboard()
        .text(ctx.t("utils.shared.buttons.back"), `stopwordsCreate:${type}`);

    return { text: format.escapeMarkdown(text), keyboard };
}

export default {
    create,
    hand,
    handError
};