import type { GameScore } from '$lib/types/game';

export function calculateScore(
	correct: boolean,
	totalQuestions: number,
	timeMinutes: number,
	evidenceFound: number,
	evidenceTotal: number
): GameScore {
	if (!correct) {
		return {
			correct: false,
			rating: 'F',
			totalQuestions,
			timeMinutes,
			evidenceFound,
			evidenceTotal
		};
	}

	// Fewer questions = better (ideal ~10)
	const questionScore = Math.max(0, 100 - Math.max(0, totalQuestions - 8) * 4);

	// More evidence = more thorough
	const evidenceScore = evidenceTotal > 0 ? (evidenceFound / evidenceTotal) * 100 : 50;

	// Less time = more efficient (ideal ~10 min)
	const timeScore = Math.max(0, 100 - Math.max(0, timeMinutes - 8) * 3);

	const composite = questionScore * 0.4 + evidenceScore * 0.3 + timeScore * 0.3;

	let rating: GameScore['rating'];
	if (composite >= 90) rating = 'S';
	else if (composite >= 75) rating = 'A';
	else if (composite >= 60) rating = 'B';
	else if (composite >= 40) rating = 'C';
	else rating = 'D';

	return {
		correct: true,
		rating,
		totalQuestions,
		timeMinutes,
		evidenceFound,
		evidenceTotal
	};
}
