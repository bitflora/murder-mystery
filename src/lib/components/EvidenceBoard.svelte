<script lang="ts">
	import { gameState } from '$lib/stores/game-state.svelte';
</script>

<div class="evidence-board">
	<p class="label">Evidence Board</p>

	{#if gameState.allEvidence.length === 0}
		<p class="empty">No evidence collected yet.</p>
	{:else}
		<div class="evidence-list">
			{#each gameState.allEvidence as ev}
				<div class="evidence-card">
					<div class="evidence-header">
						<span class="evidence-name">{ev.name}</span>
						{#if !ev.availableFromStart}
							<span class="badge discovered">Discovered</span>
						{/if}
					</div>
					<p class="evidence-desc">{ev.description}</p>
					<p class="evidence-location">
						<span class="label">Found at:</span>
						{ev.foundAt}
					</p>
				</div>
			{/each}
		</div>
	{/if}
</div>

<style>
	.evidence-board {
		padding: 1rem;
	}

	.empty {
		color: var(--text-muted);
		padding: 2rem;
		text-align: center;
	}

	.evidence-list {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		margin-top: 0.75rem;
	}

	.evidence-card {
		background: var(--bg-secondary);
		border: 1px solid var(--border);
		padding: 1rem;
	}

	.evidence-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 0.5rem;
	}

	.evidence-name {
		font-weight: 600;
		color: var(--accent-red);
	}

	.badge.discovered {
		font-size: 10px;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		padding: 2px 6px;
		color: var(--accent-gold);
		border: 1px solid var(--accent-gold-dim);
	}

	.evidence-desc {
		font-size: 13px;
		color: var(--text-secondary);
		line-height: 1.6;
		margin-bottom: 0.5rem;
	}

	.evidence-location {
		font-size: 12px;
		color: var(--text-muted);
	}

	.evidence-location .label {
		margin-right: 0.25rem;
	}
</style>
