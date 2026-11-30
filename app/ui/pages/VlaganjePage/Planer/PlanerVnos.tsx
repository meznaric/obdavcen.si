import { Calendar03Icon, CoinsEuroIcon, MoneyBag02Icon } from "hugeicons-react";
import { twMerge } from "tailwind-merge";
import { dividendeStopnja } from "~/constants/2026/vlaganje";
import type { TextKey } from "~/i18n/i18n";
import { useI18n } from "~/i18n/react";
import CurrencyInput from "~/ui/common/Input/CurrencyInput";
import { Text } from "~/ui/common/Text/Text";
import type { TipEtf } from "./usePlaner";
import { NAJVEC_DIVIDEND, NAJVEC_LET, usePlaner } from "./usePlaner";

type Props = Pick<
  ReturnType<typeof usePlaner>,
  | "vnos"
  | "posodobi"
  | "tipEtf"
  | "setTipEtf"
  | "dividendniDonos"
  | "setDividendniDonos"
>;

const vrsteEtf: { tip: TipEtf; oznaka: TextKey }[] = [
  { tip: "akumulacijski", oznaka: "etf.planner.etfType.acc" },
  { tip: "distribucijski", oznaka: "etf.planner.etfType.dist" },
];

const pozitivno = (vrednost: number) =>
  Number.isFinite(vrednost) ? Math.max(0, vrednost) : 0;

export function PlanerVnos({
  vnos,
  posodobi,
  tipEtf,
  setTipEtf,
  dividendniDonos,
  setDividendniDonos,
}: Props) {
  const { t, fmt } = useI18n();
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <CurrencyInput
          icon={<MoneyBag02Icon className="size-5" />}
          label={t("etf.planner.lumpSum")}
          placeholder={fmt.eur(0)}
          value={vnos.enkratniVlozek}
          onChange={(v) => posodobi({ enkratniVlozek: pozitivno(v) })}
          labelClassName="pr-0"
        />
        <CurrencyInput
          icon={<CoinsEuroIcon className="size-5" />}
          label={t("etf.planner.monthly")}
          placeholder={fmt.eur(0)}
          value={vnos.mesecniVlozek}
          onChange={(v) => posodobi({ mesecniVlozek: pozitivno(v) })}
          labelClassName="pr-0"
        />
      </div>

      <RangeField
        id="letni-donos"
        label={t("etf.planner.return.label")}
        prikaz={fmt.rate(vnos.letniDonos)}
        min={0}
        max={12}
        step={0.5}
        vrednost={vnos.letniDonos * 100}
        onChange={(v) => posodobi({ letniDonos: v / 100 })}
        opis={t("etf.planner.return.help")}
      />

      <RangeField
        id="leta"
        label={t("etf.planner.horizon.label")}
        prikaz={t("etf.planner.years", { years: vnos.leta })}
        min={1}
        max={NAJVEC_LET}
        step={1}
        vrednost={vnos.leta}
        onChange={(v) => posodobi({ leta: v })}
        ikona={<Calendar03Icon className="size-4" />}
      />

      <div className="flex flex-col w-full">
        <Text variant="label" as="span" className="flex select-none items-center justify-between px-1 py-2">
          {t("etf.planner.etfType")}
        </Text>
        <div className="join w-full" role="group" aria-label={t("etf.planner.etfType")}>
          {vrsteEtf.map(({ tip, oznaka }) => (
            <button
              key={tip}
              type="button"
              aria-pressed={tipEtf === tip}
              className={twMerge(
                "btn btn-sm join-item flex-1",
                tipEtf === tip && "btn-accent"
              )}
              onClick={() => setTipEtf(tip)}
            >
              {t(oznaka)}
            </button>
          ))}
        </div>
        <Text variant="caption" className="mt-1">
          {tipEtf === "akumulacijski"
            ? t("etf.planner.etfType.acc.help")
            : t("etf.planner.etfType.dist.help", { rate: fmt.rate(dividendeStopnja) })}
        </Text>
      </div>

      {tipEtf === "distribucijski" && (
        <RangeField
          id="dividendni-donos"
          label={t("etf.planner.dividends.label")}
          prikaz={fmt.rate(dividendniDonos)}
          min={0}
          max={Math.round(Math.min(NAJVEC_DIVIDEND, vnos.letniDonos) * 10000) / 100}
          step={0.25}
          vrednost={dividendniDonos * 100}
          onChange={(v) => setDividendniDonos(v / 100)}
          opis={t("etf.planner.dividends.help")}
        />
      )}
    </div>
  );
}

function RangeField({
  id,
  label,
  prikaz,
  vrednost,
  min,
  max,
  step,
  onChange,
  opis,
  ikona,
}: {
  id: string;
  label: string;
  prikaz: string;
  vrednost: number;
  min: number;
  max: number;
  step: number;
  onChange: (vrednost: number) => void;
  opis?: string;
  ikona?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col w-full">
      <div className="flex select-none items-center justify-between px-1 py-2">
        <label htmlFor={id} className="text-sm text-base-content font-medium flex items-center gap-1">
          {ikona}
          {label}
        </label>
        <span className="badge badge-neutral font-semibold">{prikaz}</span>
      </div>
      <input
        id={id}
        type="range"
        className="range range-sm range-accent"
        min={min}
        max={max}
        step={step}
        value={vrednost}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      {opis && (
        <Text variant="caption" className="mt-1">
          {opis}
        </Text>
      )}
    </div>
  );
}
