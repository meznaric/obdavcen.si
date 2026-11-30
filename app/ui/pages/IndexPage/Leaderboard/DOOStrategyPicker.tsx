import { useId } from "react";
import { twMerge } from "tailwind-merge";
import type { SharedInputs, YearSettings } from "~/constants/types";
import { useI18n } from "~/i18n/react";
import CurrencyInput from "~/ui/common/Input/CurrencyInput";
import taxModes from "~/utils/taxModes";
import type { DOOStrategija } from "../breakdowns/DOOBreakdown";
import type { UpdateSharedInputs } from "../useSharedInputs";
import type { DOOIzbira, Vrstica } from "./useLeaderboard";

interface DOOStrategyPickerProps {
  doo: NonNullable<Vrstica["doo"]>;
  dooIzbira: DOOIzbira;
  onDOOIzbira: (izbira: DOOIzbira) => void;
  currentSettings: YearSettings;
  sharedInputs: SharedInputs;
  updateSharedInputs: UpdateSharedInputs;
}

export function DOOStrategyPicker({
  doo,
  dooIzbira,
  onDOOIzbira,
  currentSettings,
  sharedInputs,
  updateSharedInputs,
}: DOOStrategyPickerProps) {
  const { t, fmt } = useI18n();
  const name = useId();
  const letnaMinimalnaPlaca = currentSettings.minimalnaPlaca * 12;
  const placa = sharedInputs.salaryGross1;

  function izberi(modeId: DOOStrategija) {
    if (modeId === "DOOPoljubnaPlaca" && placa <= 0) {
      // Brez vnesene plače začnemo pri minimalni plači
      updateSharedInputs({ salaryGross1: letnaMinimalnaPlaca });
    }
    // Izbira najugodnejše pomeni samodejno izbiro, ki sledi vnosom
    onDOOIzbira(modeId === doo.najugodnejsa ? "samodejno" : modeId);
  }

  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 text-sm font-semibold">
        {t("leaderboard.doo.legend")}
      </legend>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {doo.strategije.map(({ modeId, ostane }) => {
          const izbrana = doo.prikazana === modeId;
          const brezPlace = modeId === "DOOPoljubnaPlaca" && placa <= 0;
          return (
            <label
              key={modeId}
              className={twMerge(
                "flex cursor-pointer items-start justify-between gap-2 rounded-md border border-base-300 px-3 py-2 text-sm transition-colors hover:bg-base-200/60 has-focus-visible:outline-2 has-focus-visible:outline-accent",
                izbrana && "border-accent bg-accent/10 hover:bg-accent/10"
              )}
            >
              <input
                type="radio"
                name={name}
                className="sr-only"
                checked={izbrana}
                onChange={() => izberi(modeId)}
              />
              <span className="min-w-0">
                <span className="block font-medium">
                  {t(taxModes[modeId].strategy ?? taxModes[modeId].name)}
                </span>
                <span className="block text-xs text-muted tabular-nums">
                  {brezPlace
                    ? t("leaderboard.doo.setSalary")
                    : t("leaderboard.doo.youKeep", { amount: fmt.eur(ostane) })}
                </span>
              </span>
              {doo.najugodnejsa === modeId && (
                <span className="badge badge-sm shrink-0 badge-accent">
                  {t("leaderboard.doo.best")}
                </span>
              )}
            </label>
          );
        })}
      </div>
      {doo.prikazana === "DOOPoljubnaPlaca" && (
        <CurrencyInput
          label={t("leaderboard.doo.salary")}
          className="max-w-xs"
          value={placa}
          onChange={(salaryGross1) => updateSharedInputs({ salaryGross1 })}
          description={
            placa > 0
              ? t("leaderboard.doo.salaryMonthly", { amount: fmt.eur(placa / 12) })
              : undefined
          }
        />
      )}
      {dooIzbira !== "samodejno" && doo.prikazana !== doo.najugodnejsa && (
        <button
          type="button"
          className="link link-accent text-sm font-medium"
          onClick={() => onDOOIzbira("samodejno")}
        >
          {t("leaderboard.doo.showBest")}
        </button>
      )}
    </fieldset>
  );
}
