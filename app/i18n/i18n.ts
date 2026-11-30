import type { Catalog } from "./ast";
import { pages, type Locale, type Page } from "./config";
import { createFormatters, type Formatters } from "./format";
import type { MessageSchema } from "./messages.generated";
import { renderToString } from "./render";

export type MessageKey = keyof MessageSchema;

type Field<K extends MessageKey, F extends string> =
  MessageSchema[K] extends Record<F, infer V extends string> ? V : never;
type ArgName<K extends MessageKey> = Field<K, "args">;
type PluralName<K extends MessageKey> = Field<K, "plurals">;
export type TagName<K extends MessageKey> = Field<K, "tags">;

/** `{name}` values of type V, plural counts as numbers. */
export type MessageValues<K extends MessageKey, V> = {
  [N in ArgName<K>]: V;
} & { [N in PluralName<K>]: number };

export type HasValues<K extends MessageKey> = [
  ArgName<K> | PluralName<K>,
] extends [never]
  ? false
  : true;

/** Keys usable with `t()`: messages without rich-text tags. */
export type TextKey = {
  [K in MessageKey]: [TagName<K>] extends [never] ? K : never;
}[MessageKey];

export interface I18n {
  locale: Locale;
  messages: Catalog;
  /** Plain-text message. Use the `<T>` component for messages with tags. */
  t<K extends TextKey>(
    key: K,
    ...values: HasValues<K> extends true
      ? [values: MessageValues<K, string | number>]
      : []
  ): string;
  fmt: Formatters;
  /** Path of a page in the current locale. */
  href(page: Page): string;
}

export function createI18n(locale: Locale, messages: Catalog): I18n {
  return {
    locale,
    messages,
    t(key, ...[values]) {
      const message = messages[key];
      if (message === undefined) return key;
      return renderToString(message, values, locale);
    },
    fmt: createFormatters(locale),
    href: (page) => pages[page][locale],
  };
}
