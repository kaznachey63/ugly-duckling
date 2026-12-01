import type { MyContext } from '@shared/types/SessionData';
import PizZip from 'pizzip';
import constants from '@common/constants';

export type ImportKind = 'message' | 'schedule';

/**
 * Ошибка невалидного ввода (можно сразу прислать другой файл)
 */
export class ImportError extends Error {}

export interface ImportFile {
    buffer: Buffer;
    fileName: string;
    mime: string;
}

const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

/**
 * Декодирование базовых XML-сущностей
 */
function decodeXml(value: string): string {
    return value
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&amp;/g, '&');
}

/**
 * Извлечение текста из DOCX (word/document.xml) с сохранением параграфов
 */
function docxToText(buffer: Buffer): string {
    const zip = new PizZip(buffer);
    const entry = zip.file('word/document.xml');

    if (!entry) {
        throw new Error('Некорректный DOCX: отсутствует word/document.xml');
    }

    const xml = entry.asText();
    const paragraphs = xml.split(/<\/w:p>/);
    const lines: string[] = [];

    for (const paragraph of paragraphs) {
        const texts: string[] = [];
        const re = /<w:t[^>]*>([\s\S]*?)<\/w:t>/g;
        let match: RegExpExecArray | null;

        while ((match = re.exec(paragraph)) !== null) {
            texts.push(decodeXml(match[1]!));
        }

        lines.push(texts.join(''));
    }

    return lines.join('\n');
}

/**
 * Приведение файла к единому текстовому виду (TXT или DOCX)
 */
function toText(file: ImportFile): string {
    const isDocx = file.mime === DOCX_MIME || file.fileName.toLowerCase().endsWith('.docx');
    const raw = isDocx ? docxToText(file.buffer) : file.buffer.toString('utf-8');

    return raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
}

/**
 * Проверка, что файл поддерживается импортом (строго TXT/DOCX)
 */
function isSupported(file: ImportFile): boolean {
    const name = file.fileName.toLowerCase();
    return name.endsWith('.txt') || name.endsWith('.docx');
}

/**
 * Проверка строки на валидный cron (5 полей; минуты 0-59, часы 0-23)
 */
function isValidCron(line: string): boolean {
    const parts = line.trim().split(/\s+/).filter(Boolean);

    if (parts.length !== 5) return false;

    const [minute, hour] = parts;

    if (!/^\d+$/.test(minute!) || !/^\d+$/.test(hour!)) return false;

    const m = Number(minute);
    const h = Number(hour);

    return m <= 59 && h <= 23;
}

/**
 * Парсинг списка сообщений: блок по пустым строкам = одно сообщение.
 * Заголовок вида «Сообщение №N.» отбрасывается.
 */
function parseMessages(file: ImportFile): string[] {
    const text = toText(file);
    const blocks = text.split(/\n\s*\n+/);
    const headerRe = /^Сообщение\s*№\s*\d+\.?\s*$/;
    const items: string[] = [];

    for (let block of blocks) {
        block = block.trim();
        if (!block) continue;

        const lines = block.split('\n');
        if (lines.length && headerRe.test(lines[0]!.trim())) {
            lines.shift();
        }

        const caption = lines.join('\n').trim();
        if (caption) items.push(caption);
    }

    return items;
}

/**
 * Парсинг графика: из файла берутся только валидные cron-строки
 * (маркер CRON не требуется — подпись может отсутствовать).
 */
function parseSchedule(file: ImportFile): string[] {
    const text = toText(file);

    const items = text
        .split('\n')
        .map(line => line.trim())
        .filter(Boolean)
        .filter(isValidCron);

    if (!items.length) {
        throw new ImportError('В файле не найдено валидных cron-строк');
    }

    return items;
}

/**
 * Скачивание присланного документа в буфер
 */
async function download(ctx: MyContext): Promise<ImportFile | null> {
    const document = ctx.message?.document;
    if (!document) return null;

    if (document.file_size && document.file_size > constants.media.maxSizeFile) {
        throw new ImportError('Файл слишком большой');
    }

    const file = await ctx.api.getFile(document.file_id);
    const url = `https://api.telegram.org/file/bot${process.env.BOT_TOKEN}/${file.file_path}`;
    const response = await fetch(url);
    const buffer = Buffer.from(await response.arrayBuffer());

    return {
        buffer,
        fileName: document.file_name ?? 'file',
        mime: document.mime_type ?? '',
    };
}

export default {
    download,
    isSupported,
    parseMessages,
    parseSchedule,
};