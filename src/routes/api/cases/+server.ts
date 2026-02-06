import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { listCases } from '$lib/server/case-loader';

export const GET: RequestHandler = async () => {
	const cases = await listCases();
	return json(cases);
};
