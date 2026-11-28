# Next.js app (TypeScript)

A Next.js app using the App Router: a page, a client component and an API route. It starts by itself
and the preview updates as soon as you save.

## Run it

Next.js is already running in the `app` terminal tab. Edit a file and watch the preview change.
If the preview gets stuck, restart it: click the `app` tab, press Ctrl+C, then press ↑ and Enter.

## Files

- `src/app/page.tsx` is the home page, the place to start.
- `src/components/TodoList.tsx` is the interactive list (a client component).
- `src/app/api/todos/route.ts` is the API: `GET` lists todos, `POST` adds one.
- `src/lib/todos.ts` keeps the todos in memory.
- `test/` holds the tests, which run from the Tests tab (`npm test` in a terminal does the same).
- `package.json` lists the packages. To add one, run `npm install <name>` in a new terminal.
