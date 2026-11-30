import type { Catalog } from "./ast";
import type { Locale } from "./config";
import en from "./locales/en.po";
import sl from "./locales/sl.po";

// Server-only: the browser receives just the active locale's catalog, through
// the root loader, and never bundles any of them.
export const catalogs: Record<Locale, Catalog> = { sl, en };
