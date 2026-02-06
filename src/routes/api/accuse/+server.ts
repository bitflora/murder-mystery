import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { loadCase } from '$lib/server/case-loader';

export const POST: RequestHandler = async ({ request }) => {
	const body = await request.json();
	const { caseId, suspectId } = body;

	if (!caseId || !suspectId) {
		throw error(400, 'Missing required fields: caseId, suspectId');
	}

	const fullCase = await loadCase(caseId);
	const isCorrect = fullCase.solution.guiltyId === suspectId;
	const guiltyName = fullCase.suspects.find((s) => s.id === fullCase.solution.guiltyId)?.name;

	return json({
		isCorrect,
		guiltyName,
		solution: fullCase.solution
	});
};
