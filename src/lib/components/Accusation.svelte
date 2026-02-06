<script lang="ts">
	import { gameState } from '$lib/stores/game-state.svelte';
	import { calculateScore } from '$lib/utils/scoring';

	let selectedSuspectId = $state<string | null>(null);
	let confirming = $state(false);
	let submitting = $state(false);

	async function makeAccusation() {
		if (!selectedSuspectId || !gameState.currentCaseId) return;
		submitting = true;

		try {
			const res = await fetch('/api/accuse', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					caseId: gameState.currentCaseId,
					suspectId: selectedSuspectId
				})
			});

			if (!res.ok) return;

			const data = await res.json();
			const elapsed = Math.floor((Date.now() - gameState.startTime) / 60000);
			const score = calculateScore(
				data.isCorrect,
				gameState.totalQuestions,
				elapsed,
				gameState.allEvidence.length,
				gameState.allEvidence.length // total available from the redacted set
			);

			gameState.setResult(score, data.solution.fullNarrative, data.guiltyName ?? 'Unknown');
		} finally {
			submitting = false;
		}
	}

	function cancel() {
		confirming = false;
		selectedSuspectId = null;
		gameState.switchPanel('suspects');
	}
</script>

{#if gameState.caseData}
	<div class="accusation">
		<p class="label">Make Your Accusation</p>
		<p class="warning">Choose carefully. You can only accuse once.</p>

		{#if !confirming}
			<div class="suspect-list">
				{#each gameState.caseData.suspects as suspect}
					<button
						class="suspect-option"
						class:selected={selectedSuspectId === suspect.id}
						onclick={() => (selectedSuspectId = suspect.id)}
					>
						<span class="name">{suspect.name}</span>
						<span class="occ">{suspect.occupation}</span>
					</button>
				{/each}
			</div>

			<div class="actions">
				<button onclick={cancel}>Go Back</button>
				<button
					class="primary"
					disabled={!selectedSuspectId}
					onclick={() => (confirming = true)}
				>
					Accuse
				</button>
			</div>
		{:else}
			{@const accusedName =
				gameState.caseData.suspects.find((s) => s.id === selectedSuspectId)?.name}
			<div class="confirm-box">
				<p>
					You are about to accuse <strong>{accusedName}</strong> of the murder of
					<strong>{gameState.caseData.victim.name}</strong>.
				</p>
				<p>Are you certain?</p>
				<div class="actions">
					<button onclick={() => (confirming = false)}>Wait, let me reconsider</button>
					<button class="primary" onclick={makeAccusation} disabled={submitting}>
						{submitting ? 'Submitting...' : 'I am certain'}
					</button>
				</div>
			</div>
		{/if}
	</div>
{/if}

<style>
	.accusation {
		padding: 1.5rem;
		max-width: 500px;
		margin: 0 auto;
	}

	.warning {
		color: var(--accent-red);
		font-size: 13px;
		margin-top: 0.5rem;
		margin-bottom: 1.5rem;
	}

	.suspect-list {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		margin-bottom: 1.5rem;
	}

	.suspect-option {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 0.75rem 1rem;
		text-align: left;
		width: 100%;
	}

	.suspect-option.selected {
		border-color: var(--accent-red);
		background: var(--accent-red-dim);
	}

	.name {
		font-weight: 500;
	}

	.occ {
		font-size: 12px;
		color: var(--text-secondary);
	}

	.actions {
		display: flex;
		gap: 0.75rem;
		justify-content: flex-end;
	}

	.confirm-box {
		background: var(--bg-secondary);
		border: 1px solid var(--accent-red);
		padding: 1.5rem;
	}

	.confirm-box p {
		margin-bottom: 0.75rem;
		line-height: 1.7;
	}

	.confirm-box strong {
		color: var(--accent-gold);
	}

	.confirm-box .actions {
		margin-top: 1rem;
	}
</style>
