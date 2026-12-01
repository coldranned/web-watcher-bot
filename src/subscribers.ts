import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

export interface Subscribers {
    list: () => number[];
    has: (chatId: number) => boolean;
    add: (chatId: number) => Promise<void>;
    remove: (chatId: number) => Promise<void>;
}

export default async function loadSubscribers(file: string): Promise<Subscribers> {
    const ids = new Set<number>();

    try {
        const saved: unknown = JSON.parse(await readFile(file, 'utf8'));
        if (Array.isArray(saved)) saved.forEach(id => ids.add(Number(id)));
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    }

    async function save(): Promise<void> {
        await mkdir(dirname(file), { recursive: true });
        await writeFile(file, JSON.stringify([...ids], null, 2));
    }

    return {
        list: () => [...ids],
        has: chatId => ids.has(chatId),
        add: async chatId => {
            ids.add(chatId);
            await save();
        },
        remove: async chatId => {
            ids.delete(chatId);
            await save();
        }
    };
}
