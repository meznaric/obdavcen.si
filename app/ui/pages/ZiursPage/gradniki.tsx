import { motion } from "motion/react";
import type { ReactNode } from "react";
import { twMerge } from "tailwind-merge";
import { viri, type VirId } from "./podatki";

/** Vodoravni stolpec, ki ob prikazu zraste do deleža `delez` (0–1). */
export function Stolpec({
  delez,
  zamik = 0,
  className,
  barva = "bg-accent",
}: {
  delez: number;
  zamik?: number;
  className?: string;
  barva?: string;
}) {
  return (
    <div
      className={twMerge(
        "h-3 w-full overflow-hidden rounded-full bg-base-300",
        className
      )}
      aria-hidden="true"
    >
      <motion.div
        className={twMerge("h-full origin-left rounded-full", barva)}
        style={{ width: `${Math.max(0, Math.min(1, delez)) * 100}%` }}
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, delay: zamik, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  );
}

/**
 * Vrstica z opisom, stolpcem in zneskom: na širokem zaslonu v eni vrsti, na
 * ozkem stolpec pod opisom.
 */
export function Vrstica({
  naslov,
  opis,
  znesek,
  delez,
  zamik,
  barva,
}: {
  naslov: ReactNode;
  opis?: ReactNode;
  znesek: ReactNode;
  delez: number;
  zamik?: number;
  barva?: string;
}) {
  return (
    <div className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 py-2 sm:grid-cols-[minmax(0,26rem)_1fr_7.5rem]">
      <div>
        <p className="font-medium">{naslov}</p>
        {opis && <p className="text-sm text-base-content/70">{opis}</p>}
      </div>
      <Stolpec
        delez={delez}
        zamik={zamik}
        barva={barva}
        className="order-last col-span-2 sm:order-none sm:col-span-1"
      />
      <p className="text-right text-lg font-semibold tabular-nums">{znesek}</p>
    </div>
  );
}

/** »Vir: Lider (10. 10. 2026)« s povezavo na izvirnik. */
export function Vir({ ids, className }: { ids: VirId[]; className?: string }) {
  return (
    <p className={twMerge("text-sm text-base-content/60", className)}>
      Vir:{" "}
      {ids.map((id, i) => {
        const vir = viri[id];
        const zunanji = vir.url.startsWith("http");
        return (
          <span key={id}>
            {i > 0 && "; "}
            <a
              href={vir.url}
              className="link link-hover"
              {...(zunanji && { target: "_blank", rel: "noopener noreferrer" })}
            >
              {vir.izdajatelj}
            </a>
            {vir.datum && ` (${vir.datum})`}
          </span>
        );
      })}
    </p>
  );
}

/** Kartica z obrobo in mehkim ozadjem. */
export function Kartica({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={twMerge(
        "rounded-box border border-base-300 bg-base-100 p-5 shadow-sm sm:p-6",
        className
      )}
    >
      {children}
    </div>
  );
}
