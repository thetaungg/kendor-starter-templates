# Angular app

An Angular app with standalone components and signals. It starts by itself and the preview updates as
soon as you save.

## Run it

The Angular dev server is already running in the `app` terminal tab. Edit a file and watch the
preview change. If the preview gets stuck, restart it: click the `app` tab, press Ctrl+C, then press ↑
and Enter.

## Files

- `src/app/todo-list.ts` is the interactive list, the place to start.
- `src/app/app.ts` and `app.html` are the page; `src/main.ts` starts the app.
- `src/app/todos.ts` holds the logic for adding a todo.
- `*.spec.ts` files next to the code are the tests, which run from the Tests tab (`npm test` in a
  terminal does the same).
- `package.json` lists the packages. To add one, run `npm install <name>` in a new terminal.
