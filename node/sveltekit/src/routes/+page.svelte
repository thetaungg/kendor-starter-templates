<script lang="ts">
	import TodoList from '#lib/TodoList.svelte';

	const initial = [
		{ id: 1, title: 'Read the README', done: true },
		{ id: 2, title: 'Add a feature', done: false }
	];
</script>

<svelte:head>
	<title>Todos</title>
</svelte:head>

<main>
	<h1>Todos</h1>
	<TodoList {initial} />
</main>

<style>
	main {
		font-family: system-ui, sans-serif;
		margin: 0 auto;
		max-width: 40rem;
		padding: 2rem 1rem;
	}
</style>
