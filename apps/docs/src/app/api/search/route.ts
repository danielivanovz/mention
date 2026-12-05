import { createFromSource } from "fumadocs-core/search/server";
import { source } from "@/lib/source";

// The site is a static export, so the search index is written once at build
// and the browser searches it locally instead of querying a server.
export const revalidate = false;

export const { staticGET: GET } = createFromSource(source, {
  // https://docs.orama.com/docs/orama-js/supported-languages
  language: "english",
});
