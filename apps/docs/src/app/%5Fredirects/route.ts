import { docsRoute } from "@/lib/shared";
import { getPageMarkdownUrl, source } from "@/lib/source";

// Written once at build: the site is a static export.
export const dynamic = "force-static";

/** Old addresses that moved. Each answers with a permanent redirect. */
const moved: Array<[from: string, to: string]> = [
  ["/docs/integrations/rich-text", "/docs/rich-text"],
  ["/internals", "/docs/internals"],
  ["/internals/caret-anchoring", "/docs/internals/caret-anchoring"],
  ["/internals/aria-contract", "/docs/internals/interaction"],
];

/**
 * The `_redirects` file Cloudflare's static asset hosting reads.
 *
 * A static export has no server to run redirects or rewrites, so both live
 * here. Every docs page is also served as Markdown at its own address plus
 * `.mdx` (`/docs/quickstart.mdx`), the convention agents use to ask for a
 * page's source. Those are proxies (status 200) to the generated
 * `content.md`, one explicit line per page: a rule may hold only one
 * wildcard, so "any path ending in .mdx" cannot be written as a pattern.
 * The folder is named `%5Fredirects` because a leading underscore would
 * make it a private folder that Next does not route.
 */
export function GET() {
  const lines = [
    ...moved.map(([from, to]) => `${from} ${to} 301`),
    ...source.getPages().map((page) => {
      const markdown = getPageMarkdownUrl(page).url;
      const address = page.slugs.length
        ? `${docsRoute}/${page.slugs.join("/")}.mdx`
        : `${docsRoute}.mdx`;
      return `${address} ${markdown} 200`;
    }),
  ];

  return new Response(`${lines.join("\n")}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
