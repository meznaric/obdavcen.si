import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowDown01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Menu01Icon,
} from "hugeicons-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Link } from "react-router";
import { twMerge } from "tailwind-merge";
import { useI18n } from "~/i18n/react";

export type Prosojnica = {
  id: string;
  // Poglavje (nadnaslov in skupina v kazalu)
  poglavje: string;
  naslov: string;
  uvod?: string;
  vsebina: ReactNode;
  // Naslovnica ima svojo postavitev brez glave
  naslovnica?: boolean;
};

const PojdiNa = createContext<(id: string) => void>(() => {});

/** Premik na prosojnico z danim id-jem (za gumbe znotraj prosojnic). */
export const usePojdiNa = () => useContext(PojdiNa);

/**
 * Prosojnice na vodoravnem traku z zaskočnim drsenjem: na telefonu se
 * listajo s potegom, na računalniku s puščicami ali gumboma. Vse prosojnice
 * so v HTML (iskalniki in tiskanje), vidna in dosegljiva je le trenutna.
 * Naslov trenutne prosojnice je v URL-ju (#id), da se da deliti povezavo.
 */
export function Prosojnice({
  naslov,
  prosojnice,
}: {
  naslov: string;
  prosojnice: Prosojnica[];
}) {
  const { href } = useI18n();
  const brezGibanja = useReducedMotion();
  const trak = useRef<HTMLDivElement>(null);
  const [indeks, setIndeks] = useState(0);
  const [pripravljen, setPripravljen] = useState(false);
  // Cilj zadnjega premika: zaporedni pritiski puščice štejejo od njega, ne od
  // prosojnice, mimo katere trak ravno drsi
  const cilj = useRef(0);
  const n = prosojnice.length;

  const pojdi = useCallback(
    (i: number) => {
      const el = trak.current;
      if (!el) return;
      const prej = cilj.current;
      cilj.current = Math.max(0, Math.min(n - 1, i));
      // Na sosednjo prosojnico gladko, dlje takoj: sicer bi trak zdrsel mimo
      // vmesnih prosojnic in sprožil njihove animacije, preden jih kdo vidi
      const gladko = !brezGibanja && Math.abs(cilj.current - prej) === 1;
      el.scrollTo({
        left: cilj.current * el.clientWidth,
        behavior: gladko ? "smooth" : "auto",
      });
    },
    [n, brezGibanja]
  );

  const pojdiNa = useCallback(
    (id: string) => pojdi(prosojnice.findIndex((p) => p.id === id)),
    [pojdi, prosojnice]
  );

  // Trenutna prosojnica iz položaja traku
  useEffect(() => {
    const el = trak.current;
    if (!el) return;
    let okvir = 0;
    let mirovanje: ReturnType<typeof setTimeout>;
    const obDrsenju = () => {
      cancelAnimationFrame(okvir);
      okvir = requestAnimationFrame(() =>
        setIndeks(Math.round(el.scrollLeft / el.clientWidth))
      );
      clearTimeout(mirovanje);
      mirovanje = setTimeout(() => {
        cilj.current = Math.round(el.scrollLeft / el.clientWidth);
      }, 150);
    };
    const obVelikosti = () => {
      el.scrollLeft = cilj.current * el.clientWidth;
    };
    el.addEventListener("scroll", obDrsenju, { passive: true });
    window.addEventListener("resize", obVelikosti);
    return () => {
      el.removeEventListener("scroll", obDrsenju);
      window.removeEventListener("resize", obVelikosti);
      cancelAnimationFrame(okvir);
      clearTimeout(mirovanje);
    };
  }, []);

  // Začetna prosojnica iz URL-ja in premiki ob spremembi #id
  useEffect(() => {
    const izNaslova = () =>
      prosojnice.findIndex((p) => `#${p.id}` === window.location.hash);
    const el = trak.current;
    const zacetna = izNaslova();
    if (el && zacetna > 0) {
      cilj.current = zacetna;
      el.scrollLeft = zacetna * el.clientWidth;
      setIndeks(zacetna);
    }
    setPripravljen(true);
    const obSpremembi = () => {
      const i = izNaslova();
      if (i >= 0) pojdi(i);
    };
    window.addEventListener("hashchange", obSpremembi);
    return () => window.removeEventListener("hashchange", obSpremembi);
  }, [prosojnice, pojdi]);

  // Trenutna prosojnica v URL-ju; fokus ostane na vidni prosojnici, da puščici
  // gor in dol drsita po njej
  useEffect(() => {
    if (!pripravljen) return;
    const { pathname, search } = window.location;
    const id = prosojnice[indeks]?.id;
    history.replaceState(
      history.state,
      "",
      indeks === 0 ? pathname + search : `#${id}`
    );
    const aktivni = document.activeElement;
    const trenutna = document.getElementById(id);
    if (
      trenutna &&
      (aktivni === document.body ||
        (aktivni?.closest("[data-prosojnica]") &&
          !trenutna.contains(aktivni)))
    ) {
      trenutna.focus({ preventScroll: true });
    }
  }, [indeks, pripravljen, prosojnice]);

  // Tipkovnica: puščici levo/desno, Page Up/Down, Home, End
  useEffect(() => {
    const obTipki = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const tarca = e.target as HTMLElement;
      if (tarca.closest("input, textarea, select, [contenteditable='true']")) return;
      const premik: Record<string, number> = {
        ArrowRight: cilj.current + 1,
        PageDown: cilj.current + 1,
        ArrowLeft: cilj.current - 1,
        PageUp: cilj.current - 1,
        Home: 0,
        End: n - 1,
      };
      if (!(e.key in premik)) return;
      e.preventDefault();
      pojdi(premik[e.key]);
    };
    window.addEventListener("keydown", obTipki);
    return () => window.removeEventListener("keydown", obTipki);
  }, [pojdi, n]);

  // Ali ima trenutna prosojnica pod robom še vsebino (nizek zaslon, telefon)
  const [vecSpodaj, setVecSpodaj] = useState(false);
  useEffect(() => {
    const el = document.getElementById(prosojnice[indeks]?.id ?? "");
    if (!el) return;
    const preveri = () =>
      setVecSpodaj(el.scrollTop + el.clientHeight < el.scrollHeight - 8);
    preveri();
    el.addEventListener("scroll", preveri, { passive: true });
    const opazovalec = new ResizeObserver(preveri);
    opazovalec.observe(el);
    if (el.firstElementChild) opazovalec.observe(el.firstElementChild);
    return () => {
      el.removeEventListener("scroll", preveri);
      opazovalec.disconnect();
    };
  }, [indeks, prosojnice]);

  const pomakniNavzdol = () => {
    const el = document.getElementById(prosojnice[indeks]?.id ?? "");
    el?.scrollBy({
      top: el.clientHeight * 0.7,
      behavior: brezGibanja ? "auto" : "smooth",
    });
  };

  const trenutna = prosojnice[indeks];

  return (
    <PojdiNa.Provider value={pojdiNa}>
      <div className="flex h-dvh flex-col overflow-hidden bg-base-200">
        <header className="flex items-center gap-2 border-b border-base-300 bg-base-100 px-3 py-2 sm:px-4">
          <Link to={href("home")} className="btn btn-ghost btn-sm" prefetch="intent">
            <ArrowLeft01Icon className="size-4" aria-hidden="true" />
            Kalkulator
          </Link>
          <p className="hidden truncate text-sm font-semibold sm:block">{naslov}</p>
          <div className="ml-auto flex items-center gap-2">
            <Kazalo prosojnice={prosojnice} indeks={indeks} pojdi={pojdi} />
            <span className="min-w-14 text-right text-sm tabular-nums text-base-content/70">
              {indeks + 1} / {n}
            </span>
          </div>
        </header>
        <div className="h-1 bg-base-300" aria-hidden="true">
          <motion.div
            className="h-full bg-accent"
            initial={false}
            animate={{ width: `${((indeks + 1) / n) * 100}%` }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          />
        </div>

        <div className="relative min-h-0 flex-1">
        <div
          ref={trak}
          className="flex h-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {prosojnice.map((p, i) => (
            <section
              key={p.id}
              id={p.id}
              data-prosojnica
              tabIndex={-1}
              inert={pripravljen && i !== indeks}
              aria-roledescription="prosojnica"
              aria-label={`${i + 1} od ${n}: ${p.naslov}`}
              className="h-full w-full shrink-0 snap-start snap-always overflow-y-auto outline-none"
            >
              <div className="mx-auto flex min-h-full max-w-5xl flex-col justify-center px-5 pb-12 pt-6 sm:px-8 sm:py-6">
                {p.naslovnica ? (
                  p.vsebina
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                    className="space-y-5"
                  >
                    <header className="space-y-2">
                      <p className="text-sm font-semibold uppercase tracking-widest text-accent">
                        {p.poglavje}
                      </p>
                      <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
                        {p.naslov}
                      </h2>
                      {p.uvod && (
                        <p className="max-w-2xl text-base text-base-content/75 sm:text-lg">
                          {p.uvod}
                        </p>
                      )}
                    </header>
                    {p.vsebina}
                  </motion.div>
                )}
              </div>
            </section>
          ))}
        </div>
        <AnimatePresence>
          {vecSpodaj && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center bg-linear-to-t from-base-200 to-transparent pb-3 pt-10"
            >
              <button
                type="button"
                onClick={pomakniNavzdol}
                className="btn btn-sm pointer-events-auto rounded-full shadow"
              >
                Več spodaj
                <ArrowDown01Icon className="size-4" aria-hidden="true" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
        </div>

        <footer className="flex items-center gap-3 border-t border-base-300 bg-base-100 px-3 py-2 sm:px-4">
          <button
            type="button"
            onClick={() => pojdi(cilj.current - 1)}
            disabled={indeks === 0}
            className="btn btn-ghost"
          >
            <ArrowLeft01Icon className="size-5" aria-hidden="true" />
            <span className="hidden sm:inline">Nazaj</span>
            <span className="sr-only sm:hidden">Nazaj</span>
          </button>
          <div className="hidden flex-1 flex-wrap justify-center gap-1.5 sm:flex">
            {prosojnice.map((p, i) => (
              <button
                key={p.id}
                type="button"
                onClick={() => pojdi(i)}
                aria-label={`${i + 1}: ${p.naslov}`}
                aria-current={i === indeks ? "step" : undefined}
                title={p.naslov}
                className={twMerge(
                  "h-2.5 rounded-full transition-all",
                  i === indeks ? "w-6 bg-accent" : "w-2.5 bg-base-300 hover:bg-base-content/40"
                )}
              />
            ))}
          </div>
          <p className="flex-1 truncate text-center text-sm text-base-content/70 sm:hidden">
            {trenutna?.naslov}
          </p>
          <button
            type="button"
            onClick={() => pojdi(cilj.current + 1)}
            disabled={indeks === n - 1}
            className="btn btn-accent"
          >
            <span className="hidden sm:inline">Naprej</span>
            <span className="sr-only sm:hidden">Naprej</span>
            <ArrowRight01Icon className="size-5" aria-hidden="true" />
          </button>
        </footer>
        <p className="sr-only" aria-live="polite">
          {`Prosojnica ${indeks + 1} od ${n}: ${trenutna?.naslov}`}
        </p>
      </div>
    </PojdiNa.Provider>
  );
}

/** Kazalo prosojnic po poglavjih. */
function Kazalo({
  prosojnice,
  indeks,
  pojdi,
}: {
  prosojnice: Prosojnica[];
  indeks: number;
  pojdi: (i: number) => void;
}) {
  const meni = useRef<HTMLDetailsElement>(null);

  // Zapre se ob kliku drugam in s tipko Escape
  useEffect(() => {
    const zapri = (e: Event) => {
      const el = meni.current;
      if (!el?.open) return;
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !el.contains(e.target as Node)) {
        el.open = false;
      }
    };
    document.addEventListener("click", zapri);
    document.addEventListener("keydown", zapri);
    return () => {
      document.removeEventListener("click", zapri);
      document.removeEventListener("keydown", zapri);
    };
  }, []);

  const poglavja = [...new Set(prosojnice.map((p) => p.poglavje))];

  return (
    <details ref={meni} className="dropdown dropdown-end">
      <summary className="btn btn-ghost btn-sm">
        <Menu01Icon className="size-4" aria-hidden="true" />
        Vsebina
      </summary>
      <ul className="menu dropdown-content z-30 mt-2 max-h-[70dvh] w-80 max-w-[calc(100vw-1.5rem)] flex-nowrap overflow-y-auto rounded-box bg-base-100 p-2 shadow-lg">
        {poglavja.map((poglavje) => (
          <li key={poglavje}>
            <span className="menu-title">{poglavje}</span>
            <ul>
              {prosojnice.map((p, i) =>
                p.poglavje === poglavje ? (
                  <li key={p.id}>
                    <button
                      type="button"
                      className={twMerge("text-left text-pretty", i === indeks && "menu-active")}
                      onClick={() => {
                        pojdi(i);
                        if (meni.current) meni.current.open = false;
                      }}
                    >
                      {p.naslov}
                    </button>
                  </li>
                ) : null
              )}
            </ul>
          </li>
        ))}
      </ul>
    </details>
  );
}
