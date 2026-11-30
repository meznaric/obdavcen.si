import type { SharedInputs, YearSettings } from "~/constants/types";
import type { I18n } from "~/i18n/i18n";
import { getDelodajalecRate } from "./prispevki";

/*
  Opozorila in pogoji za posamezne oblike v primerjavi.

  - izkljuceno: oblika pri teh prihodkih ne pride v poštev; ni razvrščena
    (enako kot v grafu, ki jo nad mejo izpusti)
  - opozorilo:  razvrščena, a z omejitvijo, ki jo moraš poznati
  - pogoj:      razvrščena, velja le v določenem položaju
  - namig:      nasvet, viden le v podrobnem izračunu
*/
export type NoteLevel = "izkljuceno" | "opozorilo" | "pogoj" | "namig";

export interface Note {
  level: NoteLevel;
  // Kratka oznaka v vrstici (2–5 besed)
  kratko?: string;
  // Celotno besedilo v podrobnem izračunu
  besedilo: string;
  // Del povedi za povzetek, npr. »je primerna le za občasno delo«
  povzetek?: string;
  // Gumb, ki spremeni ustrezno nastavitev
  akcija?: NoteAkcija;
}

export type NoteAkcija =
  | "prvoLetoSP"
  | "brezZnizanjaSP"
  | "imamZaposlitev"
  | "vnesiPlaco"
  | "brezZaposlitve";

// Polja rezultatov kalkulatorjev, ki jih pravila potrebujejo
export interface Rezultat {
  expenses?: number;
  dividendsNet?: number;
  dobicek?: number;
}

const DOO_STRATEGIJE = [
  "DOOMinimalnaPlaca",
  "DOONajvecjaPlaca",
  "DOOPoljubnaPlaca",
];

export function getNotes(
  modeId: string,
  rezultat: Rezultat,
  sharedInputs: SharedInputs,
  settings: YearSettings,
  { t, fmt }: I18n
): Note[] {
  const notes: Note[] = [];
  const { revenue, expenses } = sharedInputs;

  if (modeId === "NormiraniSP") {
    if (revenue > settings.normiranMaxRevenue) {
      const limit = fmt.eur(settings.normiranMaxRevenue);
      notes.push({
        level: "izkljuceno",
        kratko: t("note.overLimit.short", { limit }),
        besedilo: t("note.normirani.overLimit", { limit }),
      });
    }
    if (rezultat.expenses !== undefined && expenses > rezultat.expenses) {
      notes.push({
        level: "namig",
        besedilo: t("note.normirani.expensesHigher", {
          expenses: fmt.eur(expenses),
          deemed: fmt.eur(rezultat.expenses),
        }),
      });
    }
  }

  if (modeId === "NormiraniSP" || modeId === "SP") {
    const znizanje = settings.spZnizaniPrispevki ?? "brez";
    notes.push(
      znizanje === "brez"
        ? {
            level: "namig",
            besedilo: t("note.sp.firstYear"),
            akcija: "prvoLetoSP",
          }
        : {
            level: "namig",
            besedilo:
              znizanje === "prvo"
                ? t("note.sp.reducedFirst")
                : t("note.sp.reducedSecond"),
            akcija: "brezZnizanjaSP",
          }
    );
  }

  if (DOO_STRATEGIJE.includes(modeId)) {
    const izguba = -(rezultat.dividendsNet ?? 0);
    if (izguba >= 1) {
      notes.push(
        modeId === "DOOPoljubnaPlaca"
          ? {
              level: "opozorilo",
              kratko: t("note.loss.short"),
              besedilo: t("note.doo.lossAtSalary", { loss: fmt.eur(izguba) }),
              povzetek: t("note.doo.lossAtSalary.summary"),
            }
          : {
              level: "opozorilo",
              kratko: t("note.doo.belowMinimum.short"),
              besedilo: t("note.doo.belowMinimum", { loss: fmt.eur(izguba) }),
              povzetek: t("note.doo.belowMinimum.summary"),
            }
      );
    }
    const letnaMinimalnaPlaca = settings.minimalnaPlaca * 12;
    if (
      modeId === "DOOPoljubnaPlaca" &&
      settings.dooDruzbenikPoslovodja !== true &&
      sharedInputs.salaryGross1 > 0 &&
      sharedInputs.salaryGross1 < letnaMinimalnaPlaca
    ) {
      notes.push({
        level: "opozorilo",
        kratko: t("note.belowMinimumWage.short"),
        besedilo: t("note.doo.salaryBelowMinimum", {
          amount: fmt.eur(letnaMinimalnaPlaca),
        }),
        povzetek: t("note.doo.salaryBelowMinimum.summary"),
      });
    }
  }

  if (modeId === "SlovenskiDelodajalec") {
    // Pri najmanjšem strošku delodajalca (minimalna plača) je »izguba«
    // znesek, ki manjka do tega stroška
    const manjka = -(rezultat.dividendsNet ?? 0);
    notes.push(
      manjka >= 1
        ? {
            level: "izkljuceno",
            kratko: t("note.belowMinimumWage.short"),
            besedilo: t("note.slovenianEmployer.belowMinimum", {
              cost: fmt.eur(revenue + manjka),
            }),
          }
        : {
            level: "pogoj",
            kratko: t("note.slovenianEmployer.short"),
            besedilo: t("note.slovenianEmployer", {
              rate: fmt.rate(getDelodajalecRate(settings)),
            }),
            povzetek: t("note.slovenianEmployer.summary"),
          }
    );
  }

  if (modeId === "PodjemnaPogodba") {
    notes.push({
      level: "opozorilo",
      kratko: t("note.contract.short"),
      besedilo: t("note.contract"),
      povzetek: t("note.contract.summary"),
    });
  }

  if (modeId === "TujiDelodajalec") {
    notes.push({
      level: "pogoj",
      kratko: t("note.foreignEmployer.short"),
      besedilo: t("note.foreignEmployer"),
      povzetek: t("note.foreignEmployer.summary"),
    });
  }

  if (
    modeId === "NormiraniPopoldanskiSP" &&
    revenue > settings.normiranPopoldanskiMaxRevenue
  ) {
    const limit = fmt.eur(settings.normiranPopoldanskiMaxRevenue);
    notes.push({
      level: "izkljuceno",
      kratko: t("note.overLimit.short", { limit }),
      besedilo: t("note.normiraniPopoldanski.overLimit", { limit }),
    });
  }

  if (modeId === "DOOObZaposlitvi" && (rezultat.dobicek ?? 0) < 0) {
    notes.push({
      level: "opozorilo",
      kratko: t("note.loss.short"),
      besedilo: t("note.dooAlongsideJob.loss", {
        loss: fmt.eur(-(rezultat.dobicek ?? 0)),
      }),
      povzetek: t("note.dooAlongsideJob.loss.summary"),
    });
  }

  return notes;
}

// Oblika brez omejitev: nima opozorila, pogoja ali izključitve
export function brezOmejitev(notes: Note[]) {
  return notes.every((note) => note.level === "namig");
}

// Oblike, ki primerjajo dodatne prihodke ob redni zaposlitvi
const OBLIKE_OB_ZAPOSLITVI = [
  "PopoldanskiSP",
  "NormiraniPopoldanskiSP",
  "DOOObZaposlitvi",
];

// Zakaj oblika ob redni zaposlitvi ne pride v poštev; oblike z različico ob
// zaposlitvi napotijo na njeno vrstico
function zakajBrezZaposlitve(skupina: string, { t }: I18n) {
  switch (skupina) {
    case "SP":
      return t("note.withoutJob.sp", { row: t("mode.PopoldanskiSP") });
    case "NormiraniSP":
      return t("note.withoutJob.sp", { row: t("mode.NormiraniPopoldanskiSP") });
    case "DOO":
      return t("note.withoutJob.doo", { row: t("mode.DOOObZaposlitvi") });
    case "TujiDelodajalec":
      return t("note.withoutJob.foreignEmployer");
    case "SlovenskiDelodajalec":
      return t("note.withoutJob.slovenianEmployer");
    case "PodjemnaPogodba":
      return t("note.withoutJob.contract");
    default:
      return t("note.withoutJob.other");
  }
}

/*
  Ali oblika pride v poštev glede na odgovor »Že imaš redno zaposlitev?«.
  Oblike ob zaposlitvi primerjajo dodatne prihodke ob plači, ostale pa
  prihodke kot edini dohodek, zato se skupini med seboj izključujeta.
  Vrne izključitev z gumbom, ki odgovor spremeni, ali undefined.
*/
export function getPogojZaposlitve(
  modeId: string,
  { imaZaposlitev, imaPlaco }: { imaZaposlitev: boolean; imaPlaco: boolean },
  i18n: I18n
): Note | undefined {
  const { t } = i18n;
  const obZaposlitvi = OBLIKE_OB_ZAPOSLITVI.includes(modeId);
  if (obZaposlitvi && !imaZaposlitev) {
    return {
      level: "izkljuceno",
      kratko: t("note.needsJob.short"),
      besedilo:
        modeId === "DOOObZaposlitvi"
          ? t("note.needsJob.doo")
          : t("note.needsJob.sp"),
      akcija: "imamZaposlitev",
    };
  }
  if (obZaposlitvi && !imaPlaco) {
    return {
      level: "izkljuceno",
      kratko: t("note.needsSalary.short"),
      besedilo: t("note.needsSalary"),
      akcija: "vnesiPlaco",
    };
  }
  if (!obZaposlitvi && imaZaposlitev) {
    const skupina = DOO_STRATEGIJE.includes(modeId) ? "DOO" : modeId;
    return {
      level: "izkljuceno",
      kratko: t("note.withoutJob.short"),
      besedilo: zakajBrezZaposlitve(skupina, i18n),
      akcija: "brezZaposlitve",
    };
  }
  return undefined;
}
