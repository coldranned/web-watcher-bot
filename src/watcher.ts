import type { Config } from './config.ts';

export type Watcher = (lines: string[]) => string[];

function wordPattern(word: string): RegExp {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, 'iu');
}

export default function createWatcher({ mustContain, anyOf }: Pick<Config, 'mustContain' | 'anyOf'>): Watcher {
    const seen = new Set<string>();
    const all = mustContain.map(wordPattern);
    const any = anyOf.map(wordPattern);

    function matches(line: string): boolean {
        const hasAll = all.every(pattern => pattern.test(line));
        const hasAny = any.length === 0 || any.some(pattern => pattern.test(line));
        return hasAll && hasAny;
    }

    return lines => {
        const fresh = lines.filter(line => matches(line) && !seen.has(line));
        fresh.forEach(line => seen.add(line));

        const current = new Set(lines);
        for (const line of seen) {
            if (!current.has(line)) seen.delete(line);
        }

        return fresh;
    };
}
