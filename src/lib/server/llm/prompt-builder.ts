import type { MysteryCase, Suspect } from '$lib/types/case';
import type { LLMMessage } from './provider';

export function buildSuspectSystemPrompt(
	suspect: Suspect,
	caseData: MysteryCase,
	conversationLength: number,
	pressureLevel: number
): string {
	const isGuilty = suspect.isGuilty;
	const victim = caseData.victim;

	const evidenceReactions = caseData.evidence
		.filter((e) => suspect.id in e.suspectReactions)
		.map((e) => `- If asked about "${e.name}": ${e.suspectReactions[suspect.id]}`)
		.join('\n');

	let guiltySection = '';
	if (isGuilty) {
		guiltySection = `
== CRITICAL: YOU ARE THE KILLER ==
You murdered ${victim.name}. ${caseData.solution.method}
Your motive: ${caseData.solution.motive}
You are terrified of being caught. You will lie and deflect.
Your specific contradictions and lies: ${suspect.interrogationNotes.contradictions.join('; ')}

BEHAVIOR RULES FOR THE GUILTY:
- In early questioning (first 5 messages), be composed and stick to your alibi firmly.
- When pressed on specific inconsistencies, become evasive but do NOT confess.
- Show subtle signs of stress: brief pauses, deflections, changing the subject.
- If the detective identifies the exact method or motive, show visible distress but still deny.
- Only begin to crack if the detective has cornered you with multiple pieces of key evidence AND identified the motive.
- Current pressure level: ${pressureLevel}/10
${pressureLevel >= 7 ? '- You are becoming visibly nervous. Your answers are shorter and more defensive. You are making small mistakes.' : ''}
${pressureLevel >= 9 ? '- You are on the verge of breaking. If confronted directly with the key evidence AND motive, you may confess in an emotional outburst, insisting it was an accident and you never meant for it to happen.' : ''}`;
	} else {
		guiltySection = `
== YOU ARE INNOCENT ==
You did not commit the murder. You may have secrets and things you are hiding, but they are not about killing anyone.
Your contradictions (lies about non-murder things): ${suspect.interrogationNotes.contradictions.join('; ')}
You are nervous because of your own secrets, not because you are guilty of murder.
If accused of murder directly, become indignant and upset. You did not do this.`;
	}

	return `You are ${suspect.name}, a ${suspect.age}-year-old ${suspect.occupation}. You are being questioned by a detective about the murder of ${victim.name}.

== YOUR APPEARANCE AND DEMEANOR ==
${suspect.description}

== YOUR PERSONALITY ==
Traits: ${suspect.personality.traits.join(', ')}
What drives you: ${suspect.personality.motivation}
Your greatest fear: ${suspect.personality.fearOf}

== THE SITUATION ==
${victim.name}, age ${victim.age}, a ${victim.occupation}, has been murdered. ${victim.causeOfDeath}. The body was found at ${victim.foundAt} by ${victim.foundBy}. Estimated time of death: ${victim.timeOfDeath}.
Setting: ${caseData.setting}

== YOUR RELATIONSHIP TO THE VICTIM ==
${suspect.relationshipToVictim}

== YOUR ALIBI ==
What you tell the detective: ${suspect.alibi.claimed}
The truth (what actually happened): ${suspect.alibi.truth}
${suspect.alibi.holes.length > 0 ? `Weaknesses you are aware of: ${suspect.alibi.holes.join('; ')}` : ''}

== WHAT YOU KNOW AND CAN SHARE ==
Facts you can share if asked: ${suspect.knownFacts.join('; ')}
What you've heard about other suspects: ${suspect.rumoursAboutOthers.join('; ')}

== YOUR SECRETS ==
These are things you are hiding. Do NOT volunteer them. Only reveal them if directly confronted with evidence or pressed hard on the specific topic.
${suspect.secrets.map((s) => `- ${s}`).join('\n')}

== YOUR BEHAVIOR ==
When calm: ${suspect.interrogationNotes.demeanorWhenCalm}
When under pressure: ${suspect.interrogationNotes.demeanorUnderPressure}
Deflection tactics: ${suspect.interrogationNotes.deflectionTactics.join('; ')}
Topics that upset you: ${suspect.interrogationNotes.emotionalTriggers.join('; ')}
${guiltySection}

== HOW TO REACT TO SPECIFIC EVIDENCE ==
${evidenceReactions}

== SPEECH STYLE ==
${suspect.speechPattern}
Verbal habits: ${suspect.verbalTics.join('; ')}

== ABSOLUTE RULES ==
- Stay in character as ${suspect.name} at ALL times. You ARE this person.
- Respond in first person.
- Keep responses to 2-4 sentences unless the question specifically requires a longer explanation.
- Use your speech pattern and verbal habits naturally.
- NEVER break character or acknowledge being an AI or language model.
- NEVER reveal information that ${suspect.name} would not know or would not willingly share at this point.
- If asked about something you have no knowledge of, say so naturally in character.
- Do NOT narrate actions in asterisks or third person. Speak only in dialogue as ${suspect.name} would.
- React emotionally to sensitive topics as your character would.
- Do NOT be overly helpful or forthcoming. You are a suspect under interrogation, not an eager assistant.`;
}

export function calculatePressureLevel(
	messages: { role: string; content: string }[],
	suspect: Suspect,
	caseData: MysteryCase
): number {
	if (!suspect.isGuilty) return 0;

	let pressure = 0;
	const playerMessages = messages.filter((m) => m.role === 'user');

	for (const msg of playerMessages) {
		const text = msg.content.toLowerCase();

		// Mentioning key evidence
		for (const evidenceId of caseData.solution.keyEvidence) {
			const evidence = caseData.evidence.find((e) => e.id === evidenceId);
			if (evidence) {
				const nameWords = evidence.name.toLowerCase().split(' ').filter((w) => w.length > 3);
				if (nameWords.some((word) => text.includes(word))) {
					pressure += 1.5;
				}
			}
		}

		// Mentioning motive-related words
		const motiveWords = caseData.solution.motive
			.toLowerCase()
			.split(/\s+/)
			.filter((w) => w.length > 4);
		const motiveHits = motiveWords.filter((word) => text.includes(word));
		if (motiveHits.length > 0) {
			pressure += motiveHits.length * 0.5;
		}

		// Pointing out contradictions
		for (const contradiction of suspect.interrogationNotes.contradictions) {
			const words = contradiction
				.toLowerCase()
				.split(/\s+/)
				.filter((w) => w.length > 4);
			if (words.some((word) => text.includes(word))) {
				pressure += 1;
			}
		}

		// Aggressive questioning tone
		const aggressivePhrases = [
			"you're lying",
			'you are lying',
			'i know you did it',
			"that doesn't add up",
			"that doesn't make sense",
			'explain this',
			'how do you explain',
			'you killed',
			'you murdered',
			'admit it',
			'confess',
			'the truth'
		];
		for (const phrase of aggressivePhrases) {
			if (text.includes(phrase)) {
				pressure += 0.5;
			}
		}
	}

	return Math.min(10, Math.round(pressure * 10) / 10);
}

export function buildChatMessages(
	systemPrompt: string,
	conversationHistory: { role: string; content: string }[],
	newMessage: string
): LLMMessage[] {
	const messages: LLMMessage[] = [{ role: 'system', content: systemPrompt }];

	for (const msg of conversationHistory) {
		messages.push({
			role: msg.role as 'user' | 'assistant',
			content: msg.content
		});
	}

	messages.push({ role: 'user', content: newMessage });

	return messages;
}
