export type GamePhase = 'menu' | 'briefing' | 'investigation' | 'accusation' | 'result';
export type Panel = 'suspects' | 'interview' | 'evidence' | 'notepad';

export interface ChatMessage {
	role: 'user' | 'assistant';
	content: string;
	timestamp: number;
}

export interface SuspectConversation {
	suspectId: string;
	messages: ChatMessage[];
	timesVisited: number;
}

export interface GameScore {
	correct: boolean;
	rating: 'S' | 'A' | 'B' | 'C' | 'D' | 'F';
	totalQuestions: number;
	timeMinutes: number;
	evidenceFound: number;
	evidenceTotal: number;
}
