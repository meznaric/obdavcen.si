import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
  Alert01Icon,
  ArrowDown01Icon,
  ArrowRight01Icon,
  CalculatorIcon,
  CheckmarkCircle01Icon,
  IdeaIcon,
} from "hugeicons-react";
import { useState, type ReactNode } from "react";
import { Link } from "react-router";
import { twMerge } from "tailwind-merge";
import { useI18n } from "~/i18n/react";
import { Kartica, Stolpec, Vir, Vrstica } from "./gradniki";
import { Izracun, Podjetniki } from "./Izracun";
import {
  drugeSpremembe,
  gospodinjstva,
  nasprotniki,
  negotovosti,
  ocene,
  petinaVolivcev,
  referendumskoVprasanje,
  ukrepi,
  viri,
  visokePlace,
  vprasanja,
  zagovorniki,
  type Trditev,
  type VirId,
} from "./podatki";
import { Prosojnice, usePojdiNa, type Prosojnica } from "./Prosojnice";

const skupajUkrepi = ukrepi.reduce((vsota, u) => vsota + u.cena, 0);
const najdrazjiUkrep = Math.max(...ukrepi.map((u) => u.cena));
const socialneBlagajne = ukrepi
  .filter((u) => u.blagajna === "socialne")
  .reduce((vsota, u) => vsota + u.cena, 0);
const proracun = skupajUkrepi - socialneBlagajne;
const najvisjaOcena = Math.max(...ocene.map((o) => o.znesek));

// Ločilo tisočic tudi pri štirimestnih številkah (»1.200 mio €«)
const tisocice = new Intl.NumberFormat("sl-SI", { useGrouping: "always" });
const mio = (znesek: number) => `${tisocice.format(znesek)} mio €`;

const PROSOJNICE: Prosojnica[] = [
  {
    id: "zacetek",
    poglavje: "Uvod",
    naslov: "Kdo pridobi in kdo tvega",
    naslovnica: true,
    vsebina: <Naslovnica />,
  },
  {
    id: "glasovanje",
    poglavje: "Glasovanje",
    naslov: "O čem glasujemo",
    vsebina: <Glasovanje />,
  },
  {
    id: "pogoji",
    poglavje: "Glasovanje",
    naslov: "Kdaj zakon pade",
    uvod: "Za padec zakona morata biti izpolnjena oba pogoja hkrati.",
    vsebina: <Pogoji />,
  },
  {
    id: "ukrepi",
    poglavje: "Kaj prinaša",
    naslov: "Osem ukrepov za okoli 1,2 milijarde € na leto",
    uvod: `Strošek v letu 2027 po oceni Fiskalnega sveta, skupaj ${mio(skupajUkrepi)} ali 1,5 % BDP. Klikni ukrep za podrobnosti.`,
    vsebina: <Ukrepi />,
  },
  {
    id: "brez-cene",
    poglavje: "Kaj prinaša",
    naslov: "Brez cene, a pomembno",
    uvod: "Spremembe, ki nimajo ocenjenega stroška, a koga neposredno zadevajo.",
    vsebina: <BrezCene />,
  },
  {
    id: "gospodinjstva",
    poglavje: "Kdo pridobi",
    naslov: "Gospodinjstva",
    uvod: "Koliko na leto, ob predpostavki, da ukrepi veljajo vse leto.",
    vsebina: <Gospodinjstva />,
  },
  {
    id: "visoke-place",
    poglavje: "Kdo pridobi",
    naslov: "Zaposleni z visoko plačo",
    uvod: "Prispevki bi se plačali največ od 7.500 € bruto na mesec, kar je skoraj trikratnik povprečne plače. Ker so prispevki nižji, je višja dohodnina, zato se del prihranka vrne državi.",
    vsebina: <VisokePlace />,
  },
  {
    id: "podjetniki",
    poglavje: "Kdo pridobi",
    naslov: "Podjetniki",
    uvod: "Koliko več ostane na leto po izračunu kalkulatorja obdavcen.si: brez stroškov, celo leto po novih pravilih.",
    vsebina: <PodjetnikiVsebina />,
  },
  {
    id: "izracun",
    poglavje: "Kdo pridobi",
    naslov: "Izračunaj svoj primer",
    vsebina: <Izracun />,
  },
  {
    id: "starejsi",
    poglavje: "Kdo pridobi",
    naslov: "Starejši zaposleni in upokojenci",
    vsebina: <Starejsi />,
  },
  {
    id: "cena",
    poglavje: "Država",
    naslov: "Koliko stane",
    uvod: "Ocene se razlikujejo glede na to, kdo računa in ali upošteva, da nižji davki spodbudijo gospodarstvo.",
    vsebina: <Cena />,
  },
  {
    id: "blagajne",
    poglavje: "Država",
    naslov: "Kdo izgubi prihodke",
    vsebina: <Blagajne />,
  },
  {
    id: "rast",
    poglavje: "Država",
    naslov: "Koliko vrne rast",
    uvod: "Fiskalni svet ocenjuje, da bi ukrepi verjetno spodbudili rast, ta pa bi pokrila le del izpada.",
    vsebina: <Rast />,
  },
  {
    id: "zagovorniki",
    poglavje: "Za in proti",
    naslov: "Kaj pravijo zagovorniki",
    uvod: "Koalicija, vlada in Gospodarska zbornica. Trditve so povzete in pripisane tistim, ki jih zagovarjajo; obe strani imata enako prostora.",
    vsebina: <Stran trditve={zagovorniki} />,
  },
  {
    id: "nasprotniki",
    poglavje: "Za in proti",
    naslov: "Kaj pravijo nasprotniki",
    uvod: "Sindikalne centrale in del opozicije. Trditve so povzete in pripisane tistim, ki jih zagovarjajo; obe strani imata enako prostora.",
    vsebina: (
      <Stran trditve={nasprotniki}>
        <p className="flex items-start gap-2 text-base-content/75">
          <IdeaIcon className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden="true" />
          <span>
            Sindikati namesto zakona predlagajo dohodninsko olajšavo: +419 € na
            leto pri minimalni plači in +242 € pri povprečni, za okoli 300 mio €
            (<VirKratko id="zurnal" />
            ).
          </span>
        </p>
      </Stran>
    ),
  },
  {
    id: "negotovosti",
    poglavje: "Odločitev",
    naslov: "Česar danes ne ve nihče",
    vsebina: <Negotovosti />,
  },
  {
    id: "vprasanja",
    poglavje: "Odločitev",
    naslov: "Vprašanja, ki si jih lahko zastaviš",
    vsebina: <Vprasanja />,
  },
  {
    id: "viri",
    poglavje: "Odločitev",
    naslov: "Viri",
    vsebina: <Viri />,
  },
];

export function ZiursPage() {
  return (
    <MotionConfig reducedMotion="user">
      <Prosojnice
        naslov="Referendum o ZIURS · nedelja, 6. december 2026"
        prosojnice={PROSOJNICE}
      />
    </MotionConfig>
  );
}

function Naslovnica() {
  const { fmt } = useI18n();
  const pojdiNa = usePojdiNa();
  return (
    <div className="space-y-6 text-center sm:space-y-8">
      <div className="space-y-4 sm:space-y-5">
        <p className="badge badge-outline badge-accent badge-lg">
          Referendum · nedelja, 6. december 2026
        </p>
        <h1 className="text-[2rem] leading-tight font-bold tracking-tight text-balance sm:text-6xl">
          Razvojni zakon ZIURS: kdo pridobi in kdo tvega
        </h1>
        <p className="mx-auto max-w-2xl text-base-content/75 text-pretty sm:text-xl">
          Na referendumu odločamo o zakonu, ki znižuje davke in prispevke. Tu je
          na nekaj prosojnicah, kaj prinaša komu, koliko stane državo in kaj
          trdita obe strani.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Dejstvo
          stevilka="1,2 mrd €"
          opis="manj prihodkov države na leto po oceni Fiskalnega sveta"
        />
        <Dejstvo
          stevilka="13.000"
          opis="ljudi s plačo nad novo kapico na prispevke"
        />
        <Dejstvo
          stevilka={fmt.number(petinaVolivcev)}
          opis="glasov proti je najmanj potrebnih, da zakon pade"
        />
      </div>
      <div className="space-y-3">
        <button
          type="button"
          onClick={() => pojdiNa("glasovanje")}
          className="btn btn-accent btn-lg"
        >
          Začni
          <ArrowRight01Icon className="size-5" aria-hidden="true" />
        </button>
        <p className="mx-auto max-w-xl text-sm text-base-content/60 text-pretty">
          Listaj s puščicama ← → ali podrsaj. Stran ne priporoča, kako
          glasovati: pri vsaki trditvi piše, kdo jo trdi, pri vsaki številki
          pa, od kod je.
        </p>
      </div>
    </div>
  );
}

function Dejstvo({ stevilka, opis }: { stevilka: string; opis: string }) {
  return (
    <Kartica className="flex items-center gap-4 p-4 text-left sm:block sm:p-6 sm:text-center">
      <p className="w-28 shrink-0 text-2xl font-bold tabular-nums text-accent sm:w-auto sm:text-4xl">
        {stevilka}
      </p>
      <p className="text-sm text-base-content/70 sm:mt-1">{opis}</p>
    </Kartica>
  );
}

function Glasovanje() {
  return (
    <>
      <blockquote className="border-l-4 border-accent pl-5 text-xl italic text-pretty sm:text-2xl">
        „{referendumskoVprasanje}“
      </blockquote>
      <div className="grid gap-4 sm:grid-cols-2">
        <Kartica className="space-y-2">
          <p className="text-2xl font-bold text-accent">ZA</p>
          <p>
            Zakon začne veljati. Po njegovem besedilu bi del ukrepov veljal za
            nazaj: pravila za normirance za vse leto 2026, spremembe prispevkov
            od 1. julija 2026.
          </p>
        </Kartica>
        <Kartica className="space-y-2">
          <p className="text-2xl font-bold text-accent">PROTI</p>
          <p>
            Zakon pade in ostanejo današnja pravila, a le, če sta izpolnjena oba
            pogoja na naslednji prosojnici.
          </p>
        </Kartica>
      </div>
      <p className="text-base-content/75">
        Glasujemo o celem zakonu, posameznih ukrepov ni mogoče izbrati.
      </p>
      <Vir ids={["dvk"]} />
    </>
  );
}

function Pogoji() {
  const { fmt } = useI18n();
  return (
    <>
      <ol className="space-y-4">
        <Pogoj stevilka={1}>Proti glasuje večina tistih, ki glasujejo.</Pogoj>
        <Pogoj stevilka={2}>
          Proti glasuje vsaj petina vseh volivcev, približno{" "}
          {fmt.number(petinaVolivcev)} ljudi.
        </Pogoj>
      </ol>
      <Kartica>
        <p className="text-lg">
          <strong>Primer:</strong> če glasuje 500.000 ljudi in jih je 300.000
          proti, zakon vseeno začne veljati, ker je proti manj kot petina vseh
          volivcev.
        </p>
      </Kartica>
      <p className="text-base-content/75">
        Glasovanje na domu zaradi bolezni ali na volišču OMNIA: sporočilo DVK
        najkasneje v sredo, 2. decembra.
      </p>
      <Vir ids={["ustava", "dvk"]} />
    </>
  );
}

function Pogoj({ stevilka, children }: { stevilka: number; children: ReactNode }) {
  return (
    <li className="flex items-start gap-4 text-lg sm:text-xl">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent font-semibold text-accent-content">
        {stevilka}
      </span>
      <span className="pt-1">{children}</span>
    </li>
  );
}

function Ukrepi() {
  const [odprt, setOdprt] = useState<string>();
  return (
    <>
      <ul className="divide-y divide-base-300 rounded-box border border-base-300 bg-base-100 px-4 sm:px-6">
        {ukrepi.map((ukrep, i) => {
          const jeOdprt = odprt === ukrep.id;
          return (
            <li key={ukrep.id}>
              <button
                type="button"
                aria-expanded={jeOdprt}
                aria-controls={`ukrep-${ukrep.id}`}
                onClick={() => setOdprt(jeOdprt ? undefined : ukrep.id)}
                className="grid w-full grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 py-3 text-left sm:grid-cols-[minmax(0,20rem)_1fr_7.5rem]"
              >
                <span className="font-semibold">{ukrep.naslov}</span>
                <Stolpec
                  className="order-last col-span-2 sm:order-none sm:col-span-1"
                  delez={ukrep.cena / najdrazjiUkrep}
                  zamik={i * 0.06}
                />
                <span className="flex items-center justify-end gap-2 font-semibold tabular-nums">
                  {mio(ukrep.cena)}
                  <ArrowDown01Icon
                    className={twMerge(
                      "size-4 shrink-0 transition-transform",
                      jeOdprt && "rotate-180"
                    )}
                    aria-hidden="true"
                  />
                </span>
              </button>
              <AnimatePresence initial={false}>
                {jeOdprt && (
                  <motion.div
                    id={`ukrep-${ukrep.id}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <div className="space-y-2 pb-4">
                      <p className="font-medium">{ukrep.kratko}</p>
                      <p>{ukrep.opis}</p>
                      <p className="badge badge-ghost">Komu: {ukrep.komu}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
      <Vir ids={["lider", "forbes"]} />
    </>
  );
}

function BrezCene() {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        {drugeSpremembe.map((sprememba) => (
          <Kartica key={sprememba.naslov} className="space-y-2">
            <h3 className="text-lg font-semibold">{sprememba.naslov}</h3>
            <p className="text-base-content/80">{sprememba.opis}</p>
          </Kartica>
        ))}
      </div>
      <Vir ids={["iusinfo"]} />
    </>
  );
}

function Gospodinjstva() {
  const { fmt } = useI18n();
  const najvec = Math.max(...gospodinjstva.map((g) => g.znesek));
  return (
    <>
      <ul className="divide-y divide-base-300 rounded-box border border-base-300 bg-base-100 px-4 sm:px-6">
        {gospodinjstva.map((g, i) => (
          <li key={g.kdo}>
            <Vrstica
              naslov={g.kdo}
              opis={g.zakaj}
              znesek={
                g.znesek > 0
                  ? `${g.priblizno ? "≈ " : ""}+${fmt.eur(g.znesek)}`
                  : "0 €"
              }
              delez={g.znesek / najvec}
              zamik={i * 0.05}
            />
          </li>
        ))}
      </ul>
      <div className="space-y-1">
        <p className="text-sm text-base-content/70">
          Pri hrani povprečje vseh gospodinjstev (159 mio € ÷ 868.900), pri
          elektriki 9 mesecev. Oboje velja le, če se nižji DDV pozna v cenah.
        </p>
        <Vir ids={["lider"]} />
      </div>
    </>
  );
}

function VisokePlace() {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-3">
        {visokePlace.map((p) => (
          <Kartica key={p.naslov} className="space-y-1">
            <p className="text-sm text-base-content/70">{p.naslov}</p>
            <p className="text-3xl font-bold tabular-nums text-accent sm:text-4xl">
              {p.znesek}
            </p>
            <p className="text-sm text-base-content/80">{p.opis}</p>
          </Kartica>
        ))}
      </div>
      <p className="text-base-content/75">
        To je okoli 1 do 1,6 % zaposlenih. Leta 2027 bi jih bilo več, ker meja
        7.500 € ni vezana na rast plač.
      </p>
      <Vir ids={["lider", "forbes"]} />
    </>
  );
}

function PodjetnikiVsebina() {
  const pojdiNa = usePojdiNa();
  return (
    <>
      <div className="rounded-box border border-base-300 bg-base-100 px-4 sm:px-6">
        <Podjetniki />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Vir ids={["obdavcen"]} />
        <button
          type="button"
          onClick={() => pojdiNa("izracun")}
          className="btn btn-sm btn-ghost"
        >
          <CalculatorIcon className="size-4" aria-hidden="true" />
          Izračunaj svoj primer
        </button>
      </div>
    </>
  );
}

function Starejsi() {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <Kartica className="space-y-3 border-t-4 border-t-accent">
          <p className="flex items-center gap-2 font-semibold text-accent">
            <CheckmarkCircle01Icon className="size-5" aria-hidden="true" />
            Kaj dobijo
          </p>
          <p className="text-sm text-base-content/70">Polna pokojnina ob delu</p>
          <p className="text-3xl font-bold tabular-nums">+8.640 €</p>
          <p className="text-base-content/80">
            bruto na leto pri pokojnini 1.200 €: 100 % pokojnine namesto 40 %.
          </p>
          <p className="text-base-content/80">
            Upokojenec s 1.000 € neto pokojnine ne plača več prispevka za
            dolgotrajno oskrbo: 120 € na leto.
          </p>
        </Kartica>
        <Kartica className="space-y-3 border-t-4 border-t-warning">
          <p className="flex items-center gap-2 font-semibold">
            <Alert01Icon className="size-5 text-warning" aria-hidden="true" />
            Kaj tvegajo
          </p>
          <p className="text-sm text-base-content/70">Konec zaposlitve po zakonu</p>
          <p className="text-base-content/80">
            Pogodba preneha, ko izpolniš pogoje za starostno pokojnino. Če želiš
            delati naprej, moraš to pisno zahtevati najmanj 90 dni prej.
            Delodajalec lahko odkloni, delavec ima sodno varstvo.
          </p>
          <p className="text-base-content/80">
            Sindikati opozarjajo na pritisk na starejše delavce in na neenako
            obravnavo.
          </p>
        </Kartica>
      </div>
      <Vir ids={["lider", "iusinfo", "forbes"]} />
    </>
  );
}

function Cena() {
  return (
    <>
      <ul className="divide-y divide-base-300 rounded-box border border-base-300 bg-base-100 px-4 sm:px-6">
        {ocene.map((ocena, i) => (
          <li key={`${ocena.kdo}-${ocena.kako}`}>
            <Vrstica
              naslov={ocena.kdo}
              opis={ocena.kako}
              znesek={mio(ocena.znesek)}
              delez={ocena.znesek / najvisjaOcena}
              zamik={i * 0.08}
              barva={ocena.kdo === "Fiskalni svet" ? "bg-accent" : "bg-base-content/40"}
            />
          </li>
        ))}
      </ul>
      <p className="text-base-content/75">
        Fiskalni svet je neodvisna ustanova. Njegovo oceno uporabljata obe
        strani, glasovanja pa ne priporoča.
      </p>
      <Vir ids={["forbes", "zurnal", "mladipodjetnik"]} />
    </>
  );
}

function Blagajne() {
  return (
    <>
      <div
        className="flex h-5 w-full overflow-hidden rounded-full bg-warning"
        role="img"
        aria-label={`Socialne blagajne ${mio(socialneBlagajne)}, proračun in občine ${mio(proracun)}`}
      >
        <motion.div
          className="bg-accent"
          initial={{ width: "0%" }}
          whileInView={{ width: `${(socialneBlagajne / skupajUkrepi) * 100}%` }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Kartica className="space-y-2">
          <p className="flex items-center gap-2 text-sm text-base-content/70">
            <span className="size-3 rounded-full bg-accent" aria-hidden="true" />
            Socialne blagajne
          </p>
          <p className="text-3xl font-bold tabular-nums">≈ {mio(socialneBlagajne)}</p>
          <p className="text-base-content/80">
            Pokojninska, zdravstvena in za dolgotrajno oskrbo: kapica, polna
            pokojnina ob delu, mikro s. p. in prispevek za oskrbo.
          </p>
        </Kartica>
        <Kartica className="space-y-2">
          <p className="flex items-center gap-2 text-sm text-base-content/70">
            <span className="size-3 rounded-full bg-warning" aria-hidden="true" />
            Proračun in občine
          </p>
          <p className="text-3xl font-bold tabular-nums">≈ {mio(proracun)}</p>
          <p className="text-base-content/80">
            DDV in dohodnina: energija, hrana, normiranci in najemnine.
          </p>
        </Kartica>
      </div>
      <p className="text-sm text-base-content/60">
        Razdelitev po blagajnah je naša, iz ocen Fiskalnega sveta po ukrepih za
        leto 2027.
      </p>
      <Vir ids={["lider"]} />
    </>
  );
}

function Rast() {
  return (
    <>
      <div className="space-y-5">
        <Povracilo naslov="Kratkoročno" delez={0.25} opis="okoli četrtino" />
        <Povracilo naslov="V desetih letih" delez={0.5} opis="okoli polovico" />
      </div>
      <Kartica className="space-y-3">
        <h3 className="text-lg font-semibold">
          Odprto vprašanje: s čim se pokrije preostanek?
        </h3>
        <ul className="space-y-2 text-base-content/80">
          <li>
            <strong>Sindikati:</strong> z višjim DDV ali z manj javnimi
            storitvami (Jakob Počivavšek, Pergam).
          </li>
          <li>
            <strong>Vlada:</strong> proračun nikomur ničesar ne jemlje
            (ministrica Marija Ribič).
          </li>
        </ul>
      </Kartica>
      <Vir ids={["zurnal", "mladipodjetnik"]} />
    </>
  );
}

function Povracilo({
  naslov,
  delez,
  opis,
}: {
  naslov: string;
  delez: number;
  opis: string;
}) {
  return (
    <div className="grid gap-2 sm:grid-cols-[10rem_1fr_13rem] sm:items-center sm:gap-4">
      <p className="text-lg font-medium">{naslov}</p>
      <Stolpec delez={delez} className="h-5" />
      <p className="text-base-content/75 sm:text-right">
        rast pokrije {opis} izpada
      </p>
    </div>
  );
}

/** Štiri trditve ene strani, vsaka s tem, kdo jo trdi, in virom. */
function Stran({
  trditve,
  children,
}: {
  trditve: Trditev[];
  children?: ReactNode;
}) {
  return (
    <>
      <ul className="grid gap-4 sm:grid-cols-2">
        {trditve.map((trditev, i) => (
          <motion.li
            key={trditev.besedilo}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.35, delay: 0.1 + i * 0.08 }}
          >
            <Kartica className="flex h-full flex-col justify-between gap-3">
              <p className="text-lg text-pretty">{trditev.besedilo}</p>
              <p className="text-sm text-base-content/60">
                {trditev.kdo} · <VirKratko id={trditev.vir} />
              </p>
            </Kartica>
          </motion.li>
        ))}
      </ul>
      {children}
    </>
  );
}

function VirKratko({ id }: { id: VirId }) {
  const vir = viri[id];
  return (
    <a
      href={vir.url}
      target="_blank"
      rel="noopener noreferrer"
      className="link link-hover"
    >
      {vir.izdajatelj}
    </a>
  );
}

function Negotovosti() {
  return (
    <ol className="divide-y divide-base-300 rounded-box border border-base-300 bg-base-100 px-4 sm:px-6">
      {negotovosti.map((n, i) => (
        <li key={n.naslov} className="grid gap-1 py-4 sm:grid-cols-[13rem_1fr] sm:gap-6">
          <p className="font-semibold">
            <span className="mr-2 tabular-nums text-accent">{i + 1}.</span>
            {n.naslov}
          </p>
          <p className="text-base-content/80">
            {n.opis}{" "}
            <span className="text-sm text-base-content/60">
              (<VirKratko id={n.vir} />)
            </span>
          </p>
        </li>
      ))}
    </ol>
  );
}

function Vprasanja() {
  const { href } = useI18n();
  const pojdiNa = usePojdiNa();
  return (
    <div className="space-y-6 rounded-box bg-neutral p-6 text-neutral-content sm:p-10">
      <ol className="space-y-4 text-lg sm:text-xl">
        {vprasanja.map((vprasanje, i) => (
          <li key={vprasanje} className="flex gap-4">
            <span className="font-bold tabular-nums opacity-60">{i + 1}</span>
            <span>{vprasanje}</span>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap gap-3 pt-2">
        <Link to={href("home")} className="btn btn-accent" prefetch="intent">
          <CalculatorIcon className="size-5" aria-hidden="true" />
          Primerjaj vse oblike v kalkulatorju
        </Link>
        <button
          type="button"
          onClick={() => pojdiNa("viri")}
          className="btn btn-ghost text-neutral-content"
        >
          Vsi viri
        </button>
      </div>
    </div>
  );
}

function Viri() {
  return (
    <>
      <ol className="list-decimal space-y-2 pl-6 text-base-content/80">
        {Object.entries(viri).map(([id, vir]) => (
          <li key={id}>
            <a
              href={vir.url}
              className="link link-hover"
              {...(vir.url.startsWith("http") && {
                target: "_blank",
                rel: "noopener noreferrer",
              })}
            >
              {vir.izdajatelj}: {vir.naslov}
            </a>
            {vir.datum && `, ${vir.datum}`}
            {vir.opomba && ` (${vir.opomba})`}
          </li>
        ))}
      </ol>
      <p className="text-sm text-base-content/60">
        Stanje 1. 12. 2026. Zneski in členi so iz predloga zakona in povzetkov
        sprejetega besedila; pred odločitvijo, ki je odvisna od podrobnosti,
        preveri uradno besedilo.
      </p>
    </>
  );
}
