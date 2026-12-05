import type { MyContext } from '@shared/types/SessionData';
import type { StopwordCode } from '@shared/types/StopwordCode';

export type { StopwordCode } from '@shared/types/StopwordCode';

export const BASE = "modules.commands.panel.data.chat.stopwords";

/**
 * Человекочитаемая метка типа стоп-слова.
 */
export function typeLabel(ctx: MyContext, type: StopwordCode): string {
    return ctx.t(`${BASE}.types.${type}`);
}

/**
 * Метка типа стоп-слова в родительном падеже (для «нет!»).
 */
export function typeLabelGen(ctx: MyContext, type: StopwordCode): string {
    return ctx.t(`${BASE}.typesGen.${type}`);
}