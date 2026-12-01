import type { Config } from './config.ts';
import type { Store } from './store.ts';
import fetchLines from './sources.ts';
import matchLines from './watcher.ts';
import { sendMessage } from './telegram.ts';

export default async function check(config: Config, store: Store): Promise<void> {
    const matched = matchLines(await fetchLines(config), config);
    const seen = await store.seen();

    if (config.dryRun) {
        console.log(`Matched ${matched.length} lines:\n${matched.join('\n')}`);
        return;
    }

    if (seen === null) {
        await store.saveSeen(matched);
        console.log(`First run, remembered ${matched.length} lines`);
        return;
    }

    const fresh = matched.filter(line => !seen.includes(line));
    const changed = fresh.length > 0 || matched.length !== seen.length;
    if (changed) await store.saveSeen(matched);
    if (fresh.length === 0) return;

    const recipients = config.mode === 'password' ? await store.subscribers() : config.chatIds;
    for (const chatId of recipients) {
        try {
            await sendMessage(config.botToken, chatId, fresh.join('\n'));
            console.log(`Sent ${fresh.length} new lines to ${chatId}`);
        } catch (error) {
            console.error(`Failed to send to ${chatId}:`, error);
        }
    }
}
