<script lang="ts">
	import { gameState } from '$lib/stores/game-state.svelte';
	import ChatMessage from './ChatMessage.svelte';
	import { tick } from 'svelte';

	let inputText = $state('');
	let messagesEl: HTMLDivElement | undefined = $state();
	let inputEl: HTMLTextAreaElement | undefined = $state();

	const suspect = $derived(gameState.activeSuspect);
	const conversation = $derived(gameState.activeConversation);

	async function scrollToBottom() {
		await tick();
		if (messagesEl) {
			messagesEl.scrollTop = messagesEl.scrollHeight;
		}
	}

	$effect(() => {
		if (conversation?.messages.length) {
			scrollToBottom();
		}
	});

	async function sendMessage() {
		const text = inputText.trim();
		if (!text || gameState.isLoading || !suspect || !gameState.currentCaseId) return;

		inputText = '';
		gameState.addMessage(suspect.id, 'user', text);
		gameState.setLoading(true);

		try {
			const history = (conversation?.messages ?? [])
				.slice(0, -1)
				.map((m) => ({ role: m.role, content: m.content }));

			const res = await fetch('/api/chat', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					caseId: gameState.currentCaseId,
					suspectId: suspect.id,
					conversationHistory: history,
					newMessage: text
				})
			});

			if (!res.ok) {
				const errText = await res.text();
				gameState.addMessage(suspect.id, 'assistant', `[Error: ${errText}]`);
				return;
			}

			const data = await res.json();
			gameState.addMessage(suspect.id, 'assistant', data.message);
		} catch (e) {
			const msg = e instanceof Error ? e.message : 'Request failed';
			gameState.addMessage(suspect.id, 'assistant', `[Error: ${msg}]`);
		} finally {
			gameState.setLoading(false);
			inputEl?.focus();
		}
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			sendMessage();
		}
	}

	function confrontWithEvidence(evidenceName: string) {
		inputText = `I want to ask you about the ${evidenceName}. What do you know about it?`;
		inputEl?.focus();
	}
</script>

{#if suspect}
	<div class="interview">
		<div class="suspect-header">
			<div>
				<span class="suspect-name">{suspect.name}</span>
				<span class="suspect-occ">{suspect.occupation}</span>
			</div>
			<button onclick={() => gameState.switchPanel('suspects')}>Back to Suspects</button>
		</div>

		<div class="messages" bind:this={messagesEl}>
			{#if conversation && conversation.messages.length === 0}
				<div class="empty-state">
					<p>{suspect.name} sits across from you, waiting.</p>
					<p class="hint">Ask your first question to begin the interview.</p>
				</div>
			{/if}

			{#if conversation}
				{#each conversation.messages as msg}
					<ChatMessage message={msg} suspectName={suspect.name} />
				{/each}
			{/if}

			{#if gameState.isLoading}
				<div class="typing">
					<span class="label">{suspect.name} is thinking...</span>
				</div>
			{/if}
		</div>

		<div class="evidence-bar">
			<span class="label">Confront with:</span>
			<div class="evidence-chips">
				{#each gameState.allEvidence as ev}
					<button class="chip" onclick={() => confrontWithEvidence(ev.name)}>
						{ev.name}
					</button>
				{/each}
			</div>
		</div>

		<div class="input-area">
			<textarea
				bind:this={inputEl}
				bind:value={inputText}
				placeholder="Ask a question..."
				rows="2"
				onkeydown={handleKeydown}
				disabled={gameState.isLoading}
			></textarea>
			<button
				class="primary send-btn"
				onclick={sendMessage}
				disabled={gameState.isLoading || !inputText.trim()}
			>
				Send
			</button>
		</div>
	</div>
{/if}

<style>
	.interview {
		display: flex;
		flex-direction: column;
		height: 100%;
		min-height: 0;
	}

	.suspect-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 0.75rem 1rem;
		border-bottom: 1px solid var(--border);
		flex-shrink: 0;
	}

	.suspect-name {
		font-weight: 600;
		margin-right: 0.75rem;
	}

	.suspect-occ {
		font-size: 12px;
		color: var(--text-secondary);
	}

	.messages {
		flex: 1;
		overflow-y: auto;
		padding: 1rem;
		min-height: 0;
	}

	.empty-state {
		text-align: center;
		padding: 3rem 1rem;
		color: var(--text-secondary);
	}

	.empty-state .hint {
		font-size: 12px;
		color: var(--text-muted);
		margin-top: 0.5rem;
	}

	.typing {
		padding: 0.75rem 1rem;
		animation: pulse 1.5s ease infinite;
	}

	@keyframes pulse {
		0%,
		100% {
			opacity: 1;
		}
		50% {
			opacity: 0.4;
		}
	}

	.evidence-bar {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.5rem 1rem;
		border-top: 1px solid var(--border);
		flex-shrink: 0;
		overflow-x: auto;
	}

	.evidence-bar .label {
		white-space: nowrap;
	}

	.evidence-chips {
		display: flex;
		gap: 0.4rem;
		overflow-x: auto;
	}

	.chip {
		font-size: 11px;
		padding: 3px 8px;
		white-space: nowrap;
		border-color: var(--accent-red-dim);
		color: var(--text-secondary);
	}

	.chip:hover {
		color: var(--text-primary);
		border-color: var(--accent-red);
	}

	.input-area {
		display: flex;
		gap: 0.5rem;
		padding: 0.75rem 1rem;
		border-top: 1px solid var(--border);
		flex-shrink: 0;
	}

	textarea {
		flex: 1;
		min-height: 36px;
		max-height: 100px;
		resize: none;
	}

	.send-btn {
		align-self: flex-end;
		padding: 8px 20px;
	}
</style>
