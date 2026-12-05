# Mention website

The landing page and docs share a Next.js/Fumadocs application. Library examples import the workspace package through its published entry point; build the library from the repository root before starting the site.

From this directory:

```sh
bun run dev
bun run types:check
bun run build     # static export to out/
bun run preview   # serve out/ locally the way Cloudflare does
bun run deploy    # build and publish to reactmention.com (ask first)
```

Open the address printed by the development server. Use Next's `--port` option when another local service already uses the default port.

## Hosting

The site is a static export (`output: "export"`) served by Cloudflare's static asset hosting, configured in `wrangler.jsonc`. There is no server: every page, the search index, the Markdown exports and the social cards are files in `out/`. Static asset requests are neither billed nor counted against the Workers Free plan. `reactmention.com` is a Custom Domain of the `reactmention` Worker; it has no workers.dev address.

Because nothing runs per request:

- Search downloads a prebuilt index from `/api/search` and runs in the browser.
- Redirects and the `.mdx` Markdown addresses (`/docs/agents.mdx`) are written to `out/_redirects` by `src/app/%5Fredirects/route.ts`, one line per page.
- `next start` cannot serve the export; use `bun run preview`.

## Site addresses

All navigation and browser copy actions use relative paths or the current browser origin. The Markdown routes, `/llms.txt`, and `/llms-full.txt` are written at build, so their absolute links use `NEXT_PUBLIC_SITE_URL`, which `.env.production` sets to `https://reactmention.com`. Under `bun run dev` they fall back to the request's origin.

Static canonical and Open Graph metadata also come from `NEXT_PUBLIC_SITE_URL`. Without it, absolute canonical and Open Graph image metadata are omitted. There is no fallback development hostname in site code.

`bun run deploy` sets `NEXT_PUBLIC_GIT_REF` to the current commit, so source links point at the deployed revision. Unpushed work does not link to an assumed remote branch.

## Content

`content/docs` is the shared source for browser articles, search, Markdown, and coding-agent prompts. Internals live in `content/docs/internals`, alongside integration and verification guides. The former `/internals` URLs redirect to their docs equivalents.

The AI composer guide includes the registry's actual four source files. The playground and guide load the same demo wrapper on demand; `@shadcn/helpers` stays in that wrapper. shadcn components under `src/components/ui` were retrieved from the official registry with CLI 4.21.0. The website maps their semantic colors to the existing Mention palette. Do not copy site styles or the scripted transport into the installable item.

- `src/components/site-header.tsx`: shared navigation.
- `src/lib/source.ts`: article loading and Markdown export.
- `src/lib/site.ts`: deployment metadata origin and URL construction.
- `src/lib/agent-prompt.ts`: the setup prompt, using the current browser origin.
- `src/proxy.ts`: explicit `.mdx` aliases for the Markdown routes.
