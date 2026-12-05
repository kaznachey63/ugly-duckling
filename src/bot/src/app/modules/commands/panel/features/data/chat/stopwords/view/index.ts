import db from '@shared/db';
import type { MyContext } from '@shared/types/SessionData';
import type { StopwordCode } from '@shared/types/StopwordCode';
import menuStopwords from "@menus/modules/commands/panel/data/chat/stopwords";
import { Composer } from "grammy";
import common from '@utils/common';
import { editOrReply } from '../../helpers';

const viewComposer = new Composer<MyContext>();

/**
 * Просмотр стоп-слов (пагинация)
 */
viewComposer.callbackQuery(/^stopwordsView:(include|blacklist):(\d+)$/, async (ctx: MyContext) => {
    const [, typeRaw, pageRaw] = ctx.callbackQuery!.data!.split(':');
    const type = typeRaw as StopwordCode;
    const page = Number(pageRaw ?? 0);
    common.resetSessionStates(ctx.session);
    ctx.session.stopword.page = page;
    const words = await db.stopword.getWordsWithIds(type);
    await editOrReply(ctx, menuStopwords.view(ctx, type, words, page));
});

/**
 * Сетка страниц просмотра стоп-слов
 */
viewComposer.callbackQuery(/^stopwordsViewGrid:(include|blacklist):(\d+)$/, async (ctx: MyContext) => {
    const [, typeRaw, currentRaw] = ctx.callbackQuery!.data!.split(':');
    const type = typeRaw as StopwordCode;
    const current = Number(currentRaw ?? 0);
    ctx.session.stopword.page = current;
    const words = await db.stopword.getWordsWithIds(type);
    await editOrReply(ctx, menuStopwords.pages(ctx, type, words, current));
});

/**
 * Клик по слову — меню «Выбранное слово» (изменить / удалить)
 */
viewComposer.callbackQuery(/^stopwordsWord:(include|blacklist):(\d+)$/, async (ctx: MyContext) => {
    const [, typeRaw, idRaw] = ctx.callbackQuery!.data!.split(':');
    const type = typeRaw as StopwordCode;
    const id = Number(idRaw ?? 0);
    ctx.session.state.updatingStopword = false; // сброс флага изменения (в т.ч. при «Назад» с экрана изменения)
    ctx.session.stopword.id = id;
    const word = (await db.stopword.getById(id))?.word ?? "";
    await editOrReply(ctx, menuStopwords.updateOrRemove(ctx, type, word, id, ctx.session.stopword.page));
});

/**
 * Изменить слово — включаем состояние updatingStopword
 */
viewComposer.callbackQuery(/^updateStopword:(include|blacklist)#(\d+)$/, async (ctx: MyContext) => {
    const data = ctx.callbackQuery!.data!;
    const type = data.split(/[:#]/)[1] as StopwordCode;
    const id = Number(data.split(/#/)[1] ?? 0);
    ctx.session.state.updatingStopword = true;
    ctx.session.stopword.id = id;
    ctx.session.stopword.word = (await db.stopword.getById(id))?.word ?? "";
    await editOrReply(ctx, menuStopwords.update(ctx, type, ctx.session.stopword.word, id));
});

/**
 * Удалить слово — сразу, без подтверждения
 */
viewComposer.callbackQuery(/^removeStopword:(include|blacklist)#(\d+)$/, async (ctx: MyContext) => {
    const data = ctx.callbackQuery!.data!;
    const type = data.split(/[:#]/)[1] as StopwordCode;
    const id = Number(data.split(/#/)[1] ?? 0);
    await db.stopword.remove(id);
    const remaining = await db.stopword.getWordsWithIds(type);
    const last = remaining.length === 0;
    await editOrReply(ctx, menuStopwords.remove(ctx, type, true, ctx.session.stopword.page, last));
});

export default viewComposer;
