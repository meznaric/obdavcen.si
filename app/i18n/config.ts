// Locales and localized pages. Imported by app/routes.ts, so it must not use
// the `~/` alias.

export const locales = ["sl", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "sl";

/** Each language's name in that language, for the language switcher. */
export const localeNames: Record<Locale, string> = {
  sl: "Slovenščina",
  en: "English",
};

/**
 * Pages available in every locale and their path in each. Slovenian keeps the
 * original URLs; other languages live under their own prefix with their own
 * slugs. Everything else (the /izplacilo articles and /referendum-ziurs) is
 * Slovenian only.
 */
export const pages = {
  home: { sl: "/", en: "/en" },
  news: { sl: "/novosti", en: "/en/whats-new" },
  etf: { sl: "/davek-na-delnice-in-etf", en: "/en/tax-on-shares-and-etfs" },
} as const satisfies Record<string, Record<Locale, string>>;
export type Page = keyof typeof pages;

/** Route module of each page, relative to app/. */
export const pageRouteFiles: Record<Page, string> = {
  home: "routes/_index.tsx",
  news: "routes/novosti.tsx",
  etf: "routes/davek-na-delnice-in-etf.tsx",
};

const trimSlash = (path: string) =>
  path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path;

export function localeFromPath(pathname: string): Locale {
  const [, first] = pathname.split("/");
  return locales.find((locale) => locale !== defaultLocale && locale === first) ??
    defaultLocale;
}

/** The localized page a path belongs to, if any. */
export function pageFromPath(pathname: string): Page | undefined {
  const path = trimSlash(pathname);
  return (Object.keys(pages) as Page[]).find((page) =>
    Object.values(pages[page]).some((localized) => localized === path)
  );
}
