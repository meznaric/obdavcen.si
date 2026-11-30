import type { MetaFunction } from "react-router";
import { pages } from "~/i18n/config";
import { IndexPage } from "~/ui/pages/IndexPage/IndexPage";
import { SITE_NAME, SITE_URL, i18nFromMatches, pageSeo } from "~/utils/seo";

export const meta: MetaFunction = ({ matches }) => {
  const i18n = i18nFromMatches(matches);
  const description = i18n.t("meta.home.description");
  return [
    ...pageSeo(i18n, "home", { title: i18n.t("meta.home.title"), description }),
    { name: "keywords", content: i18n.t("meta.home.keywords") },
    { name: "author", content: "Vito Meznaric" },
    {
      "script:ld+json": {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        name: SITE_NAME,
        url: new URL(pages.home[i18n.locale], SITE_URL).toString(),
        description,
        inLanguage: i18n.locale,
        applicationCategory: "FinanceApplication",
        operatingSystem: "Any",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
        author: { "@type": "Person", name: "Vito Meznaric" },
      },
    },
  ];
};

export default function Index() {
  return <IndexPage />;
}
