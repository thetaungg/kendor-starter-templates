<script lang="ts">
	import { untrack } from 'svelte';

	import { addTodo, type Todo } from './todos';

	let { initial }: { initial: Todo[] } = $props();

	// The list starts from `initial` once; later changes to the prop don't reset it.
	let todos = $state<Todo[]>(untrack(() => [...initial]));
	let title = $state('');
	let error = $state<string | null>(null);

	function add(event: SubmitEvent) {
		event.preventDefault();

		try {
			todos = addTodo(todos, title);
			title = '';
			error = null;
		} catch (err) {
			error = (err as Error).message;
		}
	}
</script>

<section>
	<ul>
		{#each todos as todo (todo.id)}
			<li class:done={todo.done}>{todo.title}</li>
		{/each}
	</ul>

	<form onsubmit={add}>
		<input bind:value={title} aria-label="New todo" required />
		<button type="submit">Add</button>
	</form>

	{#if error}
		<p role="alert">{error}</p>
	{/if}
</section>

<style>
	.done {
		color: #888;
		text-decoration: line-through;
	}

	form {
		display: flex;
		gap: 0.5rem;
	}
</style>
