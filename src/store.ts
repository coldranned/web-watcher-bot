export interface Store {
    subscribers: () => Promise<number[]>;
    saveSubscribers: (ids: number[]) => Promise<void>;
    seen: () => Promise<string[] | null>;
    saveSeen: (lines: string[]) => Promise<void>;
}

export default function createStore(kv: KVNamespace): Store {
    return {
        subscribers: async () => await kv.get<number[]>('subscribers', 'json') ?? [],
        saveSubscribers: ids => kv.put('subscribers', JSON.stringify(ids)),
        seen: () => kv.get<string[]>('seen', 'json'),
        saveSeen: lines => kv.put('seen', JSON.stringify(lines))
    };
}
