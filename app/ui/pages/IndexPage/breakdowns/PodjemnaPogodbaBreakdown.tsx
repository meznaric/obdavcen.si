import { BankIcon, HealthIcon, SaveMoneyEuroIcon } from "hugeicons-react";
import {
  TreeBreakdown,
  type TreeItem,
} from "~/ui/common/TreeBreakdown/TreeBreakdown";
import { useI18n } from "~/i18n/react";
import { getPodjemnaPogodbaData } from "~/utils/taxCalculator/podjemnaPogodba";
import {
  davkiInPrispevkiItem,
  ostaneTiRacunItem,
  stroskiItems,
} from "~/utils/treedata";
import type { BreakdownProps } from "./types";

export function PodjemnaPogodbaBreakdown({
  currentSettings,
  sharedInputs,
}: BreakdownProps) {
  const i18n = useI18n();
  const { t, fmt } = i18n;
  const {
    totalTax,
    cistiPrihodki,
    normiraniStroski,
    osnova,
    pizPrejemnik,
    pizIzplacevalec,
    zz,
    dolgotrajnaOskrba,
    prispevkiOdPogodbe,
    zzSamoplacnik,
    doSamoplacnik,
    ozp,
    dohodnina,
    davcnaOsnova,
    mejnaStopnja,
  } = getPodjemnaPogodbaData(sharedInputs, currentSettings);
  const prihodki = sharedInputs.revenue;
  const normiraniDelez = fmt.rate(currentSettings.pogodbaNormiraniStroski);

  const treeData: TreeItem[] = [
    davkiInPrispevkiItem(i18n, totalTax, prihodki, [
      {
        label: t("breakdown.contract.contributions"),
        tooltip: t("breakdown.contract.contributions.tooltip", {
          base: fmt.eur(osnova),
          rate: normiraniDelez,
        }),
        value: fmt.eur(prispevkiOdPogodbe),
        icon: <SaveMoneyEuroIcon className="size-5" />,
        color: "red",
        children: [
          {
            label: t("breakdown.contract.pensionRecipient"),
            value: fmt.eur(pizPrejemnik),
            subValue: fmt.rate(currentSettings.pogodbaPIZPrejemnik),
            color: "red",
          },
          {
            label: t("breakdown.contract.pensionPayer"),
            tooltip: t("breakdown.contract.pensionPayer.tooltip"),
            value: fmt.eur(pizIzplacevalec),
            subValue: fmt.rate(currentSettings.pogodbaPIZIzplacevalec),
            color: "red",
          },
          {
            label: t("term.health"),
            value: fmt.eur(zz),
            subValue: fmt.rate(currentSettings.pogodbaZZ),
            color: "red",
          },
          {
            label: t("term.longTermCare"),
            value: fmt.eur(dolgotrajnaOskrba),
            subValue: osnova > 0 ? fmt.rate(dolgotrajnaOskrba / osnova) : undefined,
            color: dolgotrajnaOskrba > 0 ? "red" : "gray",
            muted: dolgotrajnaOskrba <= 0,
          },
        ],
      },
      {
        label: t("breakdown.contract.selfHealth"),
        tooltip: t("breakdown.contract.selfHealth.tooltip"),
        value: fmt.eur(zzSamoplacnik),
        icon: <HealthIcon className="size-5" />,
        color: "red",
      },
      {
        label: t("breakdown.contract.selfLongTermCare"),
        tooltip: t("breakdown.contract.selfLongTermCare.tooltip", {
          amount: fmt.cents(doSamoplacnik / 12),
        }),
        value: fmt.eur(doSamoplacnik),
        icon: <HealthIcon className="size-5" />,
        color: doSamoplacnik > 0 ? "red" : "gray",
        muted: doSamoplacnik <= 0,
      },
      {
        label: t("term.ozp"),
        value: fmt.eur(ozp),
        icon: <HealthIcon className="size-5" />,
        color: "red",
      },
      {
        label: t("term.incomeTax"),
        tooltip: t("breakdown.contract.incomeTax.tooltip", {
          base: fmt.eur(davcnaOsnova),
          deemed: fmt.eur(normiraniStroski),
        }),
        value: fmt.eur(dohodnina),
        subValue: t("breakdown.marginalRate", { rate: fmt.rate(mejnaStopnja) }),
        icon: <BankIcon className="size-5" />,
        color: "red",
      },
    ]),
    ...stroskiItems(
      i18n,
      sharedInputs,
      t("breakdown.expenses.contractDeemed", { rate: normiraniDelez })
    ),
    ostaneTiRacunItem(i18n, {
      ostane: cistiPrihodki,
      prihodki,
      prihodkiLabel: t("breakdown.contract.amount"),
      kakoGaDobis: t("breakdown.payout.contract"),
      stroski: sharedInputs.expenses,
      odbitki: [
        {
          label: t("term.contributions"),
          znesek: prispevkiOdPogodbe + zzSamoplacnik + doSamoplacnik + ozp,
        },
        { label: t("term.incomeTax"), znesek: dohodnina },
      ],
    }),
  ];

  return <TreeBreakdown items={treeData} />;
}
