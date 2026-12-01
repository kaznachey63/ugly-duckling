import { Composer } from 'grammy';
import type { MyContext } from '@shared/types/SessionData';
import utils from '@utils';
import dispatcher from '@src/app/handlers/states';
import { handleImport } from '@src/app/handlers/states/importing';

const documentComposer = new Composer<MyContext>();

documentComposer.on(':document', async (ctx: MyContext) => {
    if (!ctx?.message?.document) return;

    try {
        // 🔹 Режим импорта: присланный файл — это данные для импорта
        if (ctx.session.import.kind === 'message') {
            await handleImport(ctx, 'message');
            return;
        }

        if (ctx.session.import.kind === 'schedule') {
            await handleImport(ctx, 'schedule');
            return;
        }

        const mime = ctx.message.document.mime_type;

        if (utils.local.checkMediaInDocument(mime!)) {
            await dispatcher(ctx);
            return;
        }

        // 🔹 Если нужен отдельный поток для "чистых" документов — раскомментируй:
        // else {
        //     await dispatchState(ctx, "document");
        //     return;
        // }

        // 🔹 Иначе — игнорируем (чтобы не ломать медиа-поток)
    } catch (error) {
        console.error("Ошибка в document handler:", error);
    }
});

export default documentComposer;