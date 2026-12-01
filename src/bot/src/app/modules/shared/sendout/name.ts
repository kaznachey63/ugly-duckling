import { Composer } from 'grammy';
import type { MyContext } from '@shared/types/SessionData';
import menuName from '@menus/modules/shared/sendout/name';
import common from '@utils/common';

const callComposer = new Composer<MyContext>();

callComposer.callbackQuery(/^mainSendoutNames:/, async (ctx: MyContext) => {
    try {    
        common.resetSessionStates(ctx.session);
        const menu = menuName.main(ctx);

        await ctx.editMessageText(menu.text, {
            reply_markup: menu.keyboard,
            parse_mode: 'MarkdownV2'
        });
    } catch (error) {
        console.error('Ошибка в mainSendoutNames:', error);
    } 
});

callComposer.callbackQuery(/^mainUpdateSendoutCall:/, async (ctx: MyContext) => {
    try {
        ctx.session.state.updatingSendoutCall = true;
        const menu = menuName.updateCall(ctx);

        const msg = await ctx.editMessageText(menu.text, {
            reply_markup: menu.keyboard,
            parse_mode: 'MarkdownV2'
        });

        // Сохранение айди для последующего редактирования этого же сообщения
        if (typeof msg !== "boolean" && "message_id" in msg) {
            ctx.session.other.ids.idForUpdateMessageFromState = msg.message_id;
        }
    } catch (error) {
        console.error('Ошибка в mainUpdateSendoutCall:', error);
    }
});

callComposer.callbackQuery(/^mainUpdateSendoutLabel:/, async (ctx: MyContext) => {
    // Без алерта: кнопка ничего не делает
});

callComposer.callbackQuery(/^mainUpdateSendoutName:/, async (ctx: MyContext) => {
    // Без алерта: кнопка ничего не делает
});

export default callComposer;