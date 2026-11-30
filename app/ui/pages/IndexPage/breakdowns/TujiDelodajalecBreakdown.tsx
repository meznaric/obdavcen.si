import { BankIcon, HealthIcon, SaveMoneyEuroIcon } from "hugeicons-react";
import {
  TreeBreakdown,
  type TreeItem,
} from "~/ui/common/TreeBreakdown/TreeBreakdown";
import { useI18n } from "~/i18n/react";
import { getTujiDelodajalecData } from "~/utils/taxCalculator/tujiDelodajalec";
import {
  davkiInPrispevkiItem,
  ostaneTiRacunItem,
  stroskiItems,
} from "~/utils/treedata";
import type { BreakdownProps } from "./types";

export function TujiDelodajalecBreakdown({
  currentSettings,
  sharedInputs,
}: BreakdownProps) {
  const i18n = useI18n();
  const { t, fmt } = i18n;
  const {
    totalTax,
    cistiPrihodki,
    osnova,
    prispevkiZavarovanca,
    prispevkiDelodajalca,
    ozp,
    dohodnina,
    davcnaOsnova,
    mejnaStopnja,
  } = getTujiDelodajalecData(sharedInputs, currentSettings);
  const prihodki = sharedInputs.revenue;
  const naOsnovo = (znesek: number) =>
    osnova > 0
      ? t("breakdown.ofBase", { rate: fmt.rate(znesek / osnova) })
      : undefined;

  const treeData: TreeItem[] = [
    davkiInPrispevkiItem(i18n, totalTax, prihodki, [
      {
        label: t("breakdown.employeeContributions"),
        tooltip: t("breakdown.foreign.employeeContributions.tooltip", {
          base: fmt.eur(osnova),
        }),
        value: fmt.eur(prispevkiZavarovanca),
        subValue: naOsnovo(prispevkiZavarovanca),
        icon: <SaveMoneyEuroIcon className="size-5" />,
        color: "red",
      },
      {
        label: t("breakdown.employerContributions"),
        tooltip: t("breakdown.foreign.employerContributions.tooltip"),
        value: fmt.eur(prispevkiDelodajalca),
        subValue: naOsnovo(prispevkiDelodajalca),
        icon: <SaveMoneyEuroIcon className="size-5" />,
        color: "red",
      },
      {
        label: t("term.ozp"),
        value: fmt.eur(ozp),
        icon: <HealthIcon className="size-5" />,
        color: "red",
      },
      {
        label: t("term.incomeTax"),
        tooltip: t("breakdown.foreign.incomeTax.tooltip", {
          base: fmt.eur(davcnaOsnova),
        }),
        value: fmt.eur(dohodnina),
        subValue: t("breakdown.marginalRate", { rate: fmt.rate(mejnaStopnja) }),
        icon: <BankIcon className="size-5" />,
        color: "red",
      },
    ]),
    ...stroskiItems(i18n, sharedInputs, t("breakdown.expenses.notDeductible")),
    ostaneTiRacunItem(i18n, {
      ostane: cistiPrihodki,
      prihodki,
      prihodkiLabel: t("breakdown.grossSalary"),
      kakoGaDobis: t("breakdown.payout.foreignEmployer"),
      stroski: sharedInputs.expenses,
      odbitki: [
        {
          label: t("term.contributions"),
          znesek: prispevkiZavarovanca + prispevkiDelodajalca + ozp,
        },
        { label: t("term.incomeTax"), znesek: dohodnina },
      ],
    }),
  ];

  return <TreeBreakdown items={treeData} />;
}
