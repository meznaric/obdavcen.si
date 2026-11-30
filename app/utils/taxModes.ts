import { SharedInputs, YearSettings } from "~/constants/types";
import type { TextKey } from "~/i18n/i18n";
import { getNormiraniSPData } from "./taxCalculator/normiraniSp";
import { getSPData } from "./taxCalculator/sp";
import { AnalyzableData } from "./taxCalculator/types";
import { getDOONajvecjaPlacaData } from "./taxCalculator/dooNajvecjaPlaca";
import { getDOOMinimalnaPlacaData } from "./taxCalculator/dooMinimalnaPlaca";
import { getDOOPoljubnaPlacaData } from "./taxCalculator/dooPoljubnaPlaca";
import { getPopoldanskiSPData } from "./taxCalculator/popoldanskiSp";
import { getNormiraniPopoldanskiSPData } from "./taxCalculator/normiraniPopoldanskiSp";
import { getDOOObZaposlitviData } from "./taxCalculator/dooObZaposlitvi";
import { getTujiDelodajalecData } from "./taxCalculator/tujiDelodajalec";
import { getPodjemnaPogodbaData } from "./taxCalculator/podjemnaPogodba";
import { getSlovenskiDelodajalecData } from "./taxCalculator/slovenskiDelodajalec";

// Vsi kalkulatorji vrnejo tudi »Ostane ti« v evrih:
// prihodki − davki in prispevki − stroški
export type TaxModeResult = AnalyzableData & { cistiPrihodki: number };

// Besedila so ključi prevodov (app/i18n/locales), npr. t(mode.name)
export type TaxModeSettings = {
  // Ime oblike – enako v primerjavi, grafu in opisih
  name: TextKey;
  // Kratek opis v eni vrstici (»Kaj je to?«)
  about: TextKey;
  // Članek z razlago oblike (le v slovenščini)
  articlePath?: string;
  // Strategije d. o. o. so v primerjavi združene v eno vrstico
  group?: "DOO";
  // Ime strategije znotraj skupine (gumb za izbiro strategije)
  strategy?: TextKey;
  color: string;
  calculator: (
    sharedInputs: SharedInputs,
    currentSettings: YearSettings
  ) => TaxModeResult;
  getMaxRevenue?: (settings: YearSettings) => number;
};

const taxModes: Record<string, TaxModeSettings> = {
  SP: {
    name: "mode.SP",
    about: "mode.SP.about",
    articlePath: "/izplacilo/sp",
    color: "#f97316",
    calculator: getSPData,
  },
  NormiraniSP: {
    name: "mode.NormiraniSP",
    about: "mode.NormiraniSP.about",
    articlePath: "/izplacilo/normirani-sp",
    color: "#eab308",
    calculator: getNormiraniSPData,
    getMaxRevenue: (settings) => settings.normiranMaxRevenue,
  },
  DOONajvecjaPlaca: {
    name: "mode.DOONajvecjaPlaca",
    about: "mode.DOONajvecjaPlaca.about",
    articlePath: "/izplacilo/doo",
    group: "DOO",
    strategy: "mode.DOONajvecjaPlaca.strategy",
    color: "#22c55e",
    calculator: getDOONajvecjaPlacaData,
  },
  DOOMinimalnaPlaca: {
    name: "mode.DOOMinimalnaPlaca",
    about: "mode.DOOMinimalnaPlaca.about",
    articlePath: "/izplacilo/doo",
    group: "DOO",
    strategy: "mode.DOOMinimalnaPlaca.strategy",
    color: "#0d9488",
    calculator: getDOOMinimalnaPlacaData,
  },
  DOOPoljubnaPlaca: {
    name: "mode.DOOPoljubnaPlaca",
    about: "mode.DOOPoljubnaPlaca.about",
    articlePath: "/izplacilo/doo",
    group: "DOO",
    strategy: "mode.DOOPoljubnaPlaca.strategy",
    color: "#3d4998",
    calculator: getDOOPoljubnaPlacaData,
  },
  TujiDelodajalec: {
    name: "mode.TujiDelodajalec",
    about: "mode.TujiDelodajalec.about",
    color: "#6366f1",
    calculator: getTujiDelodajalecData,
  },
  SlovenskiDelodajalec: {
    name: "mode.SlovenskiDelodajalec",
    about: "mode.SlovenskiDelodajalec.about",
    color: "#0891b2",
    calculator: getSlovenskiDelodajalecData,
  },
  PodjemnaPogodba: {
    name: "mode.PodjemnaPogodba",
    about: "mode.PodjemnaPogodba.about",
    color: "#78716c",
    calculator: getPodjemnaPogodbaData,
  },
};

// Oblike, ki dohodek iz dejavnosti združujejo z obstoječo zaposlitvijo.
// Prikazane so v primerjavi za tiste z redno zaposlitvijo, ne pa v grafu, saj
// prikazujejo le dodatne davke ob plači in niso neposredno primerljive z
// oblikami, kjer je dejavnost edini vir dohodka.
export const zaposlitevTaxModes: Record<string, TaxModeSettings> = {
  PopoldanskiSP: {
    name: "mode.PopoldanskiSP",
    about: "mode.PopoldanskiSP.about",
    articlePath: "/izplacilo/popoldanski-sp",
    color: "#ec4899",
    calculator: getPopoldanskiSPData,
  },
  NormiraniPopoldanskiSP: {
    name: "mode.NormiraniPopoldanskiSP",
    about: "mode.NormiraniPopoldanskiSP.about",
    articlePath: "/izplacilo/popoldanski-sp",
    color: "#a855f7",
    calculator: getNormiraniPopoldanskiSPData,
    getMaxRevenue: (settings) => settings.normiranPopoldanskiMaxRevenue,
  },
  DOOObZaposlitvi: {
    name: "mode.DOOObZaposlitvi",
    about: "mode.DOOObZaposlitvi.about",
    articlePath: "/izplacilo/doo",
    color: "#0ea5e9",
    calculator: getDOOObZaposlitviData,
  },
};

export const allTaxModes = { ...taxModes, ...zaposlitevTaxModes };

export default taxModes;
