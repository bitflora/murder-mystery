<script lang="ts">
	import { goto } from '$app/navigation';
	import { gameState } from '$lib/stores/game-state.svelte';

	const ratingColors: Record<string, string> = {
		S: '#ffd700',
		A: '#6a9a5b',
		B: '#4a8ab5',
		C: '#b59a4a',
		D: '#8b5a2b',
		F: '#8b2500'
	};

	function playAgain() {
		gameState.reset();
		goto('/');
	}
</script>

{#if gameState.score}
	<div class="result">
		<div class="result-content">
			{#if gameState.score.correct}
				<h2 class="verdict correct">Case Solved</h2>
				<p class="verdict-sub">You identified the killer.</p>
			{:else}
				<h2 class="verdict incorrect">Wrong Suspect</h2>
				<p class="verdict-sub">
					The killer was <strong>{gameState.guiltyName}</strong>.
				</p>
			{/if}

			<div class="score-card">
				<div
					class="rating"
					style="color: {ratingColors[gameState.score.rating] ?? 'inherit'}"
				>
					{gameState.score.rating}
				</div>
				<div class="stats">
					<div class="stat">
						<span class="label">Questions Asked</span>
						<span class="value">{gameState.score.totalQuestions}</span>
					</div>
					<div class="stat">
						<span class="label">Time</span>
						<span class="value">{gameState.score.timeMinutes} min</span>
					</div>
					<div class="stat">
						<span class="label">Evidence Found</span>
						<span class="value">
							{gameState.score.evidenceFound}/{gameState.score.evidenceTotal}
						</span>
					</div>
				</div>
			</div>

			{#if gameState.solutionNarrative}
				<div class="narrative">
					<p class="label">What Really Happened</p>
					{#each gameState.solutionNarrative.split('\n\n') as paragraph}
						<p>{paragraph}</p>
					{/each}
				</div>
			{/if}

			<button class="gold play-again" onclick={playAgain}>Play Another Case</button>
		</div>
	</div>
{/if}

<style>
	.result {
		display: flex;
		justify-content: center;
		padding: 2rem;
		min-height: 100vh;
		align-items: flex-start;
	}

	.result-content {
		max-width: 640px;
		width: 100%;
		padding-top: 2rem;
	}

	.verdict {
		font-size: 2.5rem;
		margin-bottom: 0.25rem;
	}

	.verdict.correct {
		color: #6a9a5b;
	}

	.verdict.incorrect {
		color: var(--accent-red);
	}

	.verdict-sub {
		color: var(--text-secondary);
		margin-bottom: 2rem;
	}

	.verdict-sub strong {
		color: var(--accent-gold);
	}

	.score-card {
		display: flex;
		align-items: center;
		gap: 2rem;
		background: var(--bg-secondary);
		border: 1px solid var(--border);
		padding: 1.5rem;
		margin-bottom: 2rem;
	}

	.rating {
		font-family: var(--font-display);
		font-size: 4rem;
		font-weight: 900;
		line-height: 1;
	}

	.stats {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		flex: 1;
	}

	.stat {
		display: flex;
		justify-content: space-between;
	}

	.stat .value {
		font-weight: 500;
	}

	.narrative {
		background: var(--bg-secondary);
		border: 1px solid var(--border);
		padding: 1.5rem;
		margin-bottom: 2rem;
	}

	.narrative p {
		margin-bottom: 0.75rem;
		line-height: 1.8;
		font-size: 13px;
		color: var(--text-secondary);
	}

	.narrative .label {
		margin-bottom: 0.75rem;
	}

	.play-again {
		width: 100%;
		padding: 12px;
		font-size: 15px;
	}
</style>
