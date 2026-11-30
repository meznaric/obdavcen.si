/**
 * Per-language typography applied to messages at compile time, so catalogs can
 * be written with ordinary spaces. In Slovenian, the abbreviations "s. p." and
 * "d. o. o." and a number and its unit ("50 %", "140 €") never break across
 * lines.
 */
const rules: Record<string, [RegExp, string][]> = {
  sl: [
    [/\b([sS])\. p\./g, "$1. p."],
    [/\b([dD])\. o\. o\./g, "$1. o. o."],
    [/(\d) (%|€)/g, "$1 $2"],
  ],
};

export function applyTypography(locale: string, source: string): string {
  return (rules[locale] ?? []).reduce(
    (text, [pattern, replacement]) => text.replace(pattern, replacement),
    source
  );
}
