import type { MetaFunction } from "react-router";
import { Link } from "react-router";
import type { ReactNode } from "react";
import {
  ArrowLeft02Icon,
  CheckmarkCircle01Icon,
  NewsIcon,
  AlertCircleIcon,
} from "hugeicons-react";
import Footer from "~/ui/common/Footer/Footer";
import { LanguageSwitcher } from "~/ui/common/LanguageSwitcher/LanguageSwitcher";
import { settingsByYear } from "~/constants";
import type { IncomeTaxBrackets, MesecniZneski } from "~/constants/types";
import { defaultLocale, type Locale } from "~/i18n/config";
import { intlLocales } from "~/i18n/format";
import type { I18n } from "~/i18n/i18n";
import { T, useI18n } from "~/i18n/react";
import { getPopoldanskiPrispevki } from "~/utils/prispevki";
import { i18nFromMatches, pageSeo } from "~/utils/seo";

// Številke na strani so iz konstant obeh let, da se ujemajo s kalkulatorjem
const prej = settingsByYear[2025];
const zdaj = settingsByYear[2026];

export const meta: MetaFunction = ({ matches }) => {
  const i18n = i18nFromMatches(matches);
  return pageSeo(i18n, "news", {
    title: i18n.t("meta.news.title"),
    description: i18n.t("meta.news.description"),
  });
};

const zadnji = (zneski: MesecniZneski) => zneski[zneski.length - 1].znesek;

export default function Novosti() {
  const i18n = useI18n();
  const { t, fmt, href, locale } = i18n;
  // Članki in gov.si so le v slovenščini
  const slovenskaStran = locale === defaultLocale ? undefined : defaultLocale;

  const [normiranNizji, normiranVisji] = zdaj.normiranTaxBrackets;
  const normiranMeja = normiranNizji.maxNumber ?? 0;
  // Prihodki, pri katerih davčna osnova doseže mejo razreda: nad mejo
  // normiranih odhodkov so ti največji (80 % od 60.000 €)
  const normiranMejaPrihodkov =
    normiranMeja +
    (zdaj.normiranOdhodkiMaxPrihodki * zdaj.normiranSPAcceptedExpenses) / 100;
  const [odhodki1, odhodki2, odhodki3] = zdaj.normiranPopoldanskiOdhodki;
  const [popoldanskiNizji, popoldanskiVisji] =
    zdaj.normiranPopoldanskiTaxBrackets;

  return (
    <div className="p-4 gap-4 flex flex-col">
      <div className="flex justify-center gap-2">
        <Link to={href("home")} className="btn btn-sm btn-ghost gap-2">
          <ArrowLeft02Icon className="size-4" />
          {t("news.back")}
        </Link>
        <LanguageSwitcher />
      </div>

      <article className="prose mx-auto mt-8 max-md:max-w-full">
        <h1>{t("news.title")}</h1>
        <p className="lead">{t("news.lead")}</p>

        <div className="alert alert-success not-prose mb-4" role="alert">
          <NewsIcon className="w-6 h-6" />
          <div>
            <strong>{t("news.openSource.title")}</strong>
            <br />
            <span className="text-sm">
              <T
                id="news.openSource.body"
                tags={{
                  repo: (
                    <ZunanjaPovezava href="https://github.com/meznaric/obdavcen.si" />
                  ),
                }}
              />
            </span>
          </div>
        </div>

        <h2>{t("news.forms.title")}</h2>

        <Feature title={t("mode.TujiDelodajalec")}>
          {t("news.forms.foreignEmployer")}
        </Feature>

        <Feature title={t("mode.PodjemnaPogodba")}>
          {t("news.forms.contract", {
            deemedExpenses: fmt.rate(zdaj.pogodbaNormiraniStroski),
            base: fmt.rate(1 - zdaj.pogodbaNormiraniStroski),
            health: fmt.cents(zadnji(zdaj.samoplacniskiZZ)),
            longTermCare: fmt.cents(zadnji(zdaj.samoplacniskiDO)),
          })}
        </Feature>

        <h3>{t("news.withJob.title")}</h3>
        <p>
          <T
            id="news.withJob.body"
            values={{ question: t("inputs.employment.question") }}
            tags={{
              question: <Link to={`${href("home")}#zaposlitev`} />,
              article: (
                <Link to="/izplacilo/popoldanski-sp" hrefLang={slovenskaStran} />
              ),
            }}
          />
        </p>

        <Feature title={t("mode.PopoldanskiSP")}>
          {t("news.withJob.sideSp", {
            contributions: fmt.eur(getPopoldanskiPrispevki(zdaj).skupaj),
          })}
        </Feature>

        <Feature title={t("mode.NormiraniPopoldanskiSP")}>
          {t("news.withJob.flatRateSideSp", {
            deemed1: fmt.rate(odhodki1.percentage),
            limit1: fmt.eur(odhodki1.maxNumber ?? 0),
            deemed2: fmt.rate(odhodki2.percentage),
            limit2: fmt.eur(odhodki2.maxNumber ?? 0),
            deemed3: fmt.rate(odhodki3.percentage),
            lowRate: fmt.rate(popoldanskiNizji.percentage),
            threshold: fmt.eur(popoldanskiNizji.maxNumber ?? 0),
            highRate: fmt.rate(popoldanskiVisji.percentage),
            maxRevenue: fmt.eur(zdaj.normiranPopoldanskiMaxRevenue),
          })}
        </Feature>

        <Feature title={t("mode.DOOObZaposlitvi")}>
          {t("news.withJob.doo", {
            corporateTax: fmt.rate(zdaj.ddpoTaxRate),
            dividendTax: fmt.rate(zdaj.dividendsTaxRate),
            total: fmt.rate(
              1 - (1 - zdaj.ddpoTaxRate) * (1 - zdaj.dividendsTaxRate)
            ),
          })}
        </Feature>

        <h2>{t("news.features.title")}</h2>

        <blockquote>
          {t("news.features.hint", { moreSettings: t("inputs.moreSettings") })}
        </blockquote>

        <h3>{t("news.doo.title")}</h3>

        <Feature title={t("news.doo.status.title")}>
          {t("news.doo.status")}
        </Feature>

        <Feature title={t("term.meal")}>
          {t("news.doo.meal", { perDay: fmt.cents(zdaj.malicaDnevniZnesek) })}
        </Feature>

        <Feature title={t("news.doo.holiday.title")}>
          {t("news.doo.holiday", {
            amount: fmt.cents(zdaj.povprecnaPlacaDavcnoLeto),
          })}
        </Feature>

        <Feature title={t("news.doo.commute.title")}>
          {t("news.doo.commute")}
        </Feature>

        <Feature title={t("news.doo.christmas.title")}>
          {t("news.doo.christmas", {
            amount: fmt.cents(zdaj.minimalnaPlaca / 2),
          })}
        </Feature>

        <Feature title={t("term.performanceBonus")}>
          {t("news.doo.bonus")}
        </Feature>

        <h3>{t("news.sp.title")}</h3>

        <Feature title={t("news.sp.status.title")}>
          {t("news.sp.status")}
        </Feature>

        <Feature title={t("news.sp.reduced.title")}>
          {t("news.sp.reduced")}
        </Feature>

        <h3>{t("news.reliefs.title")}</h3>

        <Feature title={t("news.reliefs.children.title")}>
          {t("news.reliefs.children", {
            first: fmt.cents(zdaj.olajsavaZaOtroka[0]),
            fifth: fmt.cents(zdaj.olajsavaZaOtroka[4]),
          })}
        </Feature>

        <Feature title={t("news.reliefs.partner.title")}>
          {t("news.reliefs.partner", {
            amount: fmt.cents(zdaj.olajsavaZaDrugeClane),
          })}
        </Feature>

        <Feature title={t("news.reliefs.pdpz.title")}>
          {t("news.reliefs.pdpz", { max: fmt.cents(zdaj.pdpzMaxZnesek) })}
        </Feature>

        <hr />

        <div className="text-center not-prose">
          <Link to={href("home")} className="btn btn-lg">
            {t("news.openCalculator")}
          </Link>
        </div>

        <h2>{t("news.values.title")}</h2>

        <h3>{t("news.normirani.title")}</h3>
        <div
          className="alert alert-warning not-prose mb-4"
          role="alert"
        >
          <AlertCircleIcon className="w-6 h-6" />
          <div>
            <strong>{t("news.normirani.alert.title")}</strong>
            <br />
            <span className="text-sm">
              {t("news.normirani.alert.body", {
                lowRate: fmt.rate(normiranNizji.percentage),
                threshold: fmt.eur(normiranMeja),
                thresholdRevenue: fmt.eur(normiranMejaPrihodkov),
                highRate: fmt.rate(normiranVisji.percentage),
                maxRevenue: fmt.eur(zdaj.normiranMaxRevenue),
              })}
            </span>
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th></th>
              <th>{prej.year}</th>
              <th>{zdaj.year}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{t("news.normirani.rate")}</td>
              <td>{opisStopnje(i18n, prej.normiranTaxBrackets)}</td>
              <td>{opisStopnje(i18n, zdaj.normiranTaxBrackets)}</td>
            </tr>
            <tr>
              <td>{t("news.normirani.limit")}</td>
              <td>
                {t("news.normirani.limit.previousYear", {
                  amount: fmt.eur(prej.normiranMaxRevenue),
                })}
              </td>
              <td>
                {t("news.normirani.limit.twoYears", {
                  amount: fmt.eur(zdaj.normiranMaxRevenue),
                })}
              </td>
            </tr>
          </tbody>
        </table>

        <div
          className="alert alert-warning not-prose mb-4"
          role="alert"
        >
          <AlertCircleIcon className="w-6 h-6" />
          <div>
            <strong>{t("news.ziurs.title")}</strong>
            <br />
            <span className="text-sm">
              <T
                id="news.ziurs.body"
                tags={{
                  more: (
                    <ZunanjaPovezava
                      href="https://www.gov.si/novice/2026-10-16-ugotavljanje-davcne-osnove-z-normiranimi-odhodki-v-letu-2026-v-povezavi-z-interventnim-zakonom-ziurs/"
                      hrefLang={slovenskaStran}
                    />
                  ),
                }}
              />
            </span>
          </div>
        </div>

        <h3>{t("news.incomeTax.title")}</h3>
        <p>{t("news.incomeTax.lead")}</p>
        <table>
          <thead>
            <tr>
              <th>{t("news.incomeTax.rate")}</th>
              <th>{prej.year}</th>
              <th>{zdaj.year}</th>
            </tr>
          </thead>
          <tbody>
            {zdaj.incomeTaxBrackets.map((razred, i) => (
              <tr key={razred.percentage}>
                <td>{fmt.rate(razred.percentage)}</td>
                <td>{opisRazreda(i18n, prej.incomeTaxBrackets, i)}</td>
                <td>{opisRazreda(i18n, zdaj.incomeTaxBrackets, i)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <h3>{t("news.other.title")}</h3>
        <table>
          <thead>
            <tr>
              <th></th>
              <th>{prej.year}</th>
              <th>{zdaj.year}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{t("term.generalRelief")}</td>
              <td>{fmt.cents(prej.generalTaxRelief)}</td>
              <td>{fmt.cents(zdaj.generalTaxRelief)}</td>
            </tr>
            <tr>
              <td>{t("news.other.averageSalary")}</td>
              {[prej, zdaj].map((leto) => (
                <td key={leto.year}>
                  {t("news.other.averageSalary.value", {
                    amount: fmt.cents(leto.averageIncomeLastYear),
                    january: fmt.cents(leto.averageIncomeJanuar),
                  })}
                </td>
              ))}
            </tr>
            <tr>
              <td>{t("term.minimumWage")}</td>
              <td>{fmt.cents(prej.minimalnaPlaca)}</td>
              <td>{fmt.cents(zdaj.minimalnaPlaca)}</td>
            </tr>
            <tr>
              <td>{t("news.other.ozp")}</td>
              <td>{ozpMesecno(i18n, prej.zavarovanecOZP)}</td>
              <td>{ozpMesecno(i18n, zdaj.zavarovanecOZP)}</td>
            </tr>
            <tr>
              <td>{t("news.other.pdpzMax")}</td>
              <td>{fmt.cents(prej.pdpzMaxZnesek)}</td>
              <td>{fmt.cents(zdaj.pdpzMaxZnesek)}</td>
            </tr>
          </tbody>
        </table>

        <h3>{t("news.ltc.title")}</h3>
        <div
          className="alert alert-info not-prose mb-4"
          role="alert"
        >
          <NewsIcon className="w-6 h-6" />
          <div>
            <strong>{t("news.ltc.alert.title")}</strong>
            <br />
            <span className="text-sm">
              {t("news.ltc.alert.body", {
                employee: fmt.rate(zdaj.zavarovanecDOrate),
                employer: fmt.rate(zdaj.delodajalecDOrate),
                total: fmt.rate(zdaj.zavarovanecDOrate + zdaj.delodajalecDOrate),
              })}
            </span>
          </div>
        </div>

        <h3>{t("news.bonuses.title")}</h3>
        <table>
          <thead>
            <tr>
              <th></th>
              <th>{prej.year}</th>
              <th>{zdaj.year}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{t("news.bonuses.christmas")}</td>
              {[prej, zdaj].map((leto) => (
                <td key={leto.year}>
                  {leto.bozicnicaOprostPrispevkov
                    ? t("news.bonuses.christmas.exempt")
                    : t("news.bonuses.christmas.charged")}
                </td>
              ))}
            </tr>
            <tr>
              <td>{t("news.bonuses.bonus")}</td>
              {[prej, zdaj].map((leto) => (
                <td key={leto.year}>
                  {leto.bozicnicaLocenOdNagrade
                    ? t("news.bonuses.bonus.separate")
                    : t("news.bonuses.bonus.shared")}
                </td>
              ))}
            </tr>
          </tbody>
        </table>

        <hr />
      </article>

      <Footer />
    </div>
  );
}

// »Enotna 20 %« oziroma »20 % do 72.000 €, 35 % nad tem«
function opisStopnje({ t, fmt }: I18n, razredi: IncomeTaxBrackets) {
  const [nizji, visji] = razredi;
  if (!visji) {
    return t("news.normirani.rate.flat", { rate: fmt.rate(nizji.percentage) });
  }
  return t("news.normirani.rate.progressive", {
    lowRate: fmt.rate(nizji.percentage),
    threshold: fmt.eur(nizji.maxNumber ?? 0),
    highRate: fmt.rate(visji.percentage),
  });
}

// »do 9.721 €« oziroma »nad 82.346 €« za zadnji razred
function opisRazreda({ t, fmt }: I18n, razredi: IncomeTaxBrackets, i: number) {
  const meja = razredi[i]?.maxNumber;
  if (meja !== undefined) {
    return t("news.incomeTax.upTo", { amount: fmt.eur(meja) });
  }
  const prejsnja = razredi[i - 1]?.maxNumber ?? 0;
  return t("news.incomeTax.above", { amount: fmt.eur(prejsnja) });
}

// Prvi dan meseca: »1. 3.« v slovenščini, »1 March« v angleščini
const zacetekMeseca: Record<Locale, Intl.DateTimeFormatOptions> = {
  sl: { day: "numeric", month: "numeric" },
  en: { day: "numeric", month: "long" },
};

// »35,00 €, od 1. 3. 37,17 €«
function ozpMesecno({ t, fmt, locale }: I18n, zneski: MesecniZneski) {
  return zneski
    .map(({ odMeseca, znesek }, i) =>
      i === 0
        ? fmt.cents(znesek)
        : t("news.other.ozp.change", {
            date: new Date(2000, odMeseca - 1, 1).toLocaleDateString(
              intlLocales[locale],
              zacetekMeseca[locale]
            ),
            amount: fmt.cents(znesek),
          })
    )
    .join(", ");
}

// Zunanja povezava v novem zavihku; besedilo doda sporočilo prevoda
function ZunanjaPovezava({
  href,
  hrefLang,
  children,
}: {
  href: string;
  hrefLang?: string;
  children?: ReactNode;
}) {
  return (
    <a
      href={href}
      hrefLang={hrefLang}
      className="link"
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </a>
  );
}

function Feature({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-3 not-prose my-3">
      <CheckmarkCircle01Icon className="size-5 text-success shrink-0 mt-0.5" />
      <div>
        <p className="font-semibold text-sm">{title}</p>
        <p className="text-sm text-muted">{children}</p>
      </div>
    </div>
  );
}
