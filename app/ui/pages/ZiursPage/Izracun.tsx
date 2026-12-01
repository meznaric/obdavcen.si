import { AnimatePresence, motion } from "motion/react";
import { useId, useState } from "react";
import { twMerge } from "tailwind-merge";
import { getPrivzeteNastavitve } from "~/constants";
import { uporabiZiurs } from "~/constants/2026/ziurs";
import { useI18n } from "~/i18n/react";
import CurrencyInput from "~/ui/common/Input/CurrencyInput";
import { allTaxModes } from "~/utils/taxModes";
import { Kartica, Vrstica } from "./gradniki";

// Izračun z istimi funkcijami in privzetimi nastavitvami kot kalkulator na
// prvi strani: celo leto po veljavnih pravilih in celo leto po ZIURS
const zdaj = getPrivzeteNastavitve(2026);
const poZiurs = uporabiZiurs(zdaj);

type Oblika = keyof typeof allTaxModes;

type Izid =
  | { mogoce: true; ostane: number }
  | { mogoce: false; meja: number };

function izracunaj(
  oblika: Oblika,
  prihodki: number,
  zaposlitevBruto: number,
  nastavitve: typeof zdaj
): Izid {
  const nacin = allTaxModes[oblika];
  const meja = nacin.getMaxRevenue?.(nastavitve);
  if (meja !== undefined && prihodki > meja) return { mogoce: false, meja };
  const { cistiPrihodki } = nacin.calculator(
    { revenue: prihodki, expenses: 0, salaryGross1: 0, zaposlitevBruto },
    nastavitve
  );
  return { mogoce: true, ostane: cistiPrihodki };
}

function primerjaj(oblika: Oblika, prihodki: number, zaposlitevBruto = 0) {
  return {
    prej: izracunaj(oblika, prihodki, zaposlitevBruto, zdaj),
    potem: izracunaj(oblika, prihodki, zaposlitevBruto, poZiurs),
  };
}

// Tipični primeri za razdelek »Podjetniki«
const PRIMERI: {
  kdo: string;
  oblika: Oblika;
  prihodki: number;
  zaposlitevBruto?: number;
}[] = [
  { kdo: "S. p., 15.000 € prihodkov", oblika: "SP", prihodki: 15000 },
  { kdo: "Normirani s. p., 15.000 €", oblika: "NormiraniSP", prihodki: 15000 },
  { kdo: "S. p., 60.000 €", oblika: "SP", prihodki: 60000 },
  { kdo: "Normirani s. p., 90.000 €", oblika: "NormiraniSP", prihodki: 90000 },
  { kdo: "Normirani s. p., 120.000 €", oblika: "NormiraniSP", prihodki: 120000 },
  {
    kdo: "Popoldanski normiranec, 40.000 € ob plači 30.000 € bruto",
    oblika: "NormiraniPopoldanskiSP",
    prihodki: 40000,
    zaposlitevBruto: 30000,
  },
  { kdo: "D. o. o., 250.000 €, vse kot plača", oblika: "DOONajvecjaPlaca", prihodki: 250000 },
  { kdo: "D. o. o., 100.000 €, minimalna plača", oblika: "DOOMinimalnaPlaca", prihodki: 100000 },
];

const razlika = ({ prej, potem }: ReturnType<typeof primerjaj>) =>
  prej.mogoce && potem.mogoce ? potem.ostane - prej.ostane : 0;

/** Seznam tipičnih podjetnikov z razliko na leto. */
export function Podjetniki() {
  const { fmt } = useI18n();
  const vrstice = PRIMERI.map((primer) => ({
    ...primer,
    razlika: razlika(primerjaj(primer.oblika, primer.prihodki, primer.zaposlitevBruto)),
  }));
  const najvec = Math.max(...vrstice.map((v) => v.razlika));
  return (
    <ul className="divide-y divide-base-300">
      {vrstice.map((v, i) => (
        <li key={v.kdo}>
          <Vrstica
            naslov={v.kdo}
            znesek={v.razlika > 0.5 ? `+${fmt.eur(v.razlika)}` : "0 €"}
            delez={v.razlika / najvec}
            zamik={i * 0.05}
          />
        </li>
      ))}
    </ul>
  );
}

const IZBIRE: { oblika: Oblika; ime: string }[] = [
  { oblika: "NormiraniSP", ime: "Normirani s. p." },
  { oblika: "SP", ime: "S. p." },
  { oblika: "DOONajvecjaPlaca", ime: "D. o. o., vse kot plača" },
  { oblika: "DOOMinimalnaPlaca", ime: "D. o. o., minimalna plača" },
  { oblika: "SlovenskiDelodajalec", ime: "Zaposlen" },
];

const NAJVEC_NA_DRSNIKU = 250000;

/** Izračun za lastne prihodke: koliko ostane zdaj in koliko po ZIURS. */
export function Izracun() {
  const { fmt } = useI18n();
  const drsnikId = useId();
  const [prihodki, setPrihodki] = useState(90000);
  const [oblika, setOblika] = useState<Oblika>("NormiraniSP");
  const { prej, potem } = primerjaj(oblika, prihodki);
  const zaposlen = oblika === "SlovenskiDelodajalec";

  return (
    <Kartica className="space-y-5 border-accent/40 sm:p-8">
      <p className="text-base-content/70">
        {zaposlen
          ? "Vpiši, koliko te na leto stane delodajalec (bruto plača s prispevki delodajalca)."
          : "Izberi obliko in vpiši letne prihodke, brez stroškov."}
      </p>

      <div
        role="radiogroup"
        aria-label="Oblika"
        className="flex flex-wrap gap-2"
      >
        {IZBIRE.map((izbira) => (
          <button
            key={izbira.oblika}
            type="button"
            role="radio"
            aria-checked={oblika === izbira.oblika}
            onClick={() => setOblika(izbira.oblika)}
            className={twMerge(
              "btn btn-sm rounded-full",
              oblika === izbira.oblika ? "btn-accent" : "btn-ghost border-base-300"
            )}
          >
            {izbira.ime}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-[14rem_1fr] sm:items-center">
        <CurrencyInput
          aria-label={zaposlen ? "Strošek delodajalca na leto" : "Letni prihodki"}
          value={prihodki}
          onChange={(v) => setPrihodki(Math.min(v, 999999999))}
        />
        <input
          id={drsnikId}
          type="range"
          min={0}
          max={NAJVEC_NA_DRSNIKU}
          step={1000}
          value={Math.min(prihodki, NAJVEC_NA_DRSNIKU)}
          onChange={(e) => setPrihodki(Number(e.target.value))}
          aria-label="Letni znesek"
          className="range range-accent range-sm"
        />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Rezultat naslov="Zdaj ostane" izid={prej} />
        <Rezultat naslov="Po ZIURS ostane" izid={potem} poudarjen />
        <div className="col-span-2 rounded-box bg-accent/10 p-4 sm:col-span-1">
          <p className="text-sm text-base-content/70">Razlika</p>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.p
              key={`${oblika}-${prihodki}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="text-2xl font-bold tabular-nums text-accent"
              aria-live="polite"
            >
              {prej.mogoce && potem.mogoce
                ? `${potem.ostane - prej.ostane > 0.5 ? "+" : ""}${fmt.eur(potem.ostane - prej.ostane)}`
                : "–"}
            </motion.p>
          </AnimatePresence>
          {prej.mogoce && potem.mogoce && potem.ostane - prej.ostane > 0.5 && (
            <p className="text-sm text-base-content/70">
              {fmt.eur((potem.ostane - prej.ostane) / 12)} na mesec
            </p>
          )}
        </div>
      </div>

      <p className="text-sm text-base-content/60">
        Privzete nastavitve kalkulatorja, brez stroškov, celo leto po novih
        pravilih. Po zakonu bi spremembe prispevkov za leto 2026 veljale šele od
        1. julija. Vse oblike primerjaš v{" "}
        <a href="/" className="link">
          kalkulatorju
        </a>{" "}
        s stikalom »Z predlaganim zakonom ZIURS«.
      </p>
    </Kartica>
  );
}

function Rezultat({
  naslov,
  izid,
  poudarjen,
}: {
  naslov: string;
  izid: Izid;
  poudarjen?: boolean;
}) {
  const { fmt } = useI18n();
  return (
    <div className={twMerge("rounded-box bg-base-200 p-4", poudarjen && "bg-base-300")}>
      <p className="text-sm text-base-content/70">{naslov}</p>
      {izid.mogoce ? (
        <p className="text-xl font-bold tabular-nums sm:text-2xl">{fmt.eur(izid.ostane)}</p>
      ) : (
        <p className="pt-1 text-sm font-medium">
          Ni mogoče: meja je {fmt.eur(izid.meja)} prihodkov
        </p>
      )}
    </div>
  );
}
