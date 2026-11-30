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

const dateFormats = new Map<string, Intl.DateTimeFormat>();
function dateFormat(locale: Locale, options: Intl.DateTimeFormatOptions) {
  const key = `${locale}|${JSON.stringify(options)}`;
  let format = dateFormats.get(key);
  if (!format) {
    format = new Intl.DateTimeFormat(intlLocales[locale], { ...options, timeZone: "UTC" });
    dateFormats.set(key, format);
  }
  return format;
}

// In a Slovenian sentence the month takes the genitive ("do 28. februarja");
// Intl only knows the nominative ("28. februar").
const slMonthsGenitive = [
  "januarja", "februarja", "marca", "aprila", "maja", "junija",
  "julija", "avgusta", "septembra", "oktobra", "novembra", "decembra",
];

const listFormats = new Map<Locale, Intl.ListFormat>();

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
  /** Cents only when the amount is not whole: "92 €", "13,80 €". */
  eurOrCents(value: number): string;
  number(value: number): string;
  /** A date given as "2026-11-18": "18. 11. 2026" (sl), "18 November 2026" (en). */
  date(iso: string): string;
  /** A day of the year, for use in a sentence: "28. februarja", "28 February". */
  dayMonth(day: number, month: number): string;
  /** "5, 10 in 15", "5, 10 and 15". */
  list(items: string[]): string;
}

export function createFormatters(locale: Locale): Formatters {
  const eur = (value: number) =>
    numberFormat(locale, euros(0)).format(withoutNegativeZero(value, 0));
  const share = (ratio: number) =>
    numberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(
      withoutNegativeZero(ratio, 2)
    );
  const cents = (value: number) =>
    numberFormat(locale, euros(2)).format(withoutNegativeZero(value, 2));
  return {
    eur,
    cents,
    share,
    rate: (ratio) =>
      numberFormat(locale, { style: "percent", maximumFractionDigits: 2 }).format(
        ratio
      ),
    eurShare: (value, total) =>
      total > 0 ? `${eur(value)} (${share(value / total)})` : eur(value),
    eurOrCents: (value) =>
      Number.isInteger(withoutNegativeZero(value, 2)) ? eur(value) : cents(value),
    number: (value) => formatNumber(locale, value),
    date: (iso) =>
      dateFormat(
        locale,
        locale === "sl"
          ? { day: "numeric", month: "numeric", year: "numeric" }
          : { day: "numeric", month: "long", year: "numeric" }
      ).format(new Date(`${iso}T00:00:00Z`)),
    dayMonth: (day, month) =>
      locale === "sl"
        ? `${day}. ${slMonthsGenitive[month - 1]}`
        : dateFormat(locale, { day: "numeric", month: "long" }).format(
            new Date(Date.UTC(2000, month - 1, day))
          ),
    list: (items) => {
      let format = listFormats.get(locale);
      if (!format) {
        format = new Intl.ListFormat(intlLocales[locale], { type: "conjunction" });
        listFormats.set(locale, format);
      }
      return format.format(items);
    },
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
