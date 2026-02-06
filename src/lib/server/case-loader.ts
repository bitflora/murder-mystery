import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { MysteryCase, RedactedCase, RedactedSuspect, RedactedEvidence } from '$lib/types/case';

const CASES_DIR = join(process.cwd(), 'static', 'cases');

export async function listCases(): Promise<{ id: string; title: string; difficulty: string }[]> {
	const files = await readdir(CASES_DIR);
	const cases = [];

	for (const file of files) {
		if (!file.endsWith('.json')) continue;
		const raw = await readFile(join(CASES_DIR, file), 'utf-8');
		const data: MysteryCase = JSON.parse(raw);
		cases.push({ id: data.id, title: data.title, difficulty: data.difficulty });
	}

	return cases;
}

export async function loadCase(caseId: string): Promise<MysteryCase> {
	const files = await readdir(CASES_DIR);

	for (const file of files) {
		if (!file.endsWith('.json')) continue;
		const raw = await readFile(join(CASES_DIR, file), 'utf-8');
		const data: MysteryCase = JSON.parse(raw);
		if (data.id === caseId) return data;
	}

	throw new Error(`Case not found: ${caseId}`);
}

export function redactCase(fullCase: MysteryCase): RedactedCase {
	const redactedSuspects: RedactedSuspect[] = fullCase.suspects.map((s) => ({
		id: s.id,
		name: s.name,
		age: s.age,
		occupation: s.occupation,
		description: s.description,
		personality: s.personality,
		relationshipToVictim: s.relationshipToVictim,
		alibi: {
			claimed: s.alibi.claimed,
			witnesses: s.alibi.witnesses
		},
		knownFacts: s.knownFacts,
		rumoursAboutOthers: s.rumoursAboutOthers,
		speechPattern: s.speechPattern,
		verbalTics: s.verbalTics
	}));

	const redactedEvidence: RedactedEvidence[] = fullCase.evidence
		.filter((e) => e.availableFromStart)
		.map((e) => ({
			id: e.id,
			name: e.name,
			description: e.description,
			foundAt: e.foundAt,
			revealedDuringInterview: e.revealedDuringInterview,
			availableFromStart: e.availableFromStart
		}));

	const publicTimeline = fullCase.timeline.filter((t) => t.isPublicKnowledge);

	return {
		id: fullCase.id,
		title: fullCase.title,
		difficulty: fullCase.difficulty,
		setting: fullCase.setting,
		victim: fullCase.victim,
		suspects: redactedSuspects,
		evidence: redactedEvidence,
		timeline: publicTimeline,
		briefing: fullCase.briefing
	};
}
