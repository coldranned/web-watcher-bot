import type { Config } from './config.ts';

function wordPattern(word: string): RegExp {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, 'iu');
}

export default function matchLines(lines: string[], { mustContain, anyOf }: Pick<Config, 'mustContain' | 'anyOf'>): string[] {
    const all = mustContain.map(wordPattern);
    const any = anyOf.map(wordPattern);

    const matched = lines.filter(line =>
        all.every(pattern => pattern.test(line)) &&
        (any.length === 0 || any.some(pattern => pattern.test(line)))
    );

    return [...new Set(matched)];
}
