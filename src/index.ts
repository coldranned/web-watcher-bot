import readConfig from './config.ts';
import createStore from './store.ts';
import check from './check.ts';
import handleUpdate from './bot.ts';
import type { Update } from './telegram.ts';

export default {
    async fetch(request, env) {
        const config = readConfig(env);

        if (request.method !== 'POST' || request.headers.get('X-Telegram-Bot-Api-Secret-Token') !== config.webhookSecret) {
            return new Response('Not found', { status: 404 });
        }

        try {
            await handleUpdate(await request.json<Update>(), config, createStore(env.STORE));
        } catch (error) {
            console.error('Bot error:', error);
        }
        return new Response('OK');
    },

    async scheduled(_controller, env) {
        await check(readConfig(env), createStore(env.STORE));
    }
} satisfies ExportedHandler<Env>;
