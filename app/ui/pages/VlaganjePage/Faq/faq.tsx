import type { ReactNode } from "react";
import type { Locale } from "~/i18n/config";
import type { I18n, TextKey } from "~/i18n/i18n";
import type { Vir } from "./viri";
import { vprasanjaNapovedInDividende } from "./vprasanjaNapovedInDividende";
import { vprasanjaRacunInProdaja } from "./vprasanjaRacunInProdaja";

export type FaqSkupina = "zacetek" | "prodaja" | "dividende-obresti";

// Skupine v vrstnem redu prikaza. Vprašanja v skupini so v vrstnem redu, ki ga
// vrne `faqVnosi`.
export const faqSkupine: { id: FaqSkupina; naslov: TextKey }[] = [
  { id: "zacetek", naslov: "etf.faqList.group.start" },
  { id: "prodaja", naslov: "etf.faqList.group.selling" },
  { id: "dividende-obresti", naslov: "etf.faqList.group.income" },
];

export type FaqVnos = {
  id: string;
  skupina: FaqSkupina;
  vprasanje: string;
  // Odgovor v enem ali dveh stavkih. Prikazan na strani in uporabljen v FAQPage JSON-LD.
  odgovor: string;
  pravilo: ReactNode;
  primer: ReactNode;
  viri: Vir[];
};

/** Vsa vprašanja v jeziku strani, v vrstnem redu prikaza. */
export function faqVnosi(i18n: I18n): FaqVnos[] {
  return [...vprasanjaRacunInProdaja(i18n), ...vprasanjaNapovedInDividende(i18n)];
}

export function faqJsonLd(vnosi: FaqVnos[], locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: locale,
    mainEntity: vnosi.map((v) => ({
      "@type": "Question",
      name: v.vprasanje,
      acceptedAnswer: { "@type": "Answer", text: v.odgovor },
    })),
  };
}
