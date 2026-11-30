import { createFormatters } from "~/i18n/format";

// Slovenske oblike zapisa za strani, ki so le v slovenščini (članki, delnice
// in ETF). Prevedene strani uporabljajo `fmt` iz useI18n().
const sl = createFormatters("sl");

/** Znesek v celih evrih, npr. »49.826 €«. */
export const evri = sl.eur;

/** Znesek s centi, za mesečne zakonske zneske, npr. »37,17 €«. */
export const evriInCenti = sl.cents;

/** Delež prihodkov v celih odstotkih, npr. »83 %«. */
export const delez = sl.share;

/** Zakonska stopnja brez odvečnih ničel, npr. »20 %«, »15,5 %«, »0,53 %«. */
export const stopnja = sl.rate;

/** »10.174 € (17 %)« – znesek in njegov delež prihodkov. */
export const evriInDelez = sl.eurShare;

/**
 * Celi odstotki, ki se seštejejo v 100 (metoda največjih ostankov), da se
 * deleži v vrstici ne seštejejo v 99 ali 101 %.
 */
export function celiOdstotki(delezi: number[]): number[] {
  const odstotki = delezi.map((d) => Math.max(0, d) * 100);
  const vsota = odstotki.reduce((a, b) => a + b, 0);
  if (vsota <= 0) return odstotki.map(() => 0);
  const cilj = Math.round(vsota);
  const spodnji = odstotki.map(Math.floor);
  let manjka = cilj - spodnji.reduce((a, b) => a + b, 0);
  const poOstanku = odstotki
    .map((o, i) => ({ i, ostanek: o - Math.floor(o) }))
    .sort((a, b) => b.ostanek - a.ostanek);
  for (const { i } of poOstanku) {
    if (manjka <= 0) break;
    spodnji[i] += 1;
    manjka -= 1;
  }
  return spodnji;
}
