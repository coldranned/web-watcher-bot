interface Preset {
    url: string;
    extract: (body: string) => string;
}

const presets: Record<string, Preset> = {
    zakarpattia: {
        url: 'https://api-outage-zakarpat-energy.inneti.net/api/options?option_key=pw_gpv_nek_comand',
        extract: body => {
            const json = JSON.parse(body);
            return (json['hydra:member'] ?? json)[0]?.data ?? '';
        }
    }
};

function toLines(text: string): string[] {
    return text
        .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, '')
        .replace(/<br\s*\/?>|<\/(p|div|li|tr|h\d)>/gi, '\n')
        .replace(/<[^>]+>/g, '')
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

export default async function fetchLines(source: string): Promise<string[]> {
    const preset = presets[source];
    const body = await download(preset ? preset.url : source);
    return toLines(preset ? preset.extract(body) : body);
}
