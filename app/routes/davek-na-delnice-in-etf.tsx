import {
  useLoaderData,
  type LoaderFunctionArgs,
  type MetaFunction,
  type ShouldRevalidateFunction,
} from "react-router";
import { dobicekIzKapitalaStopnje, vlaganjeLeto } from "~/constants/2026/vlaganje";
import { pageMessages, requestLocale } from "~/i18n/catalogs.server";
import { PageMessages } from "~/i18n/react";
import { faqJsonLd, faqVnosi } from "~/ui/pages/VlaganjePage/Faq/faq";
import { VlaganjePage } from "~/ui/pages/VlaganjePage/VlaganjePage";
import { i18nFromMatches, pageSeo } from "~/utils/seo";

// Besedila strani (ključi etf.*) pridejo le s to stranjo, ne z vsako.
export function loader({ request }: LoaderFunctionArgs) {
  return { messages: pageMessages("etf", requestLocale(request)) };
}

// Besedila so odvisna le od jezika, ta pa je za vsako pot stalen
export const shouldRevalidate: ShouldRevalidateFunction = ({
  defaultShouldRevalidate,
}) => import.meta.env.DEV && defaultShouldRevalidate;

export const meta: MetaFunction<typeof loader> = ({ matches }) => {
  const i18n = i18nFromMatches(matches);
  const rates = dobicekIzKapitalaStopnje.map((s) => s.stopnja * 100).join("/");
  return [
    ...pageSeo(i18n, "etf", {
      title: i18n.t("etf.meta.title", { year: vlaganjeLeto }),
      description: i18n.t("etf.meta.description", { rates }),
      type: "article",
    }),
    { "script:ld+json": faqJsonLd(faqVnosi(i18n), i18n.locale) },
  ];
};

export default function DavekNaDelniceInEtf() {
  const { messages } = useLoaderData<typeof loader>();
  return (
    <PageMessages messages={messages}>
      <VlaganjePage />
    </PageMessages>
  );
}
