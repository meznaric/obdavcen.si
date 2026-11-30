import { useMemo, type ReactNode } from "react";
import {
  BankIcon,
  Calendar03Icon,
  ChartDecreaseIcon,
  Clock01Icon,
  Coins01Icon,
} from "hugeicons-react";
import {
  dividendeStopnja,
  inr,
  normiraniStroskiDelez,
  obrestiDepozitiOprostitev,
  obrestiStopnja,
  rokNapovedi,
  vlaganjeLeto,
  vlaganjePreverjeno,
  zdaDividendeKonvencija,
} from "~/constants/2026/vlaganje";
import type { TextKey } from "~/i18n/i18n";
import { useI18n } from "~/i18n/react";
import { Card } from "~/ui/common/Card/Card";
import ExpandedNav from "~/ui/common/ExpandedNav/ExpandedNav";
import Footer from "~/ui/common/Footer/Footer";
import { Text } from "~/ui/common/Text/Text";
import WhatsNext from "~/ui/pages/IndexPage/WhatsNext";
import { faqVnosi } from "./Faq/faq";
import { FaqSeznam, SeznamVirov } from "./Faq/FaqSeznam";
import { viri } from "./Faq/viri";
import { zmote } from "./Faq/zmote";
import { ZmoteSeznam } from "./Faq/ZmoteSeznam";
import { Planer } from "./Planer/Planer";
import {
  lestvicaPuscice,
  lestvicaStavek,
  oprostitevPoLetih,
  pragoviBesedilo,
} from "./stopnje";

export function VlaganjePage() {
  const i18n = useI18n();
  const faq = useMemo(() => faqVnosi(i18n), [i18n]);
  const seznamZmot = useMemo(() => zmote(i18n), [i18n]);
  return (
    <div className="p-4 gap-4 flex flex-col">
      <ChartDecreaseIcon className="size-12 text-error mx-auto" />
      <ExpandedNav />
      <main className="container max-w-6xl mx-auto space-y-16 mt-8">
        <Uvod />
        <Planer />
        <NaKratko />
        <FaqSeznam vnosi={faq} />
        <ZmoteSeznam zmote={seznamZmot} />
        <VsiViri />
      </main>
      <WhatsNext />
      <Footer />
    </div>
  );
}

const izbire: { naslov: TextKey; besedilo: TextKey; href: string }[] = [
  {
    naslov: "etf.intro.choice.start.title",
    besedilo: "etf.intro.choice.start.text",
    href: "#kalkulator",
  },
  {
    naslov: "etf.intro.choice.selling.title",
    besedilo: "etf.intro.choice.selling.text",
    href: "#prodaja",
  },
  {
    naslov: "etf.intro.choice.income.title",
    besedilo: "etf.intro.choice.income.text",
    href: "#dividende-obresti",
  },
];

function Uvod() {
  const i18n = useI18n();
  const { t, fmt } = i18n;
  return (
    <header className="space-y-6 max-w-3xl mx-auto">
      <Text variant="h1" className="text-center">
        {t("etf.intro.title", { year: vlaganjeLeto })}
      </Text>
      <Text variant="bodyLarge" className="text-center">
        {t("etf.intro.lead", {
          scale: lestvicaStavek(i18n),
          rate: fmt.rate(dividendeStopnja),
          inrRate: fmt.rate(inr.stopnja),
          inrYears: inr.oprostitevPoLetih,
        })}
      </Text>
      <nav aria-labelledby="kaj-te-zanima" className="space-y-3">
        <h2 id="kaj-te-zanima" className="text-lg font-semibold">
          {t("etf.intro.choose")}
        </h2>
        <ul className="grid gap-3 sm:grid-cols-3">
          {izbire.map((izbira) => (
            <li key={izbira.href} className="flex">
              <a
                href={izbira.href}
                className="card bg-base-200 hover:bg-base-300 p-4 gap-1 w-full"
              >
                <span className="font-semibold">{t(izbira.naslov)}</span>
                <span className="text-sm">{t(izbira.besedilo)}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <Text variant="caption" as="p" className="text-center">
        {t("etf.intro.scope", { date: fmt.date(vlaganjePreverjeno) })}
      </Text>
    </header>
  );
}

function NaKratko() {
  const i18n = useI18n();
  const { t, fmt } = i18n;
  return (
    <section aria-labelledby="na-kratko">
      <h2 id="na-kratko" className="text-2xl font-semibold tracking-tight mb-4">
        {t("etf.summary.title")}
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <Dejstvo
          ikona={<Clock01Icon className="size-6 text-error" />}
          naslov={t("etf.summary.selling.title", { scale: lestvicaPuscice(i18n) })}
        >
          {t("etf.summary.selling.text", {
            thresholds: pragoviBesedilo(i18n),
            costs: fmt.rate(normiraniStroskiDelez),
          })}
        </Dejstvo>
        <Dejstvo
          ikona={<Coins01Icon className="size-6 text-amber-700 dark:text-amber-400" />}
          naslov={t("etf.summary.dividends.title", { rate: fmt.rate(dividendeStopnja) })}
        >
          {t("etf.summary.dividends.text", { usRate: fmt.rate(zdaDividendeKonvencija) })}
        </Dejstvo>
        <Dejstvo
          ikona={<BankIcon className="size-6 text-info" />}
          naslov={t("etf.summary.interest.title", { rate: fmt.rate(obrestiStopnja) })}
        >
          {t("etf.summary.interest.text", {
            amount: fmt.eurOrCents(obrestiDepozitiOprostitev),
          })}
        </Dejstvo>
        <Dejstvo
          ikona={<Calendar03Icon className="size-6 text-indigo-500" />}
          naslov={t("etf.summary.filing.title", {
            deadline: fmt.dayMonth(rokNapovedi.dan, rokNapovedi.mesec),
          })}
        >
          {t("etf.summary.filing.text", { years: oprostitevPoLetih })}
        </Dejstvo>
      </div>
    </section>
  );
}

function Dejstvo({
  ikona,
  naslov,
  children,
}: {
  ikona: ReactNode;
  naslov: string;
  children: ReactNode;
}) {
  return (
    <Card className="card-body gap-2 p-5">
      <p className="flex items-center gap-3 font-semibold">
        {ikona}
        {naslov}
      </p>
      <p className="text-sm opacity-80">{children}</p>
    </Card>
  );
}

function VsiViri() {
  const { t, fmt } = useI18n();
  // Več vnosov (npr. členi ZDoh-2) vodi na isti URL; vsak URL pokažemo enkrat,
  // s prvim naslovom (splošnim, npr. »Zakon o dohodnini (ZDoh-2) – PISRS«).
  const vsi = Object.values(viri).filter(
    (v, i, seznam) => seznam.findIndex((w) => w.url === v.url) === i
  );
  return (
    <section id="viri" className="space-y-2">
      <Text variant="h2" as="h2" className="text-2xl">
        {t("etf.sourcesSection.title")}
      </Text>
      <Text variant="bodySmall" className="opacity-80">
        {t("etf.sourcesSection.checked", { date: fmt.date(vlaganjePreverjeno) })}
      </Text>
      <Text variant="bodySmall" className="opacity-80">
        {t("etf.sourcesSection.disclaimer")}
      </Text>
      <SeznamVirov viri={vsi} brezNaslova />
    </section>
  );
}
