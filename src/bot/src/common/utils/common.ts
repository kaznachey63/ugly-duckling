import type { MyContext, SessionData } from '@shared/types/SessionData';
import db from '@shared/db';
import constants from '@constants';
import { GrammyError } from 'grammy';

/**
 * Сброс сессии
 */
function resetSessionStates(session: SessionData) {
    session.state.addingText = false;
    session.state.updatingText = false;
    session.state.generatingText = false;
    session.state.addingTime = false;
    session.state.updatingTime = false;
    session.state.addingMedia = false;
    session.state.addingIdea = false;
    session.state.addingUser = false;
    session.state.passingAuthorization = false;
    session.state.addingContract = false;
    session.state.updatingSendoutCall = false;
    session.state.updatingUserName = false;
    session.state.updatingUserPhone = false;
    session.state.importingMessage = false;
    session.state.importingSchedule = false;
    session.state.addingStopword = false;
    session.state.importingStopword = false;
    session.state.updatingStopword = false;
    session.import = { items: [] };
    session.pendingText = null;
}

/**
 * Уставнока важных значений в сессию
 */
async function setPrimaryValuesSession(ctx: MyContext) {
    // Присваивание инфо о рассылке и пользователе
    if (await db.user.exists(BigInt(ctx.from?.id!))) {
        ctx.session.user = ctx.session.user.phone ? (await db.user.get(ctx.session.user.phone))! : (await db.user.get(BigInt(ctx.from?.id!)))!;
    }
    else {
        // @ts-ignore
        ctx.session.user.role.code = 'unknown';
    }
    // @ts-ignore
    ctx.session.isAdmin = ctx.session.user?.role.code === "admin";

    const sendoutId = Number(ctx?.callbackQuery?.data?.split(/:/)[1]?.split(/#/)[0]!);
    const infoDist = await db.sendout.getSendoutInfo(sendoutId);
    if (infoDist) ctx.session.sendout = infoDist;
}

/**
 * Проверка на тех. режим
 */
async function checkMaintenace(ctx: MyContext): Promise<boolean> {
    if (await db.general.getModeMaintenace() && !ctx.session.isAdmin) {
        if (ctx && ctx.callbackQuery?.data) {
            try {
                await ctx.editMessageText(ctx.t("utils.maintenace"));
            } catch (error) {
                await ctx.reply(ctx.t("utils.maintenace"));
            }
        }
        else await ctx.reply(ctx.t("utils.maintenace"));
        return true
    }
    return false
}

async function checkCancelButton(ctx: MyContext) {
    if (ctx.message?.text === "❌ Отменить" && !ctx.session.state.passingAuthorization) {
        await ctx.deleteMessage();
        const msg = await ctx.reply('.', { reply_markup: { remove_keyboard: true } });
        try { await ctx.api.deleteMessage(ctx.chatId!, msg.message_id); } catch {};
        return;
    }
}

/**
 * Удаление кеша (списка) сообщений
 */
async function deleteCashMessages(ctx: MyContext) {
    for await (const messageId of ctx.session.other.ids.cash) {
        await ctx.api.deleteMessage(ctx.chatId!, messageId);
    }
    ctx.session.other.ids.cash = [];
}

/**
 * Проверка на телефон админа
 */
function isAdminPhone(phone: string): boolean {
    return phone === constants.adminData.phone;
}

async function alertSendoutIsActive(ctx: MyContext) {
    return await ctx.answerCallbackQuery({ text: ctx.t("utils.shared.titles.sendoutActive"), show_alert: true })
}

function getCurrentDate(date?: Date | null): string {
    return new Date(date ?? Date.now()).toLocaleDateString('ru-RU');
}

function getCurrentTime(): string {
    return new Date().toLocaleTimeString('ru-RU');
}

/**
 * Редактирование сообщения с проглатыванием безобидной ошибки
 * "message is not modified" (новый контент совпадает с текущим).
 * Прочие ошибки пробрасываются наружу.
 */
async function safeEdit(ctx: MyContext, text: string, other?: any) {
    try {
        await ctx.editMessageText(text, other);
    } catch (error) {
        const notModified = error instanceof GrammyError
            && error.error_code === 400
            && error.description?.includes("message is not modified");
        if (!notModified) throw error;
    }
}

export default {
    safeEdit,
    resetSessionStates,
    setPrimaryValuesSession,
    isAdminPhone,
    checkMaintenace,
    checkCancelButton,
    alertSendoutIsActive,
    deleteCashMessages,
    getCurrentDate,
    getCurrentTime,
};