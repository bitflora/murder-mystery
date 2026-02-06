<script lang="ts">
	import { goto } from '$app/navigation';
	import { gameState } from '$lib/stores/game-state.svelte';
	import type { RedactedCase } from '$lib/types/case';

	let cases = $state<{ id: string; title: string; difficulty: string }[]>([]);
	let loading = $state(true);
	let error = $state('');

	$effect(() => {
		if (gameState.phase !== 'menu') {
			goto('/game');
		}
	});

	$effect(() => {
		loadCases();
	});

	async function loadCases() {
		try {
			const res = await fetch('/api/cases');
			if (!res.ok) throw new Error('Failed to load cases');
			cases = await res.json();
		} catch (e) {
			error = e instanceof Error ? e.message : 'Unknown error';
		} finally {
			loading = false;
		}
	}

	async function selectCase(caseId: string) {
		loading = true;
		try {
			const res = await fetch(`/api/cases/${caseId}`);
			if (!res.ok) throw new Error('Failed to load case');
			const data: RedactedCase = await res.json();
			gameState.startCase(caseId, data);
		} catch (e) {
			error = e instanceof Error ? e.message : 'Unknown error';
			loading = false;
		}
	}
</script>

<div class="menu">
	<header class="menu-header">
		<h1>Murder Mystery</h1>
		<p class="subtitle">Interview suspects. Find the killer.</p>
	</header>

	{#if loading}
		<p class="status">Loading cases...</p>
	{:else if error}
		<p class="status error">{error}</p>
	{:else}
		<div class="case-list">
			<p class="label">Select a case</p>
			{#each cases as c}
				<button class="case-card" onclick={() => selectCase(c.id)}>
					<span class="case-title">{c.title}</span>
					<span class="case-difficulty {c.difficulty}">{c.difficulty}</span>
				</button>
			{/each}
		</div>
	{/if}
</div>

<style>
	.menu {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		min-height: 100vh;
		padding: 2rem;
	}

	.menu-header {
		text-align: center;
		margin-bottom: 3rem;
	}

	.menu-header h1 {
		font-size: 3rem;
		color: var(--accent-gold);
		margin-bottom: 0.5rem;
	}

	.subtitle {
		color: var(--text-secondary);
		font-size: 1rem;
	}

	.status {
		color: var(--text-secondary);
	}

	.error {
		color: var(--accent-red);
	}

	.case-list {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		width: 100%;
		max-width: 400px;
	}

	.case-card {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 1rem 1.25rem;
		text-align: left;
		width: 100%;
	}

	.case-title {
		font-weight: 500;
	}

	.case-difficulty {
		font-size: 11px;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		padding: 2px 8px;
		border: 1px solid var(--border);
	}

	.case-difficulty.easy {
		color: #6a9a5b;
		border-color: #6a9a5b;
	}

	.case-difficulty.medium {
		color: var(--accent-gold);
		border-color: var(--accent-gold);
	}

	.case-difficulty.hard {
		color: var(--accent-red);
		border-color: var(--accent-red);
	}
</style>
