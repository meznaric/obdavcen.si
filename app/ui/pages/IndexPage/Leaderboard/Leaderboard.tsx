import { useState } from "react";
import { MotionConfig } from "motion/react";
import { InformationCircleIcon } from "hugeicons-react";
import type { SharedInputs, YearSettings } from "~/constants/types";
import { T, useI18n } from "~/i18n/react";
import type { NoteAkcija } from "~/utils/eligibility";
import type { TaxModeSettings } from "~/utils/taxModes";
import type {
  UpdateCurrentSettings,
  UpdateSharedInputs,
} from "../useSharedInputs";
import { PLACA_INPUT_ID } from "../GeneralSettings";
import { LeaderboardRow } from "./LeaderboardRow";
import { useLeaderboard, type DOOIzbira, type Vrstica } from "./useLeaderboard";

export type LeaderboardVariant = "samostojno" | "zaposlitev";

interface LeaderboardProps {
  imaZaposlitev: boolean;
  modes: Record<string, TaxModeSettings>;
  sharedInputs: SharedInputs;
  currentSettings: YearSettings;
  updateSharedInputs: UpdateSharedInputs;
  updateCurrentSettings: UpdateCurrentSettings;
}

// Barve traku (ShareBar) in legende za svetli in temni način
const barColors =
  "[--bar-ostane:var(--color-green-800)] [--bar-davki:var(--color-red-800)] [--bar-stroski:var(--color-gray-500)] dark:[--bar-ostane:var(--color-green-700)] dark:[--bar-davki:var(--color-red-700)] dark:[--bar-stroski:var(--color-gray-600)]";

// Oblikovanje imen oblik in zneskov v povzetku
const summaryTags = {
  name: <strong className="font-semibold" />,
  amount: <strong className="whitespace-nowrap" />,
};

function Summary({
  variant,
  prihodki,
  prva,
  prvaBrezOmejitev,
  manjkaPlaca,
}: {
  variant: LeaderboardVariant;
  prihodki: number;
  prva?: Vrstica;
  prvaBrezOmejitev?: Vrstica;
  manjkaPlaca: boolean;
}) {
  const { t, fmt } = useI18n();
  if (manjkaPlaca) {
    return <p className="text-lg">{t("leaderboard.summary.needsSalary")}</p>;
  }
  if (prihodki <= 0 || !prva) {
    return <p className="text-lg">{t("leaderboard.summary.needsRevenue")}</p>;
  }
  const povzetek = prva.notes.find((note) => note.povzetek)?.povzetek;

  if (prvaBrezOmejitev && povzetek) {
    return (
      <p className="text-lg">
        <T
          id="leaderboard.summary.bestWithCaveat"
          values={{
            best: t(prva.mode.name),
            bestYearly: fmt.eur(prva.ostane),
            caveat: povzetek,
            alternative: t(prvaBrezOmejitev.mode.name),
            yearly: fmt.eur(prvaBrezOmejitev.ostane),
          }}
          tags={summaryTags}
        />
      </p>
    );
  }

  if (variant === "zaposlitev") {
    return (
      <p className="text-lg">
        <T
          id="leaderboard.summary.bestAlongsideJob"
          values={{
            revenue: fmt.eur(prihodki),
            best: t(prva.mode.name),
            yearly: fmt.eur(prva.ostane),
          }}
          tags={summaryTags}
        />
      </p>
    );
  }

  return (
    <p className="text-lg">
      <T
        id="leaderboard.summary.best"
        values={{
          revenue: fmt.eur(prihodki),
          best: t(prva.mode.name),
          yearly: fmt.eur(prva.ostane),
          monthly: fmt.eur(prva.ostane / 12),
        }}
        tags={summaryTags}
      />
    </p>
  );
}

function InfoNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-start gap-2 rounded-md bg-base-200 p-3 text-sm">
      <InformationCircleIcon
        className="mt-0.5 size-4 shrink-0 text-info"
        aria-hidden="true"
      />
      <span>{children}</span>
    </p>
  );
}

export function Leaderboard({
  imaZaposlitev,
  modes,
  sharedInputs,
  currentSettings,
  updateSharedInputs,
  updateCurrentSettings,
}: LeaderboardProps) {
  const { t, fmt } = useI18n();
  const [odprte, setOdprte] = useState<Set<string>>(() => new Set());
  const [dooIzbira, setDOOIzbira] = useState<DOOIzbira>("samodejno");
  const { razvrscene, izkljucene, prva, prvaBrezOmejitev, manjkaPlaca } =
    useLeaderboard({
      modes,
      sharedInputs,
      currentSettings,
      imaZaposlitev,
      dooIzbira,
    });
  const variant: LeaderboardVariant = imaZaposlitev
    ? "zaposlitev"
    : "samostojno";
  const prihodki = sharedInputs.revenue;

  function preklopi(id: string) {
    setOdprte((prej) => {
      const nove = new Set(prej);
      if (nove.has(id)) {
        nove.delete(id);
      } else {
        nove.add(id);
      }
      return nove;
    });
  }

  // Polje za plačo se ob odgovoru »Da« pokaže z animacijo, zato počakamo nanj
  function fokusirajPlaco() {
    window.setTimeout(() => {
      const polje = document.getElementById(PLACA_INPUT_ID);
      polje?.scrollIntoView({ behavior: "smooth", block: "center" });
      polje?.focus({ preventScroll: true });
    }, 250);
  }

  function onAkcija(akcija: NoteAkcija) {
    switch (akcija) {
      case "prvoLetoSP":
        updateCurrentSettings({ spZnizaniPrispevki: "prvo" });
        break;
      case "brezZnizanjaSP":
        updateCurrentSettings({ spZnizaniPrispevki: "brez" });
        break;
      case "imamZaposlitev":
        updateSharedInputs({ imaZaposlitev: true });
        fokusirajPlaco();
        break;
      case "vnesiPlaco":
        fokusirajPlaco();
        break;
      case "brezZaposlitve":
        updateSharedInputs({ imaZaposlitev: false });
        break;
    }
  }

  const rowProps = (vrstica: Vrstica) => ({
    vrstica,
    prihodki,
    isExpanded: odprte.has(vrstica.id),
    onToggle: () => preklopi(vrstica.id),
    onAkcija,
    currentSettings,
    sharedInputs,
    updateSharedInputs,
    dooIzbira,
    onDOOIzbira: setDOOIzbira,
  });

  return (
    <MotionConfig reducedMotion="user">
      <section
        className={`space-y-4 ${barColors}`}
        aria-labelledby={`primerjava-${variant}`}
      >
        <h2 id={`primerjava-${variant}`} className="sr-only">
          {variant === "zaposlitev"
            ? t("leaderboard.heading.job")
            : t("leaderboard.heading")}
        </h2>
        {/* Najugodnejšo obliko vidiš na traku; povzetek je le za bralnike
            zaslona, ki ob spremembi vnosov preberejo novo razvrstitev */}
        <div aria-live="polite" className="sr-only">
          <Summary
            variant={variant}
            prihodki={prihodki}
            prva={prva}
            prvaBrezOmejitev={prvaBrezOmejitev}
            manjkaPlaca={manjkaPlaca}
          />
        </div>
        {variant === "zaposlitev" && !manjkaPlaca && (
          <InfoNote>{t("leaderboard.info.alongsideJob")}</InfoNote>
        )}
        {variant === "samostojno" && prihodki > 0 && prihodki < 20000 && (
          <InfoNote>
            {t("home.note.lowRevenue", { threshold: fmt.eur(20000) })}
          </InfoNote>
        )}
        {/* Vse oblike so vedno na seznamu; tiste, ki ne pridejo v poštev,
            so na koncu zatemnjene, ikona pove zakaj */}
        <ol className="space-y-2">
          {[...razvrscene, ...izkljucene].map((vrstica) => (
            <LeaderboardRow key={vrstica.id} {...rowProps(vrstica)} />
          ))}
        </ol>
      </section>
    </MotionConfig>
  );
}
