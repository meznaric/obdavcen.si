import type { Catalog } from "./ast";
import { localeFromPath, type Locale } from "./config";
import en from "./locales/en.po";
import sl from "./locales/sl.po";

// Server-only: the browser never bundles a catalog. It receives the active
// locale's messages through loaders.

/**
 * Pages with a lot of text of their own keep it under their own key prefix
 * ("etf.…"). Those messages come with that page's loader instead of with
 * every page.
 */
const pageScopes = ["etf"] as const;
export type PageScope = (typeof pageScopes)[number];

function split(catalog: Catalog) {
  const shared: Catalog = {};
  const scoped = {} as Record<PageScope, Catalog>;
  for (const scope of pageScopes) scoped[scope] = {};
  for (const [key, message] of Object.entries(catalog)) {
    const scope = pageScopes.find((s) => key.startsWith(`${s}.`));
    (scope ? scoped[scope] : shared)[key] = message;
  }
  return { shared, scoped };
}

const byLocale = { sl: split(sl), en: split(en) };

/** Messages every page uses, sent with the root loader. */
export const catalogs: Record<Locale, Catalog> = {
  sl: byLocale.sl.shared,
  en: byLocale.en.shared,
};

/** A page's own messages, sent with that page's loader. */
export function pageMessages(scope: PageScope, locale: Locale): Catalog {
  return byLocale[locale].scoped[scope];
}

/** The locale of a document or data request. */
export function requestLocale(request: Request): Locale {
  // Client-side navigations load data from /en.data, or /_root.data for "/"
  const pathname = new URL(request.url).pathname.replace(/(\/_root)?\.data$/, "");
  return localeFromPath(pathname || "/");
}
