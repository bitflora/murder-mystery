<script lang="ts">
	import { gameState } from '$lib/stores/game-state.svelte';

	let text = $state(gameState.playerNotes);

	function handleInput(e: Event) {
		const target = e.target as HTMLTextAreaElement;
		text = target.value;
		gameState.updateNotes(text);
	}
</script>

<div class="notepad">
	<p class="label">Detective's Notepad</p>
	<textarea
		class="notes"
		value={text}
		oninput={handleInput}
		placeholder="Write your notes here...&#10;&#10;Keep track of inconsistencies, alibis, and suspicions."
	></textarea>
</div>

<style>
	.notepad {
		padding: 1rem;
		display: flex;
		flex-direction: column;
		height: 100%;
	}

	.notes {
		flex: 1;
		min-height: 300px;
		margin-top: 0.75rem;
		font-size: 13px;
		line-height: 1.7;
		padding: 1rem;
		background: var(--bg-secondary);
	}
</style>
