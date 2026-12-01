const modes = ['chat_ids', 'password'] as const;

export type Mode = typeof modes[number];

export interface Config {
    botToken: string;
    webhookSecret: string;
    mode: Mode;
    chatIds: number[];
    password: string;
    sourceUrl: string;
    jsonPath: string;
    mustContain: string[];
    anyOf: string[];
    dryRun: boolean;
}

function list(value: string | undefined): string[] {
    return (value ?? '').split(',').map(item => item.trim()).filter(Boolean);
}

function isMode(value: string): value is Mode {
    return (modes as readonly string[]).includes(value);
}

export default function readConfig(bindings: object): Config {
    const env = bindings as Record<string, unknown>;
    const text = (key: string): string => typeof env[key] === 'string' ? env[key].trim() : '';

    const mode = text('MODE') || 'chat_ids';
    if (!isMode(mode)) throw new Error(`MODE must be one of: ${modes.join(', ')}`);

    const chatIds = list(text('CHAT_IDS')).map(Number);
    if (chatIds.some(id => !Number.isInteger(id))) throw new Error('CHAT_IDS must be comma-separated numbers');

    const sourceUrl = text('SOURCE_URL');
    if (!URL.canParse(sourceUrl)) throw new Error('SOURCE_URL must be a full URL');

    const config: Config = {
        botToken: text('BOT_TOKEN'),
        webhookSecret: text('WEBHOOK_SECRET'),
        mode,
        chatIds,
        password: text('PASSWORD'),
        sourceUrl,
        jsonPath: text('JSON_PATH'),
        mustContain: list(text('MUST_CONTAIN')),
        anyOf: list(text('ANY_OF')),
        dryRun: text('DRY_RUN') === '1'
    };

    if (!config.botToken) throw new Error('Set the BOT_TOKEN secret');
    if (!config.webhookSecret) throw new Error('Set the WEBHOOK_SECRET secret');
    if (config.mode === 'chat_ids' && config.chatIds.length === 0) throw new Error('Set the CHAT_IDS secret');
    if (config.mode === 'password' && !config.password) throw new Error('Set the PASSWORD secret');

    return config;
}
