import type { YearSettings } from "../types";

// ZIURS – Zakon o interventnih ukrepih za razvoj Slovenije. Državni zbor ga je
// sprejel 11. 5. 2026, o njegovi uveljavitvi odloča zakonodajni referendum
// 6. 12. 2026. Kalkulator ga upošteva le, če uporabnik vklopi stikalo »Z
// predlaganim zakonom ZIURS«.
//
// Členi spodaj so iz predloga zakona (EPA 15-X, vložen 10. 4. 2026); povzetki
// sprejetega besedila (IUS-INFO in SPOT, maj 2026) navajajo enake zneske in
// datume.
// Predlog: https://imss.dz-rs.si/IMiS/ImisAdmin.nsf/ImisnetAgent?OpenAgent&2&DZ-MSS-01/e94cd6ab6f6148006a132ca811cfdd4d9a36da86719b3f46990974f28cdd3cf8
// Referendum: https://www.dvk-rs.si/volitve-in-referendumi/referendumi/volitve-referenduma/zakonodajni-referendum-o-ziurs/
// FURS o normirancih v letu 2026: https://www.gov.si/novice/2026-10-16-ugotavljanje-davcne-osnove-z-normiranimi-odhodki-v-letu-2026-v-povezavi-z-interventnim-zakonom-ziurs/

// Po zakonu bi za leto 2026 nova pravila za normirance veljala za vse leto
// (46. in 47. člen ZIURS), spremembe prispevkov pa od 1. 7. 2026 (48., 50. in
// 51. člen). Kalkulator tudi sicer prikazuje ustaljeno leto (enaki prihodki iz
// leta v leto, prispevki iz lanskega dobička), zato tu vse spremembe veljajo
// vse leto. Prehod v letu 2026 je pojasnjen ob stikalu.
const odMeseca = 1;

export const ziurs = {
  // 3. člen ZIURS (59. člen ZDoh-2): zavarovani za polni delovni čas vsaj pet
  // mesecev. Odstotki veljajo za del prihodkov v posameznem pasu.
  normiranOdhodki: [
    { percentage: 0.8, maxNumber: 100000 },
    { percentage: 0.7, maxNumber: 120000 },
    { percentage: 0.4, maxNumber: 150000 },
    { percentage: 0 },
  ],
  // 8. in 9. člen ZIURS črtata 6. in 7. člen ZPZR (35 % nad 72.000 €
  // osnove), zato ostane enotna stopnja 20 %.
  normiranTaxBrackets: [{ percentage: 0.2 }],
  // 2. člen ZIURS (48. člen ZDoh-2): vstop, če prihodki preteklega leta ne
  // presegajo 150.000 €; izstop, če jih povprečje dveh let preseže.
  normiranMaxRevenue: 150000,

  // Ostali normiranci, tudi popoldanski s. p. (drugi odstavek 59. člena)
  normiranPopoldanskiOdhodki: [
    { percentage: 0.8, maxNumber: 50000 },
    { percentage: 0.7, maxNumber: 70000 },
    { percentage: 0 },
  ],
  normiranPopoldanskiTaxBrackets: [{ percentage: 0.2 }],
  normiranPopoldanskiMaxRevenue: 70000,

  // 22. člen ZIURS (55. člen ZDOsk-1): kdor dejavnost opravlja kot
  // postranski poklic, ne plača prispevka za dolgotrajno oskrbo.
  popoldanskiDO: [{ odMeseca, znesek: 0 }],

  // 14. člen ZIURS (nov 6.a člen ZPSV): najvišja osnova za vse prispevke vseh
  // zavezancev je 7.500 € na mesec.
  najvisjaOsnovaPrispevkov: { odMeseca, znesek: 7500 },

  // 21. člen ZIURS (nov 145.a člen ZPIZ-2): samozaposleni z letnimi prihodki
  // do letne minimalne plače plačujejo prispevke od 45 % minimalne plače.
  znizanaOsnovaSamozaposleni: { odMeseca, delezMinimalnePlace: 0.45 },
} satisfies Partial<YearSettings>;

/** Nastavitve, kot bi veljale, če bi bil ZIURS potrjen. */
export function uporabiZiurs(settings: YearSettings): YearSettings {
  return { ...settings, ...ziurs };
}
