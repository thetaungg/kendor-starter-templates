# Kendor templates

Every project a Kendor challenge can start from, **one folder per template** at
`<language>/<slug>/`, files at the folder's root. The Kendor backend syncs them to S3; it
never serves them from GitHub directly.

A template is self-defining: its `kendor.yaml` runs it, and the `kendor:` block describes it in the
builder (`title`, `type`, `category`, `order`, `entryFile`, `readonlyPaths`, `solutionDir`, `logos`).

- **Projects** (`category: Project`) are runnable apps with no brief, such as `node/vite-tsx`,
  `php/laravel` or `python/fastapi`. Each language's `single-file` project is the default for
  single-file challenges.
- **Challenges** (any other category) add a brief in `README.md` and tests, such as
  `node/worker-queue-compose` or `node/k8s-helm-deploy`. They are real work on a real project, never
  puzzles. A `solutionDir` (e.g. `.solution`) holds the reference solution and is left out of the
  candidate's files.

Templates are **source-only**: no `node_modules/` or `vendor/`. The sandbox installs dependencies.

## Cards: covers and logos

Each template's card in Kendor is drawn from its own folder.

**Challenges** have a picture at `.kendor/cover.svg`. To make one, copy another challenge's cover,
change the shapes and open the file in a browser to see it:

- `viewBox="0 0 360 210"`, with the SVG `xmlns` on the root, 8 KB at most.
- One big object that tells the story (a life ring for a rescue, a plug for an integration), centred
  on a strong flat background, in two to four colours. Pick a background the others don't use.
- Plain shapes only: no text, scripts, images or links.

**Projects** need no picture: their card shows `kendor.logos`, one to three names, the main tool
first. A challenge's card shows them small, next to its length.

```yaml
kendor:
    logos: [react, node, postgres]
```

The names Kendor knows are in `packages/runtime-config/src/logos.ts` in the Kendor repo. The seed
stops with a message when a cover breaks a rule or a logo name is unknown. Candidates never get the
cover in their files.

## Publishing changes

Edit a folder and push to `main`, then re-run the seed from the Kendor backend (`apps/backend`):

```bash
pnpm seed:runtimes
```

It fetches this repo once, zips each folder and upserts it as a template, keyed by
`<language>-<slug>`. To add a template, add a folder and re-run the seed. To retire one, delete its
folder: the seed unpublishes it, and challenges already made from it keep working.
