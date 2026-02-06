<script lang="ts">
	import { gameState } from '$lib/stores/game-state.svelte';
</script>

{#if gameState.caseData}
	<div class="suspect-grid">
		<p class="label">Suspects</p>
		<div class="grid">
			{#each gameState.caseData.suspects as suspect}
				{@const conv = gameState.conversations[suspect.id]}
				<button
					class="suspect-card"
					class:active={gameState.activeSuspectId === suspect.id}
					onclick={() => gameState.selectSuspect(suspect.id)}
				>
					<div class="suspect-name">{suspect.name}</div>
					<div class="suspect-occupation">{suspect.occupation}</div>
					<div class="suspect-desc">{suspect.description}</div>
					<div class="suspect-meta">
						{#if conv && conv.timesVisited > 0}
							<span class="badge interviewed">
								Interviewed {conv.timesVisited}x
							</span>
						{:else}
							<span class="badge not-interviewed">Not yet interviewed</span>
						{/if}
					</div>
				</button>
			{/each}
		</div>
	</div>
{/if}

<style>
	.suspect-grid {
		padding: 1rem;
	}

	.grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.75rem;
		margin-top: 0.75rem;
	}

	.suspect-card {
		text-align: left;
		padding: 1rem;
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
		min-height: 140px;
	}

	.suspect-card.active {
		border-color: var(--accent-gold);
	}

	.suspect-name {
		font-weight: 600;
		font-size: 15px;
		color: var(--text-primary);
	}

	.suspect-occupation {
		font-size: 12px;
		color: var(--accent-gold);
		text-transform: uppercase;
		letter-spacing: 0.05em;
	}

	.suspect-desc {
		font-size: 12px;
		color: var(--text-secondary);
		line-height: 1.5;
		flex: 1;
		overflow: hidden;
		display: -webkit-box;
		-webkit-line-clamp: 3;
		-webkit-box-orient: vertical;
	}

	.suspect-meta {
		margin-top: 0.25rem;
	}

	.badge {
		font-size: 10px;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		padding: 2px 6px;
		border: 1px solid var(--border);
	}

	.badge.interviewed {
		color: var(--accent-gold);
		border-color: var(--accent-gold-dim);
	}

	.badge.not-interviewed {
		color: var(--text-muted);
	}
</style>
