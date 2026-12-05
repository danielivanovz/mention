const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL;

// Static metadata needs a known origin. An unconfigured local build should
// omit absolute metadata instead of publishing a guessed development address.
export const siteUrl = configuredUrl
  ? new URL(configuredUrl).origin
  : undefined;

export function absoluteUrl(path: string, origin: string) {
  return new URL(path, origin).toString();
}

/**
 * The origin that text exports (llms.txt and the Markdown pages) link to.
 *
 * The production site is a static export, so these files are written at build
 * with no visitor request to take a host from; the configured site URL is the
 * only correct answer there. `next dev` has no configured URL and answers real
 * requests, so it falls back to the request's own origin.
 */
export function exportOrigin(request: Request) {
  return siteUrl ?? requestOrigin(request);
}

function requestOrigin(request: Request) {
  // Next may normalize a loopback request URL to localhost. Preserve the public
  // host and protocol, including those supplied by the deployment's proxy.
  const url = new URL(request.url);
  const host =
    request.headers.get("x-forwarded-host") ??
    request.headers.get("host") ??
    url.host;
  const protocol =
    request.headers.get("x-forwarded-proto") ?? url.protocol.slice(0, -1);
  return new URL(`${protocol}://${host}`).origin;
}
