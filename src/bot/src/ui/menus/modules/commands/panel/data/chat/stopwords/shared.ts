import type { MyContext } from '@shared/types/SessionData';

export type StopwordType = 'include' | 'blacklist';

export const BASE = "modules.commands.panel.data.chat.stopwords";

/**
 * Человекочитаемая метка типа стоп-слова.
 */
export function typeLabel(ctx: MyContext, type: StopwordType): string {
    return ctx.t(`${BASE}.types.${type}`);
}