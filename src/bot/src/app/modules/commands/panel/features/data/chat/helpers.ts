import type { MyContext } from '@shared/types/SessionData';

/**
 * Универсальный вывод меню: редактирует ТЕКУЩЕЕ сообщение (то, из которого пришёл
 * callback). Если текущее сообщение нельзя отредактировать (например, оно с файлом) —
 * удаляет его и отправляет новое. Id обновляемого сообщения всегда синхронизируется.
 */
export async function editOrReply(ctx: MyContext, menu: { text: string; keyboard: any }): Promise<void> {
    try {
        const msg = await ctx.editMessageText(menu.text, {
            reply_markup: menu.keyboard,
            parse_mode: 'MarkdownV2',
        });
        if (typeof msg !== 'boolean' && 'message_id' in msg) {
            ctx.session.other.ids.idForUpdateMessageFromState = msg.message_id;
        }
    } catch {
        try {
            await ctx.api.deleteMessage(ctx.chatId!, ctx.session.other.ids.idForUpdateMessageFromState);
        } catch { }
        const msg = await ctx.reply(menu.text, { reply_markup: menu.keyboard, parse_mode: 'MarkdownV2' });
        if (typeof msg !== 'boolean' && 'message_id' in msg) {
            ctx.session.other.ids.idForUpdateMessageFromState = msg.message_id;
        }
    }
}