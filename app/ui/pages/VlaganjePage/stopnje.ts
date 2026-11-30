import { dobicekIzKapitalaStopnje } from "~/constants/2026/vlaganje";
import type { I18n } from "~/i18n/i18n";

// Besedila o stopnjah za dobiček iz kapitala, sestavljena iz konstant, da se
// ob spremembi zakona spremenijo povsod hkrati.

const st = dobicekIzKapitalaStopnje;

/** Leta, po katerih se stopnja zniža, npr. [5, 10, 15]. */
export const pragoviLet = st.filter((s) => s.odLet > 0).map((s) => s.odLet);

/** Leta, po katerih dobiček ni več obdavčen (15). */
export const oprostitevPoLetih = st[st.length - 1].odLet;

/** "5, 10 in 15" */
export function pragoviBesedilo({ fmt }: I18n) {
  return fmt.list(pragoviLet.map(String));
}

/** "25 % → 20 % → 15 % → 0 %" */
export function lestvicaPuscice({ fmt }: I18n) {
  return st.map((s) => fmt.rate(s.stopnja)).join(" → ");
}

/** "25 %, po 5 letih imetništva 20 %, po 10 letih 15 %, po 15 letih nič" */
export function lestvicaStavek({ t, fmt }: I18n) {
  return st
    .map((s, i) => {
      const rate = s.stopnja === 0 ? t("etf.intro.scale.zero") : fmt.rate(s.stopnja);
      if (i === 0) return rate;
      return i === 1
        ? t("etf.intro.scale.afterHeld", { years: s.odLet, rate })
        : t("etf.intro.scale.after", { years: s.odLet, rate });
    })
    .join(", ");
}

/** "25 % → 20 % po 5 → 15 % po 10 → 0 % po 15" (v stavku sledi »letih«) */
export function lestvicaPoLetih({ t, fmt }: I18n) {
  return st
    .map((s, i) =>
      i === 0
        ? fmt.rate(s.stopnja)
        : t("etf.myths.scaleStep", { rate: fmt.rate(s.stopnja), years: s.odLet })
    )
    .join(" → ");
}
