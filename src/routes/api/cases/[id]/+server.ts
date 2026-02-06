import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { loadCase, redactCase } from '$lib/server/case-loader';

export const GET: RequestHandler = async ({ params }) => {
	try {
		const fullCase = await loadCase(params.id);
		const redacted = redactCase(fullCase);
		return json(redacted);
	} catch {
		throw error(404, `Case not found: ${params.id}`);
	}
};
