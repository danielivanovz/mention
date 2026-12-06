import path from "node:path";
import { fileURLToPath } from "node:url";

import { createMDX } from "fumadocs-mdx/next";

const withMDX = createMDX();

const here = path.dirname(fileURLToPath(import.meta.url));
// Repo root = two levels up: apps/docs → apps → repo. Pinning Turbopack's
// root prevents Next from picking up a stray ~/package-lock.json or any
// outer lockfile and inferring the wrong workspace boundary.
const repoRoot = path.resolve(here, "../..");

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  // A static export: every page, search index, Markdown export and social
  // card is a file in out/, served by Cloudflare's static asset hosting with
  // no server. Redirects and the `.mdx` Markdown addresses are written to
  // out/_redirects by src/app/%5Fredirects/route.ts, since an export cannot
  // use next.config redirects or a proxy.
  output: "export",
  turbopack: {
    root: repoRoot,
  },
  // `transpilePackages` tells Next to run the workspace lib through its
  // own SWC pipeline rather than treating it as an opaque pre-built dep.
  // The lib still resolves through its `exports` map to `dist/`, so a
  // manual `bun run build` (or `bunchee --watch` in a second terminal)
  // is still required to pick up source changes during docs dev.
  // Trade-off chosen on 2026-04-29: keep the workspace contract honest
  // (docs imports the same bundle npm consumers do) at the cost of a
  // less-instant inner loop.
  transpilePackages: ["@danielivanov/mention"],
};

export default withMDX(config);
