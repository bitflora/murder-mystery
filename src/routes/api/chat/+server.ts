import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { loadCase } from '$lib/server/case-loader';
import {
	buildSuspectSystemPrompt,
	calculatePressureLevel,
	buildChatMessages
} from '$lib/server/llm/prompt-builder';
import { OllamaProvider } from '$lib/server/llm/ollama';

const provider = new OllamaProvider();

export const POST: RequestHandler = async ({ request }) => {
	const body = await request.json();
	const { caseId, suspectId, conversationHistory, newMessage } = body;

	if (!caseId || !suspectId || !newMessage) {
		throw error(400, 'Missing required fields: caseId, suspectId, newMessage');
	}

	const fullCase = await loadCase(caseId);
	const suspect = fullCase.suspects.find((s) => s.id === suspectId);

	if (!suspect) {
		throw error(404, `Suspect not found: ${suspectId}`);
	}

	const history = conversationHistory ?? [];
	const allMessages = [...history, { role: 'user', content: newMessage }];
	const pressure = calculatePressureLevel(allMessages, suspect, fullCase);
	const systemPrompt = buildSuspectSystemPrompt(suspect, fullCase, allMessages.length, pressure);
	const messages = buildChatMessages(systemPrompt, history, newMessage);

	try {
		const response = await provider.chat(messages, { temperature: 0.8, maxTokens: 300 });

		// Check if suspect mentions any hidden evidence during the conversation
		const discoveredEvidence: string[] = [];
		for (const evidence of fullCase.evidence) {
			if (!evidence.availableFromStart && evidence.revealedDuringInterview) {
				const nameWords = evidence.name.toLowerCase().split(' ').filter((w) => w.length > 3);
				if (nameWords.some((word) => response.toLowerCase().includes(word))) {
					discoveredEvidence.push(evidence.id);
				}
			}
		}

		return json({ message: response, discoveredEvidence });
	} catch (e) {
		const message = e instanceof Error ? e.message : 'LLM request failed';
		throw error(502, message);
	}
};
