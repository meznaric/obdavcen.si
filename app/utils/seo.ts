import type { MetaArgs, MetaDescriptor, MetaFunction } from "react-router";
import type { Catalog } from "~/i18n/ast";
import {
  defaultLocale,
  locales,
  pages,
  type Locale,
  type Page,
} from "~/i18n/config";
import { createI18n, type I18n } from "~/i18n/i18n";

export const SITE_URL = "https://obdavcen.si";
export const SITE_NAME = "obdavcen.si";

const OG_IMAGE = {
  url: `${SITE_URL}/og-image.png`,
  width: "1200",
  height: "630",
};
const OG_LOCALES: Record<Locale, string> = { sl: "sl_SI", en: "en_GB" };

// Alt text for pages that exist only in Slovenian
const SLOVENIAN_IMAGE_ALT =
  "obdavcen.si – primerjava davkov in prispevkov za normirani s. p., s. p. in d. o. o.";

interface SeoInput {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  locale?: Locale;
  imageAlt?: string;
  /** The same page in every locale, for hreflang links. */
  alternates?: Record<Locale, string>;
}

const absolute = (path: string) => new URL(path, SITE_URL).toString();

/** Title, description, canonical URL and social share tags for a page. */
export function seo({
  title,
  description,
  path,
  type = "website",
  locale = defaultLocale,
  imageAlt = SLOVENIAN_IMAGE_ALT,
  alternates,
}: SeoInput): MetaDescriptor[] {
  const url = absolute(path);
  const meta: MetaDescriptor[] = [
    { title },
    { name: "description", content: description },
    { tagName: "link", rel: "canonical", href: url },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:locale", content: OG_LOCALES[locale] },
    { property: "og:type", content: type },
    { property: "og:url", content: url },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:image", content: OG_IMAGE.url },
    { property: "og:image:width", content: OG_IMAGE.width },
    { property: "og:image:height", content: OG_IMAGE.height },
    { property: "og:image:alt", content: imageAlt },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:creator", content: "@OtivDev" },
  ];
  if (alternates) {
    for (const other of locales) {
      meta.push({
        tagName: "link",
        rel: "alternate",
        hrefLang: other,
        href: absolute(alternates[other]),
      });
      if (other !== locale) {
        meta.push({ property: "og:locale:alternate", content: OG_LOCALES[other] });
      }
    }
    meta.push({
      tagName: "link",
      rel: "alternate",
      hrefLang: "x-default",
      href: absolute(alternates[defaultLocale]),
    });
  }
  return meta;
}

/** Meta for a page that exists in every locale, in the current one. */
export function pageSeo(
  i18n: I18n,
  page: Page,
  input: { title: string; description: string; type?: "website" | "article" }
): MetaDescriptor[] {
  return seo({
    ...input,
    path: pages[page][i18n.locale],
    locale: i18n.locale,
    imageAlt: i18n.t("meta.imageAlt"),
    alternates: pages[page],
  });
}

/**
 * The request's i18n inside a meta function: the root loader's messages, plus
 * the page's own if its loader sends any (see `pageMessages`).
 */
export function i18nFromMatches(matches: MetaArgs["matches"]): I18n {
  const root = matches.find((match) => match.id === "root")?.loaderData as
    | { locale: Locale; messages: Catalog }
    | undefined;
  if (!root) throw new Error("Root loader data is missing");
  const page = matches.at(-1)?.loaderData as { messages?: Catalog } | undefined;
  return createI18n(
    root.locale,
    page && page !== root && page.messages
      ? { ...root.messages, ...page.messages }
      : root.messages
  );
}

/** Meta for MDX articles, built from their `title` and `description` frontmatter. */
export function articleMeta(frontmatter: {
  title: string;
  description: string;
}): MetaFunction {
  return ({ location }) =>
    seo({ ...frontmatter, path: location.pathname, type: "article" });
}
