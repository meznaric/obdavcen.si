import type { Locale } from "./config";

/**
 * BCP 47 tags used for number formatting. English uses Irish English, a
 * eurozone English locale: amounts read "€1,234", percentages "22%".
 */
export const intlLocales: Record<Locale, string> = {
  sl: "sl-SI",
  en: "en-IE",
};

// Intl formatters are expensive to construct and the chart formats thousands
// of values, so each one is built once per locale and options.
const numberFormats = new Map<string, Intl.NumberFormat>();
function numberFormat(locale: Locale, options: Intl.NumberFormatOptions) {
  const key = `${locale}|${JSON.stringify(options)}`;
  let format = numberFormats.get(key);
  if (!format) {
    format = new Intl.NumberFormat(intlLocales[locale], options);
    numberFormats.set(key, format);
  }
  return format;
}

const pluralRules = new Map<Locale, Intl.PluralRules>();
export function pluralCategory(locale: Locale, count: number) {
  let rules = pluralRules.get(locale);
  if (!rules) {
    rules = new Intl.PluralRules(intlLocales[locale]);
    pluralRules.set(locale, rules);
  }
  return rules.select(count);
}

export function formatNumber(locale: Locale, value: number) {
  return numberFormat(locale, {}).format(value);
}

// Rounds to the shown precision and avoids printing "−0 €"
function withoutNegativeZero(value: number, fractionDigits: number) {
  const factor = 10 ** fractionDigits;
  const rounded = Math.round(value * factor) / factor;
  return rounded === 0 ? 0 : rounded;
}

// sl-SI does not group four-digit numbers by default (9721 €); the site
// always does (9.721 €), and so does English.
const euros = (fractionDigits: number): Intl.NumberFormatOptions => ({
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: fractionDigits,
  maximumFractionDigits: fractionDigits,
  useGrouping: "always",
});

export interface Formatters {
  /** Whole euros: "49.826 €" (sl), "€49,826" (en). */
  eur(value: number): string;
  /** Euros and cents, for monthly statutory amounts: "37,17 €", "€37.17". */
  cents(value: number): string;
  /** Share in whole percent: "83 %", "83%". */
  share(ratio: number): string;
  /** Statutory rate without trailing zeros: "20 %", "15,5 %", "0,53 %". */
  rate(ratio: number): string;
  /** An amount and its share of a total: "10.174 € (17 %)". */
  eurShare(value: number, total: number): string;
  number(value: number): string;
}

export function createFormatters(locale: Locale): Formatters {
  const eur = (value: number) =>
    numberFormat(locale, euros(0)).format(withoutNegativeZero(value, 0));
  const share = (ratio: number) =>
    numberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(
      withoutNegativeZero(ratio, 2)
    );
  return {
    eur,
    cents: (value) =>
      numberFormat(locale, euros(2)).format(withoutNegativeZero(value, 2)),
    share,
    rate: (ratio) =>
      numberFormat(locale, { style: "percent", maximumFractionDigits: 2 }).format(
        ratio
      ),
    eurShare: (value, total) =>
      total > 0 ? `${eur(value)} (${share(value / total)})` : eur(value),
    number: (value) => formatNumber(locale, value),
  };
}

/**
 * Reads an amount typed or pasted in any common notation: "65.000,50 €",
 * "€65,000.50", "65000.5", "65 000". A final separator followed by one or two
 * digits is the decimal point; every other separator groups thousands.
 * Returns undefined when the text holds no digits.
 */
export function parseAmount(text: string): number | undefined {
  const compact = text.replace(/[^\d.,]/g, "");
  if (!/\d/.test(compact)) return undefined;
  const decimal = compact.match(/^(.*?)[.,](\d{1,2})$/);
  const whole = (decimal ? decimal[1] : compact).replace(/[.,]/g, "");
  return Number(whole || "0") + (decimal ? Number(`0.${decimal[2]}`) : 0);
}
