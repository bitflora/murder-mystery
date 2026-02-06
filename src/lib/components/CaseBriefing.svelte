<script lang="ts">
	import { gameState } from '$lib/stores/game-state.svelte';
</script>

{#if gameState.caseData}
	<div class="briefing">
		<div class="briefing-content">
			<p class="label">Case File</p>
			<h2>{gameState.caseData.title}</h2>

			<div class="briefing-text">
				{#each gameState.caseData.briefing.split('\n\n') as paragraph}
					<p>{paragraph}</p>
				{/each}
			</div>

			<div class="victim-card">
				<p class="label">Victim</p>
				<h3>{gameState.caseData.victim.name}</h3>
				<p class="victim-detail">
					{gameState.caseData.victim.age} years old &mdash;
					{gameState.caseData.victim.occupation}
				</p>
				<p class="victim-detail">{gameState.caseData.victim.description}</p>
				<p class="victim-detail">
					<strong>Cause of death:</strong>
					{gameState.caseData.victim.causeOfDeath}
				</p>
				<p class="victim-detail">
					<strong>Time of death:</strong>
					{gameState.caseData.victim.timeOfDeath}
				</p>
			</div>

			<button class="primary begin-btn" onclick={() => gameState.beginInvestigation()}>
				Begin Investigation
			</button>
		</div>
	</div>
{/if}

<style>
	.briefing {
		display: flex;
		justify-content: center;
		padding: 2rem;
		min-height: 100vh;
		align-items: flex-start;
	}

	.briefing-content {
		max-width: 640px;
		width: 100%;
		padding-top: 3rem;
	}

	h2 {
		font-size: 2rem;
		color: var(--accent-gold);
		margin-bottom: 1.5rem;
	}

	.briefing-text {
		margin-bottom: 2rem;
	}

	.briefing-text p {
		margin-bottom: 1rem;
		line-height: 1.8;
	}

	.victim-card {
		background: var(--bg-secondary);
		border: 1px solid var(--border);
		padding: 1.25rem;
		margin-bottom: 2rem;
	}

	.victim-card h3 {
		font-size: 1.25rem;
		color: var(--accent-red);
		margin-bottom: 0.5rem;
	}

	.victim-detail {
		color: var(--text-secondary);
		margin-bottom: 0.4rem;
		font-size: 13px;
	}

	.victim-detail strong {
		color: var(--text-primary);
	}

	.begin-btn {
		width: 100%;
		padding: 12px;
		font-size: 15px;
		letter-spacing: 0.05em;
	}
</style>
