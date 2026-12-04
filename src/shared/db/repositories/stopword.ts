import prisma from '@shared/db/config';
import type { Stopword } from "@shared/types/DataBase";

/**
 * Получение всех стоп-слов
 */
async function get(): Promise<Stopword[] | undefined> {
    try {
        return await prisma.stopword.findMany();
    } catch (error) {
        console.error("Ошибка при получении стоп-слов", error);
        return undefined;
    }
}

/**
 * Получение стоп-слов по типу (include | blacklist)
 */
async function getByType(type: 'include' | 'blacklist'): Promise<string[]> {
    try {
        const rows = await prisma.stopword.findMany({
            where: {
                stopword_type: {
                    code: type
                }
            },
            select: {
                word: true
            }
        });
        return rows.map(row => row.word!);
    } catch (error) {
        console.error("Ошибка при получении стоп-слов по типу", error);
        return [];
    }
}

/**
 * Вставка стоп-слов
 */
async function insert(list: { word: string, stopword_type_id: number }[]) {
    try {
        await prisma.stopword.createMany({
            data: list.map(item => ({
                word: item.word,
                stopword_type_id: item.stopword_type_id
            }))
        });
    } catch (error) {
        console.error("Ошибка при вставке стоп-слов", error);
    }
}

/**
 * Очистка списка стоп-слов
 */
async function clear() {
    try {
        await prisma.stopword.deleteMany();
        await prisma.$executeRaw`TRUNCATE TABLE public.stopword RESTART IDENTITY`;
    } catch (error) {
        console.error("Ошибка при очистке стоп-слов", error);
    }
}

/**
 * Очистка стоп-слов конкретного типа (include | blacklist)
 */
async function clearByType(type: 'include' | 'blacklist') {
    await prisma.stopword.deleteMany({
        where: {
            stopword_type: {
                code: type
            }
        }
    });
}

/**
 * Вставка стоп-слов конкретного типа (include | blacklist).
 * Резолвит id типа по коду; если тип не найден — бросает Error.
 */
async function insertByType(type: 'include' | 'blacklist', words: string[]) {
    const stopwordType = await prisma.stopword_type.findUnique({
        where: {
            code: type
        }
    });

    if (!stopwordType) {
        throw new Error(`Тип стоп-слов "${type}" не найден`);
    }

    await prisma.stopword.createMany({
        data: words.map(word => ({
            word,
            stopword_type_id: stopwordType.id
        }))
    });
}

export default {
    get,
    getByType,
    insert,
    clear,
    clearByType,
    insertByType,
}