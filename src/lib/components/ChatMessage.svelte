<script lang="ts">
	import type { ChatMessage } from '$lib/types/game';

	let { message, suspectName = 'Suspect' }: { message: ChatMessage; suspectName?: string } =
		$props();
</script>

<div class="message" class:user={message.role === 'user'} class:suspect={message.role === 'assistant'}>
	<span class="sender label">
		{message.role === 'user' ? 'You' : suspectName}
	</span>
	<p class="content">{message.content}</p>
</div>

<style>
	.message {
		padding: 0.75rem 1rem;
		margin-bottom: 0.5rem;
		animation: fadeIn 0.2s ease;
	}

	.user {
		background: var(--bg-elevated);
		border-left: 2px solid var(--accent-gold-dim);
		margin-left: 2rem;
	}

	.suspect {
		background: var(--bg-secondary);
		border-left: 2px solid var(--accent-red-dim);
		margin-right: 2rem;
	}

	.sender {
		display: block;
		margin-bottom: 0.25rem;
	}

	.user .sender {
		color: var(--accent-gold);
	}

	.suspect .sender {
		color: var(--accent-red);
	}

	.content {
		line-height: 1.7;
		font-size: 13px;
	}

	@keyframes fadeIn {
		from {
			opacity: 0;
			transform: translateY(4px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}
</style>
