export interface Update {
    message?: {
        chat: { id: number };
        text?: string;
    };
}

export async function sendMessage(token: string, chatId: number, text: string): Promise<void> {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text })
    });
    if (!response.ok) throw new Error(`Telegram ${response.status}: ${await response.text()}`);
}
