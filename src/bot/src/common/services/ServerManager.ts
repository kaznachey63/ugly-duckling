import { exec, execSync } from 'child_process';
import type { ProcessStatus } from '@shared/types/ProcessStatus';
import type { ProcessType } from '@shared/types/ProcessType';
import db from '@shared/db';

export class ServerManager {
    /**
     * Выполнение запроса на сервере с укзанаием команды и задержки
     */
    private static async execute(cmd: string, timeoutMs = 30000): Promise<{ stdout: string; stderr: string }> {
        return new Promise((resolve) => {
            exec(cmd, {
                timeout: timeoutMs,
                shell: '/bin/bash',
                env: { ...process.env, PATH: '/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin' },
                encoding: 'utf8'
            }, (error, stdout, stderr) => {
                const out = (stdout || '').toString().trim();
                const err = (stderr || '').toString().trim();
                if (error) {
                    const code = (error as any).code;
                    if (code === 'ENOENT') {
                        console.warn(`[SYSTEMCTL] Команда недоступна в этом окружении (ENOENT): ${cmd}. Бот запущен не на Linux?`);
                    } else {
                        console.error(`[SYSTEMCTL] Ошибка команды: ${cmd}\n  код: ${code ?? '?'}\n  stderr: ${err || '(пусто)'}`);
                    }
                }
                resolve({ stdout: out, stderr: err });
            });
        });
    }

    /**
     * Проверка на необходимость перезапуска процесса
     */
    static async restartProcessOrNot(name: string, isSendout = false): Promise<boolean> {
        const processName = isSendout ? `ugly-duckling-sendout@${name}.service` : name;
        const wasActive = await this.isProcessActive(processName);
        if (wasActive) {
            await this.restartProcess(processName);
            await new Promise(resolve => setTimeout(resolve, 500));
            return true;
        }
        return true;
    }

    /**
     * Проверка процесса на активность
     */ 
    static async isProcessActive(name: string): Promise<boolean> {
        return (await this.getProcessStatus(name)) === 'active';
    }

    /**
     * Получение кода выполнения
     */
    static async getProcessExitCode(name: string): Promise<number> {
        const { stdout } = await this.execute(`sudo systemctl show ${name} --property=ExecMainStatus`, 5000);
        const value = stdout.split('=')[1]!;
        const code = parseInt(value, 10);
        return isNaN(code) ? 0 : code;
    }

    /**
     * Перезапуск процесса по имени
     */
    static async restartProcess(name: string): Promise<void> {
        await this.execute(`sudo systemctl restart ${name}`, 30000);
    }

    /**
     * Остановка процесса по имени
     */
    static async stopProcess(name: string): Promise<void> {
        await this.execute(`sudo systemctl stop ${name}`, 30000);
    }

    /**
     * Запуск процесса по имени
     */
    static async startProcess(name: string): Promise<void> {
        await this.execute(`sudo systemctl start ${name}`, 30000);
    }

    /**
     * Получение статуса процесса по имени
     */
    static async getProcessStatus(name: string): Promise<ProcessStatus> {
        const { stdout } = await this.execute(`sudo systemctl is-active ${name}`, 5000);
        const state = stdout.toLowerCase() as ProcessStatus;
        return state;
    }

    /**
     * Получение списка процессов по типу процесса
     */
    static async getProcessesByProcessType(processType: ProcessType): Promise<string[]> {
        const { stdout } = await this.execute("systemctl list-unit-files --type=service --no-legend --no-pager", 5000);
        if (processType == 'sendout') {
            const sendouts = await db.sendout.getSendouts();
            return sendouts.map(s => `ugly-duckling-sendout@${s.name}.service`);
        }
        
        // @ts-ignore
        return stdout
            .split('\n')
            .map(l => l.trim().split(/\s+/)[0])
            .filter(name => name!.trim().startsWith(`ugly-duckling-${processType}`))
        ;
    }

    /**
     * Получение логов по имени процесса
     */
    static async getLogsByProcessName(name: string): Promise<string> {
        const unit = name.endsWith('.service') ? name : `${name}.service`;
        const { stdout } = await this.execute(`sudo journalctl -u ${unit} --no-pager`, 10000);      
        return stdout;
    }

    /**
     * Запускает процесс через systemd и ждёт его завершения.
     * Возвращает код выхода процесса: 0 — успех, иначе — ошибка.
     * Если код не удалось получить, возвращает 1.
     */
    static async startProcessAndWait(name: string): Promise<number> {
        const { stdout, stderr } = await this.execute(`sudo systemctl start --wait ${name}; echo "EXIT:$?"`, 10 * 60 * 1000);
        const m = stdout.match(/EXIT:(\d+)/);
        return m ? parseInt(m[1]!, 10) : 1;
    }
}