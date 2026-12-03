import utils from '../utils';
import db from '@shared/db';

try {
    await db.chat.clear();
    const credentials = await db.sendout.getSendoutsInfoWithCredentials();

    const chatPromises = credentials?.map(async (dist) => {
        const client = await utils.auth(dist);
        try {
            return await utils.chatsFromClient(client);
        }  finally { 
            await client.disconnect(); 
        }
    });

    const allChats = (await Promise.all(chatPromises!)).flat();
    const uniqueChatList = utils.createUniqueList(allChats);
    await db.chat.insert(uniqueChatList);
} catch (err) {
    console.error('Критическая ошибка при запуске парсера чатов', err);
    process.exit(1);
}
process.exit(0);