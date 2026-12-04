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

export default {
    get,
    getByType,
    insert,
    clear,
}