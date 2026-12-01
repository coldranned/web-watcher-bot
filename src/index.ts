import { Telegraf } from 'telegraf';
import { message } from 'telegraf/filters';
import config from './config.ts';
import fetchLines from './sources.ts';
import createWatcher from './watcher.ts';
import loadSubscribers from './subscribers.ts';

const findNew = createWatcher(config);

if (config.dryRun) {
    const lines = await fetchLines(config.source);
    const matched = findNew(lines);
    console.log(`Downloaded ${lines.length} lines, matched ${matched.length}:`);
    console.log(matched.join('\n'));
    process.exit(0);
}

const subscribers = await loadSubscribers(config.subscribersFile);
const bot = new Telegraf(config.botToken);

function recipients(): number[] {
    return config.mode === 'password' ? subscribers.list() : config.chatIds;
}

if (config.mode === 'password') {
    bot.start(ctx => ctx.reply(subscribers.has(ctx.chat.id)
        ? 'You are subscribed. /stop to unsubscribe.'
        : 'Send the password to subscribe.'));

    bot.command('stop', async ctx => {
        await subscribers.remove(ctx.chat.id);
        await ctx.reply('Unsubscribed. Send the password to subscribe again.');
    });

    bot.on(message('text'), async ctx => {
        const text = ctx.message.text.trim();
        if (text.startsWith('/') || subscribers.has(ctx.chat.id)) return;
        if (text !== config.password) {
            await ctx.reply('Wrong password.');
            return;
        }
        await subscribers.add(ctx.chat.id);
        await ctx.reply('Subscribed. /stop to unsubscribe.');
    });
} else {
    bot.start(ctx => ctx.reply('Watching. I will write when something new appears.'));
}

bot.catch(error => console.error('Bot error:', error));

bot.launch().catch(error => {
    console.error('Failed to start the bot:', error);
    process.exit(1);
});

let ready = false;

async function check(): Promise<void> {
    try {
        const fresh = findNew(await fetchLines(config.source));
        if (!ready) {
            ready = true;
            return;
        }
        if (fresh.length === 0) return;
        for (const chatId of recipients()) {
            try {
                await bot.telegram.sendMessage(chatId, fresh.join('\n'));
            } catch (error) {
                console.error(`Failed to send to ${chatId}:`, error);
            }
        }
    } catch (error) {
        console.error(error);
    }
}

await check();
const timer = setInterval(check, config.intervalMinutes * 60 * 1000);
console.log(`Watching ${config.source} every ${config.intervalMinutes} min, mode: ${config.mode}`);

function shutdown(signal: string): void {
    clearInterval(timer);
    bot.stop(signal);
}

process.once('SIGINT', () => shutdown('SIGINT'));
process.once('SIGTERM', () => shutdown('SIGTERM'));
