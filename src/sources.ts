import type { Config } from './config.ts';

function pick(json: unknown, path: string): string {
    const value = path.split('.').reduce<unknown>(
        (node, key) => (node as Record<string, unknown> | null | undefined)?.[key],
        json
    );
    if (value === undefined || value === null) throw new Error(`Nothing found at JSON_PATH ${path}`);
    return typeof value === 'string' ? value : JSON.stringify(value);
}

const entities: Record<string, string> = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

function decodeEntity(match: string, code: string): string {
    if (code.startsWith('#')) {
        const point = code[1]?.toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
        return Number.isNaN(point) ? match : String.fromCodePoint(point);
    }
    return entities[code.toLowerCase()] ?? match;
}

function toLines(text: string): string[] {
    return text
        .replace(/<(head|script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
        .replace(/<br\s*\/?>|<\/(p|div|li|tr|td|th|h\d|section|article|header|footer)>/gi, '\n')
        .replace(/<[^>]+>/g, '')
        .replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, decodeEntity)
        .split('\n')
        .map(line => line.trim())
        .filter(Boolean);
}

async function download(url: string, attempts = 3): Promise<string> {
    for (let attempt = 1; ; attempt++) {
        try {
            const response = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return await response.text();
        } catch (error) {
            if (attempt >= attempts) throw error;
            await new Promise(resolve => setTimeout(resolve, attempt * 1000));
        }
    }
}

export default async function fetchLines({ sourceUrl, jsonPath }: Pick<Config, 'sourceUrl' | 'jsonPath'>): Promise<string[]> {
    const body = await download(sourceUrl);
    return toLines(jsonPath ? pick(JSON.parse(body), jsonPath) : body);
}
