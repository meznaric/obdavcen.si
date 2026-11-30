import {
  Alert01Icon,
  ChartDecreaseIcon,
  ChartIncreaseIcon,
  CoinsEuroIcon,
  SaveMoneyEuroIcon,
} from "hugeicons-react";
import {
  dividendeStopnja,
  dobicekIzKapitalaStopnje,
  inr as inrLimiti,
  normiraniStroskiDelez,
  vlaganjePreverjeno,
} from "~/constants/2026/vlaganje";
import {
  TreeBreakdown,
  type TreeItem,
} from "~/ui/common/TreeBreakdown/TreeBreakdown";
import {
  delezDavkovVDonosu,
  type RezultatInr,
  type RezultatRacuna,
} from "~/utils/vlaganje";
import type { ReactNode } from "react";
import { defaultLocale } from "~/i18n/config";
import type { I18n } from "~/i18n/i18n";
import { T, useI18n } from "~/i18n/react";
import { ZunanjaPovezava } from "../Faq/gradniki";
import { viri } from "../Faq/viri";

const ikona = "w-5 h-5";
// Pod to razliko (v evrih) rečemo, da ti na obeh računih ostane približno enako.
const ENAKO_POD = 10;

/** "imetništvo manj kot 5 let", "imetništvo 5–10 let", … za stopnjo iz lestvice. */
function obdobjeZaStopnjo(stopnja: number, { t }: I18n) {
  const i = dobicekIzKapitalaStopnje.findIndex((s) => s.stopnja === stopnja);
  if (i < 0) return "";
  const od = dobicekIzKapitalaStopnje[i].odLet;
  const naslednji = dobicekIzKapitalaStopnje[i + 1]?.odLet;
  if (od === 0) return t("etf.planner.period.under", { years: naslednji });
  return naslednji
    ? t("etf.planner.period.range", { from: od, to: naslednji })
    : t("etf.planner.period.atLeast", { years: od });
}

function nicli<T>(seznam: (T | false | null | undefined)[]): T[] {
  return seznam.filter(Boolean) as T[];
}

/** Delež donosa, ki ga pojedo davki, na eno decimalko: "17,8 %". */
const delezDonosa = ({ fmt }: I18n, delez: number) =>
  fmt.rate(Math.round(delez * 1000) / 1000);

/** "Davki (17,8 % donosa)" */
function davkiOznaka(r: Parameters<typeof delezDavkovVDonosu>[0], i18n: I18n) {
  return i18n.t("etf.planner.tree.taxes", {
    share: delezDonosa(i18n, delezDavkovVDonosu(r)),
  });
}

function navadenItems(r: RezultatRacuna, i18n: I18n): TreeItem[] {
  const { t, fmt } = i18n;
  const p = r.davekObProdaji;
  const ns = fmt.rate(normiraniStroskiDelez);
  const oprostitevLet =
    dobicekIzKapitalaStopnje[dobicekIzKapitalaStopnje.length - 1].odLet;
  return [
    {
      label: t("etf.planner.ordinary.title"),
      description: t("etf.planner.ordinary.about"),
    },
    {
      label: t("etf.planner.invested"),
      value: fmt.eur(r.vlozeno),
      icon: <CoinsEuroIcon className={ikona} />,
      color: "blue",
    },
    {
      label: t("etf.planner.valueAtSale"),
      value: fmt.eur(r.vrednost),
      icon: <ChartIncreaseIcon className={ikona} />,
      color: "indigo",
    },
    {
      label: davkiOznaka(r, i18n),
      value: fmt.eur(r.skupajDavki),
      icon: <ChartDecreaseIcon className={ikona} />,
      color: "red",
      children: nicli<TreeItem>([
        ...p.poStopnjah.map((s) => ({
          label: t("etf.planner.capitalGains", { rate: fmt.rate(s.stopnja) }),
          tooltip: t("etf.planner.tree.rateTooltip", {
            period: obdobjeZaStopnjo(s.stopnja, i18n),
            base: fmt.eur(s.davcnaOsnova),
          }),
          value: fmt.eur(s.davek),
          color: "red" as const,
        })),
        p.oproscenDobicek > 0 && {
          label: t("etf.planner.exempt"),
          tooltip: t("etf.planner.exempt.tooltip", {
            years: oprostitevLet,
            gain: fmt.eur(p.oproscenDobicek),
          }),
          value: fmt.eur(0),
          color: "green",
        },
        p.normiraniStroski > 0 && {
          label: t("etf.planner.standardCosts", { costs: ns }),
          tooltip: t("etf.planner.standardCosts.tooltip"),
          value: `−${fmt.eur(p.normiraniStroski)}`,
          color: "gray",
        },
        r.davekNaDividende > 0 && {
          label: t("etf.planner.dividendTax"),
          tooltip: t("etf.planner.dividendTax.tooltip", {
            rate: fmt.rate(dividendeStopnja),
          }),
          value: fmt.eur(r.davekNaDividende),
          color: "red",
        },
      ]),
    },
    {
      label: t("term.youKeep"),
      value: fmt.eur(r.neto),
      icon: <SaveMoneyEuroIcon className={ikona} />,
      color: "green",
    },
  ];
}

function inrItems(r: RezultatInr, i18n: I18n): TreeItem[] {
  const { t, fmt } = i18n;
  const vrednost = r.vrednostInr + (r.presezek?.vrednost ?? 0);
  return [
    {
      label: t("etf.planner.inr.title"),
      description: r.oproscen
        ? t("etf.planner.inr.about.exempt", { years: inrLimiti.oprostitevPoLetih })
        : t("etf.planner.inr.about.taxed", { rate: fmt.rate(inrLimiti.stopnja) }),
    },
    {
      label: t("etf.planner.invested"),
      tooltip: r.presezek
        ? t("etf.planner.inr.overLimit", { amount: fmt.eur(r.presezek.vlozeno) })
        : undefined,
      value: fmt.eur(r.vlozeno),
      icon: <CoinsEuroIcon className={ikona} />,
      color: "blue",
    },
    {
      label: t("etf.planner.inr.valueAtWithdrawal"),
      value: fmt.eur(vrednost),
      icon: <ChartIncreaseIcon className={ikona} />,
      color: "indigo",
    },
    {
      label: davkiOznaka(r, i18n),
      value: fmt.eur(r.skupajDavki),
      icon: <ChartDecreaseIcon className={ikona} />,
      color: "red",
      children: nicli<TreeItem>([
        {
          label: r.oproscen
            ? t("etf.planner.inr.exemptLabel")
            : t("etf.planner.inr.taxLabel", { rate: fmt.rate(inrLimiti.stopnja) }),
          tooltip: r.oproscen
            ? t("etf.planner.inr.exemptTooltip", {
                years: inrLimiti.oprostitevPoLetih,
                gain: fmt.eur(r.donosInr),
              })
            : t("etf.planner.inr.taxTooltip", { gain: fmt.eur(r.donosInr) }),
          value: fmt.eur(r.davekInr),
          color: r.oproscen ? "green" : "red",
        },
        r.presezek && {
          label: t("etf.planner.inr.excess"),
          tooltip: t("etf.planner.inr.excess.tooltip"),
          value: fmt.eur(r.presezek.skupajDavki),
          color: "red",
        },
      ]),
    },
    {
      label: t("term.youKeep"),
      value: fmt.eur(r.neto),
      icon: <SaveMoneyEuroIcon className={ikona} />,
      color: "green",
    },
  ];
}

function sodba(razlika: number, leta: number, { t, fmt }: I18n) {
  if (razlika >= ENAKO_POD)
    return t("etf.planner.verdict.inr", { years: leta, amount: fmt.eur(razlika) });
  if (razlika <= -ENAKO_POD)
    return t("etf.planner.verdict.ordinary", {
      years: leta,
      amount: fmt.eur(-razlika),
    });
  return t("etf.planner.verdict.same", { years: leta });
}

export function PlanerRezultat({
  navaden,
  inr,
  leta,
}: {
  navaden: RezultatRacuna;
  inr: RezultatInr;
  leta: number;
}) {
  const i18n = useI18n();
  const { t, fmt } = i18n;
  return (
    <div className="space-y-4">
      <div className="text-center space-y-1">
        <p className="text-lg font-semibold">
          {sodba(inr.neto - navaden.neto, leta, i18n)}
        </p>
        <p className="text-sm">
          <T
            id="etf.planner.result.kept"
            values={{ ordinary: fmt.eur(navaden.neto), inr: fmt.eur(inr.neto) }}
            tags={{ b: <strong /> }}
          />
        </p>
        <p className="text-sm opacity-80">{t("etf.planner.noFees")}</p>
      </div>

      {inr.presezek && (
        <div className="alert alert-warning text-sm" role="status">
          <Alert01Icon className="w-5 h-5" />
          <span>
            {t("etf.planner.result.overLimit", {
              firstYear: fmt.eur(inrLimiti.prvoLetoLimit),
              yearly: fmt.eur(inrLimiti.letniLimit),
              total: fmt.eur(inrLimiti.skupniLimit),
              excess: fmt.eur(inr.presezek.vlozeno),
            })}
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
        <div className="bg-gray-900 rounded-lg">
          <TreeBreakdown items={navadenItems(navaden, i18n)} />
        </div>
        <div className="bg-gray-900 rounded-lg">
          <TreeBreakdown items={inrItems(inr, i18n)} />
        </div>
      </div>

      <PolegDavka />
    </div>
  );
}

/** Povezava na razdelek te strani. Besedilo doda <T>. */
function Sidro({ href, children }: { href: string; children?: ReactNode }) {
  return (
    <a href={href} className="link">
      {children}
    </a>
  );
}

function PolegDavka() {
  const { t, fmt, locale } = useI18n();
  const limiti = {
    firstYear: fmt.eur(inrLimiti.prvoLetoLimit),
    yearly: fmt.eur(inrLimiti.letniLimit),
    total: fmt.eur(inrLimiti.skupniLimit),
  };
  return (
    <div className="text-sm space-y-2">
      <p className="font-semibold">{t("etf.planner.beyondTax.title")}</p>
      <ul className="list-disc pl-5 space-y-1">
        <li>
          <T
            id="etf.planner.beyondTax.register"
            values={{ date: fmt.date(vlaganjePreverjeno) }}
            tags={{
              // Register je le v slovenščini; besedilo povezave doda <T>
              link: (
                <ZunanjaPovezava
                  href={viri.inrRegister.url}
                  hrefLang={locale === defaultLocale ? undefined : defaultLocale}
                />
              ),
            }}
          />
        </li>
        <li>{t("etf.planner.beyondTax.limits", limiti)}</li>
        <li>{t("etf.planner.beyondTax.filing")}</li>
        <li>
          <T
            id="etf.planner.beyondTax.fees"
            tags={{ link: <Sidro href="#inr" /> }}
          />
        </li>
      </ul>
    </div>
  );
}
