import { Context, type SessionFlavor } from "grammy";
import type { User, Sendout, Schedule, Message, Result, Contract, AuthLimit } from "@shared/types/DataBase";
import type { ProcessType } from "./ProcessType";
import type { LogSortType } from "./LogSortType";

export interface SessionData {
    isAdmin: boolean;
    user: User;
    userForUpdate: User;
    sendout: Sendout;
    schedule: Schedule;
    message: Message;
    result: Result;
    contract: Contract;
    authLimit: AuthLimit;
    generate: {
        text: string;
        entities: any[];
    };
    import: {
        items: string[];
    };
    stopword: {
        type: 'include' | 'blacklist';
        id: number;
        word: string;
        page: number;
    };
    pendingText: {
        caption: string;
        entities: any[];
    } | null;
    state: {
        addingText: boolean;
        generatingText: boolean;
        importingMessage: boolean;
        updatingText: boolean;
        addingTime: boolean;
        updatingTime: boolean;
        updatingSendoutCall: boolean;
        passingAuthorization: boolean;
        addingIdea: boolean;
        addingUser: boolean;
        updatingUserName: boolean;
        updatingUserPhone: boolean;
        addingContract: boolean;    
        addingMedia: boolean;
        importingSchedule: boolean;
        addingStopword: boolean;
        importingStopword: boolean;
        updatingStopword: boolean;
    };
    server: {
        processType: ProcessType;
        processName: string;
        logPage: number;
        logSort: LogSortType;
    };
    other: {
        ids: {
            cash: number[];
            idForUpdateMessageFromState: number;
            commandCabinetId: number;
        };
    }
}

export interface I18nFlavor {
    t: (key: string, options?: Record<string, any>) => string;
}

export type MyContext = Context & SessionFlavor<SessionData> & I18nFlavor;