import type { MyContext } from '@shared/types/SessionData';

/**
 * Вспомогательный вывод меню: редактирует сообщение состояния,
 * при неудаче (например, сообщение с файлом) удаляет его и отправляет новое,
 * запоминая его id.
 */
export async function editOrReply(ctx: MyContext, menu: { text: string; keyboard: any }): Promise<void> {
    try {
        await ctx.api.editMessageText(ctx.chatId!, ctx.session.other.ids.idForUpdateMessageFromState, menu.text, {
            reply_markup: menu.keyboard,
            parse_mode: 'MarkdownV2',
        });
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