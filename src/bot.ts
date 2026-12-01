import type { Config } from './config.ts';
import type { Store } from './store.ts';
import { sendMessage, type Update } from './telegram.ts';

async function answer(config: Config, store: Store, chatId: number, text: string): Promise<string | undefined> {
    const command = text.startsWith('/') ? text.split(/[\s@]/)[0] : undefined;

    if (config.mode === 'chat_ids') {
        return command === '/start' ? 'Watching. I will write when something new appears.' : undefined;
    }

    const subscribers = await store.subscribers();
    const subscribed = subscribers.includes(chatId);

    if (command === '/start') {
        return subscribed ? 'You are subscribed. /stop to unsubscribe.' : 'Send the password to subscribe.';
    }
    if (command === '/stop') {
        if (subscribed) await store.saveSubscribers(subscribers.filter(id => id !== chatId));
        return 'Unsubscribed. Send the password to subscribe again.';
    }
    if (command || subscribed) return undefined;
    if (text !== config.password) return 'Wrong password.';

    await store.saveSubscribers([...subscribers, chatId]);
    return 'Subscribed. /stop to unsubscribe.';
}

export default async function handleUpdate(update: Update, config: Config, store: Store): Promise<void> {
    const chatId = update.message?.chat.id;
    const text = update.message?.text?.trim();
    if (chatId === undefined || !text) return;

    const reply = await answer(config, store, chatId, text);
    if (reply) await sendMessage(config.botToken, chatId, reply);
}
