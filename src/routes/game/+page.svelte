<script lang="ts">
	import { goto } from '$app/navigation';
	import { gameState } from '$lib/stores/game-state.svelte';
	import CaseBriefing from '$lib/components/CaseBriefing.svelte';
	import SuspectSelect from '$lib/components/SuspectSelect.svelte';
	import InterviewChat from '$lib/components/InterviewChat.svelte';
	import EvidenceBoard from '$lib/components/EvidenceBoard.svelte';
	import Notepad from '$lib/components/Notepad.svelte';
	import Accusation from '$lib/components/Accusation.svelte';
	import GameResult from '$lib/components/GameResult.svelte';

	$effect(() => {
		if (gameState.phase === 'menu') {
			goto('/');
		}
	});

	const tabs = [
		{ id: 'suspects' as const, label: 'Suspects' },
		{ id: 'interview' as const, label: 'Interview' },
		{ id: 'evidence' as const, label: 'Evidence' },
		{ id: 'notepad' as const, label: 'Notes' }
	];
</script>

{#if gameState.phase === 'briefing'}
	<CaseBriefing />
{:else if gameState.phase === 'result'}
	<GameResult />
{:else if gameState.phase === 'investigation' || gameState.phase === 'accusation'}
	<div class="game-layout">
		<header class="game-header">
			<div class="header-left">
				<span class="case-title">{gameState.caseData?.title ?? ''}</span>
				<span class="stat">Q: {gameState.totalQuestions}</span>
			</div>
			<nav class="tabs">
				{#each tabs as tab}
					<button
						class="tab"
						class:active={gameState.activePanel === tab.id}
						onclick={() => gameState.switchPanel(tab.id)}
						disabled={tab.id === 'interview' && !gameState.activeSuspectId}
					>
						{tab.label}
					</button>
				{/each}
				<button
					class="tab accuse-tab"
					class:active={gameState.phase === 'accusation'}
					onclick={() => gameState.startAccusation()}
				>
					Accuse
				</button>
			</nav>
		</header>

		<main class="game-main">
			{#if gameState.phase === 'accusation'}
				<Accusation />
			{:else if gameState.activePanel === 'suspects'}
				<SuspectSelect />
			{:else if gameState.activePanel === 'interview'}
				<InterviewChat />
			{:else if gameState.activePanel === 'evidence'}
				<EvidenceBoard />
			{:else if gameState.activePanel === 'notepad'}
				<Notepad />
			{/if}
		</main>
	</div>
{/if}

<style>
	.game-layout {
		display: flex;
		flex-direction: column;
		height: 100vh;
	}

	.game-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 0.5rem 1rem;
		border-bottom: 1px solid var(--border);
		background: var(--bg-secondary);
		flex-shrink: 0;
	}

	.header-left {
		display: flex;
		align-items: center;
		gap: 1.5rem;
	}

	.case-title {
		font-weight: 600;
		font-size: 13px;
	}

	.stat {
		font-size: 12px;
		color: var(--text-muted);
	}

	.tabs {
		display: flex;
		gap: 2px;
	}

	.tab {
		background: transparent;
		border: none;
		border-bottom: 2px solid transparent;
		padding: 0.5rem 0.75rem;
		font-size: 12px;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--text-muted);
		transition: all 0.15s ease;
	}

	.tab:hover:not(:disabled) {
		color: var(--text-primary);
		background: transparent;
	}

	.tab.active {
		color: var(--text-primary);
		border-bottom-color: var(--accent-gold);
		background: transparent;
	}

	.tab:disabled {
		opacity: 0.3;
		cursor: not-allowed;
	}

	.tab.accuse-tab {
		color: var(--accent-red);
		margin-left: 0.5rem;
	}

	.tab.accuse-tab.active {
		border-bottom-color: var(--accent-red);
	}

	.game-main {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
	}
</style>
