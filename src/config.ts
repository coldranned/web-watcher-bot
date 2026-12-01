import dotenv from 'dotenv';

dotenv.config({ quiet: true });

const modes = ['chat_ids', 'password'] as const;

export type Mode = typeof modes[number];

export interface Config {
    botToken: string;
    mode: Mode;
    chatIds: number[];
    password: string;
    subscribersFile: string;
    sourceUrl: string;
    jsonPath: string;
    mustContain: string[];
    anyOf: string[];
    intervalMinutes: number;
    dryRun: boolean;
}

function list(value: string | undefined): string[] {
    return (value ?? '').split(',').map(item => item.trim()).filter(Boolean);
}

function isMode(value: string): value is Mode {
    return (modes as readonly string[]).includes(value);
}

const mode = process.env.MODE || 'chat_ids';
if (!isMode(mode)) throw new Error(`MODE must be one of: ${modes.join(', ')}`);

const chatIds = list(process.env.CHAT_IDS).map(Number);
if (chatIds.some(id => !Number.isInteger(id))) throw new Error('CHAT_IDS must be comma-separated numbers');

const sourceUrl = process.env.SOURCE_URL ?? '';
if (!URL.canParse(sourceUrl)) throw new Error('Fill SOURCE_URL in .env with a full URL');

const intervalMinutes = Number(process.env.INTERVAL_MINUTES || 5);
if (!(intervalMinutes > 0)) throw new Error('INTERVAL_MINUTES must be a positive number');

const config: Config = {
    botToken: process.env.BOT_TOKEN ?? '',
    mode,
    chatIds,
    password: process.env.PASSWORD ?? '',
    subscribersFile: process.env.SUBSCRIBERS_FILE || 'data/subscribers.json',
    sourceUrl,
    jsonPath: process.env.JSON_PATH ?? '',
    mustContain: list(process.env.MUST_CONTAIN),
    anyOf: list(process.env.ANY_OF),
    intervalMinutes,
    dryRun: process.env.DRY_RUN === '1'
};

if (!config.dryRun) {
    if (!config.botToken) throw new Error('Fill BOT_TOKEN in .env');
    if (config.mode === 'chat_ids' && config.chatIds.length === 0) throw new Error('Fill CHAT_IDS in .env');
    if (config.mode === 'password' && !config.password) throw new Error('Fill PASSWORD in .env');
}

export default config;
