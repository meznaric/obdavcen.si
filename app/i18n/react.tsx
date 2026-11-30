import {
  createContext,
  useContext,
  useMemo,
  type ReactElement,
  type ReactNode,
} from "react";
import type { Catalog } from "./ast";
import {
  createI18n,
  type HasValues,
  type I18n,
  type MessageKey,
  type MessageValues,
  type TagName,
} from "./i18n";
import { renderToNodes } from "./render";

const I18nContext = createContext<I18n | null>(null);

export const I18nProvider = I18nContext.Provider;

export function useI18n(): I18n {
  const i18n = useContext(I18nContext);
  if (!i18n) throw new Error("useI18n must be used inside <I18nProvider>");
  return i18n;
}

/** Adds a page's own messages, sent by its loader, to the shared ones. */
export function PageMessages({
  messages,
  children,
}: {
  messages: Catalog;
  children: ReactNode;
}) {
  const shared = useI18n();
  const i18n = useMemo(
    () => createI18n(shared.locale, { ...shared.messages, ...messages }),
    [shared, messages]
  );
  return <I18nProvider value={i18n}>{children}</I18nProvider>;
}

/** For the root error boundary, which may render without the root loader's data. */
export function useOptionalI18n(): I18n | null {
  return useContext(I18nContext);
}

type TProps<K extends MessageKey> = { id: K } & (HasValues<K> extends true
  ? { values: MessageValues<K, ReactNode> }
  : { values?: undefined }) &
  ([TagName<K>] extends [never]
    ? { tags?: undefined }
    : { tags: Record<TagName<K>, ReactElement> });

/**
 * Rich-text message. Values may be React nodes; each `<tag>` in the message
 * is rendered by cloning the matching element in `tags` around its content:
 *
 *   <T id="home.optionsLead" tags={{ pay: <b className="text-red-500" /> }} />
 */
export function T<K extends MessageKey>({ id, values, tags }: TProps<K>) {
  const { messages, locale } = useI18n();
  const message = messages[id];
  if (message === undefined) return <>{id}</>;
  return <>{renderToNodes(message, values, tags, locale)}</>;
}
