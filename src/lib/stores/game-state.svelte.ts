import type { RedactedCase, RedactedEvidence } from '$lib/types/case';
import type { GamePhase, Panel, ChatMessage, SuspectConversation, GameScore } from '$lib/types/game';

function createGameState() {
	let phase = $state<GamePhase>('menu');
	let currentCaseId = $state<string | null>(null);
	let caseData = $state<RedactedCase | null>(null);
	let activePanel = $state<Panel>('suspects');
	let activeSuspectId = $state<string | null>(null);
	let conversations = $state<Record<string, SuspectConversation>>({});
	let discoveredEvidence = $state<RedactedEvidence[]>([]);
	let playerNotes = $state<string>('');
	let totalQuestions = $state<number>(0);
	let startTime = $state<number>(0);
	let isLoading = $state<boolean>(false);
	let score = $state<GameScore | null>(null);
	let solutionNarrative = $state<string>('');
	let guiltyName = $state<string>('');

	const activeSuspect = $derived(
		caseData?.suspects.find((s) => s.id === activeSuspectId) ?? null
	);

	const activeConversation = $derived(
		activeSuspectId ? (conversations[activeSuspectId] ?? null) : null
	);

	const allEvidence = $derived([
		...(caseData?.evidence ?? []),
		...discoveredEvidence.filter(
			(de) => !caseData?.evidence.some((ce) => ce.id === de.id)
		)
	]);

	return {
		get phase() {
			return phase;
		},
		get currentCaseId() {
			return currentCaseId;
		},
		get caseData() {
			return caseData;
		},
		get activePanel() {
			return activePanel;
		},
		get activeSuspectId() {
			return activeSuspectId;
		},
		get activeSuspect() {
			return activeSuspect;
		},
		get activeConversation() {
			return activeConversation;
		},
		get conversations() {
			return conversations;
		},
		get allEvidence() {
			return allEvidence;
		},
		get playerNotes() {
			return playerNotes;
		},
		get totalQuestions() {
			return totalQuestions;
		},
		get startTime() {
			return startTime;
		},
		get isLoading() {
			return isLoading;
		},
		get score() {
			return score;
		},
		get solutionNarrative() {
			return solutionNarrative;
		},
		get guiltyName() {
			return guiltyName;
		},

		startCase(id: string, data: RedactedCase) {
			currentCaseId = id;
			caseData = data;
			phase = 'briefing';
			activePanel = 'suspects';
			activeSuspectId = null;
			conversations = {};
			discoveredEvidence = [];
			playerNotes = '';
			totalQuestions = 0;
			startTime = Date.now();
			score = null;
			solutionNarrative = '';
			guiltyName = '';

			for (const suspect of data.suspects) {
				conversations[suspect.id] = {
					suspectId: suspect.id,
					messages: [],
					timesVisited: 0
				};
			}
		},

		beginInvestigation() {
			phase = 'investigation';
		},

		selectSuspect(id: string) {
			activeSuspectId = id;
			activePanel = 'interview';
			if (conversations[id]) {
				conversations[id].timesVisited++;
			}
		},

		switchPanel(panel: Panel) {
			activePanel = panel;
		},

		setLoading(loading: boolean) {
			isLoading = loading;
		},

		addMessage(suspectId: string, role: 'user' | 'assistant', content: string) {
			if (!conversations[suspectId]) return;
			conversations[suspectId].messages.push({
				role,
				content,
				timestamp: Date.now()
			});
			if (role === 'user') {
				totalQuestions++;
			}
		},

		addDiscoveredEvidence(evidence: RedactedEvidence) {
			if (!discoveredEvidence.some((e) => e.id === evidence.id)) {
				discoveredEvidence.push(evidence);
			}
		},

		updateNotes(text: string) {
			playerNotes = text;
		},

		startAccusation() {
			phase = 'accusation';
		},

		setResult(
			gameScore: GameScore,
			narrative: string,
			killerName: string
		) {
			score = gameScore;
			solutionNarrative = narrative;
			guiltyName = killerName;
			phase = 'result';
		},

		reset() {
			phase = 'menu';
			currentCaseId = null;
			caseData = null;
			activePanel = 'suspects';
			activeSuspectId = null;
			conversations = {};
			discoveredEvidence = [];
			playerNotes = '';
			totalQuestions = 0;
			startTime = 0;
			isLoading = false;
			score = null;
			solutionNarrative = '';
			guiltyName = '';
		}
	};
}

export const gameState = createGameState();
