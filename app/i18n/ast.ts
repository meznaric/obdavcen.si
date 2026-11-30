/**
 * Compiled message format, produced at build time from the .po catalogs by
 * tools/i18n and consumed by ./render.ts. Messages are parsed once during the
 * build, so the runtime only walks this tree. Plain-text messages (most of
 * them) stay plain strings.
 */
export type Message = string | Part[];

export type Part =
  /** Literal text. */
  | string
  /** `{name}`: the value is inserted as-is. */
  | { a: string }
  /** `#` inside a plural: the plural's number, formatted for the locale. */
  | { n: string }
  /** `{name, plural, …}`: branches keyed by CLDR category or exact `=N`. */
  | { p: string; o: Record<string, Part[]> }
  /** `<tag>…</tag>` or `<tag/>`: rich-text element supplied by the caller. */
  | { t: string; c?: Part[] };

export type Catalog = Record<string, Message>;
