import type { LLMProvider, LLMMessage, LLMOptions } from './provider';

const DEFAULT_BASE_URL = 'http://localhost:11434';
const DEFAULT_MODEL = 'glm4:9b';

export class OllamaProvider implements LLMProvider {
	private baseUrl: string;
	private model: string;

	constructor(baseUrl?: string, model?: string) {
		this.baseUrl = baseUrl ?? process.env.OLLAMA_BASE_URL ?? DEFAULT_BASE_URL;
		this.model = model ?? process.env.OLLAMA_MODEL ?? DEFAULT_MODEL;
	}

	async isAvailable(): Promise<boolean> {
		try {
			const res = await fetch(`${this.baseUrl}/api/tags`, { signal: AbortSignal.timeout(3000) });
			return res.ok;
		} catch {
			return false;
		}
	}

	async chat(messages: LLMMessage[], options?: LLMOptions): Promise<string> {
		// For thinking models like qwen3, prepend /no_think to the system prompt
		// to disable the thinking/reasoning mode and get direct responses
		const processedMessages = messages.map((msg, i) => {
			if (i === 0 && msg.role === 'system') {
				return { ...msg, content: '/no_think\n\n' + msg.content };
			}
			return msg;
		});

		const response = await fetch(`${this.baseUrl}/api/chat`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				model: this.model,
				messages: processedMessages,
				stream: false,
				options: {
					temperature: options?.temperature ?? 0.8,
					num_predict: options?.maxTokens ?? 300
				}
			})
		});

		if (!response.ok) {
			const text = await response.text();
			throw new Error(`Ollama error (${response.status}): ${text}`);
		}

		const data = await response.json();
		let content = data.message?.content || '';
		// Strip <think>...</think> blocks that some models include in content
		content = content.replace(/<think>[\s\S]*?<\/think>/g, '').trim();
		return content;
	}
}
