export interface MysteryCase {
	id: string;
	title: string;
	difficulty: 'easy' | 'medium' | 'hard';
	setting: string;
	victim: Victim;
	suspects: [Suspect, Suspect, Suspect, Suspect];
	evidence: Evidence[];
	timeline: TimelineEvent[];
	solution: Solution;
	briefing: string;
}

export interface Victim {
	name: string;
	age: number;
	occupation: string;
	description: string;
	causeOfDeath: string;
	timeOfDeath: string;
	foundBy: string;
	foundAt: string;
	background: string;
}

export interface Suspect {
	id: string;
	name: string;
	age: number;
	occupation: string;
	description: string;
	personality: {
		traits: string[];
		motivation: string;
		fearOf: string;
	};
	relationshipToVictim: string;
	alibi: {
		claimed: string;
		truth: string;
		witnesses: string[];
		holes: string[];
	};
	secrets: string[];
	knownFacts: string[];
	rumoursAboutOthers: string[];
	isGuilty: boolean;
	interrogationNotes: {
		demeanorWhenCalm: string;
		demeanorUnderPressure: string;
		contradictions: string[];
		crackingPoint: string;
		deflectionTactics: string[];
		emotionalTriggers: string[];
	};
	speechPattern: string;
	verbalTics: string[];
}

export interface Evidence {
	id: string;
	name: string;
	description: string;
	foundAt: string;
	relevance: string;
	suspectReactions: Record<string, string>;
	revealedDuringInterview: boolean;
	availableFromStart: boolean;
}

export interface TimelineEvent {
	time: string;
	event: string;
	knownBy: string[];
	isPublicKnowledge: boolean;
}

export interface Solution {
	guiltyId: string;
	method: string;
	motive: string;
	keyEvidence: string[];
	fullNarrative: string;
}

/** Redacted version sent to the client — no secrets */
export type RedactedCase = Omit<MysteryCase, 'solution' | 'timeline'> & {
	suspects: RedactedSuspect[];
	evidence: RedactedEvidence[];
	timeline: TimelineEvent[]; // only public events
};

export type RedactedSuspect = Omit<
	Suspect,
	'isGuilty' | 'interrogationNotes' | 'secrets' | 'alibi'
> & {
	alibi: { claimed: string; witnesses: string[] };
};

export type RedactedEvidence = Omit<Evidence, 'relevance' | 'suspectReactions'>;
