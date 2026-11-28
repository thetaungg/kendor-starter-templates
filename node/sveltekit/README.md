# SvelteKit app (TypeScript)

A SvelteKit app with Svelte 5. It starts by itself and the preview updates as soon as you save.

## Run it

Vite is already running in the `app` terminal tab. Edit a file and watch the preview change.
If the preview gets stuck, restart it: click the `app` tab, press Ctrl+C, then press ↑ and Enter.

## Files

- `src/lib/TodoList.svelte` is the interactive list, the place to start.
- `src/routes/+page.svelte` is the home page; add pages as folders under `src/routes`.
- `src/lib/todos.ts` holds the logic for adding a todo.
- `test/` holds the tests, which run from the Tests tab (`npm test` in a terminal does the same).
- `package.json` lists the packages. To add one, run `npm install <name>` in a new terminal.
