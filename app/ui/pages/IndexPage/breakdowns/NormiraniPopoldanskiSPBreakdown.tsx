import { BankIcon, CapStraightIcon } from "hugeicons-react";
import type { IncomeTaxBrackets } from "~/constants/types";
import type { I18n } from "~/i18n/i18n";
import { useI18n } from "~/i18n/react";
import {
  TreeBreakdown,
  type TreeItem,
} from "~/ui/common/TreeBreakdown/TreeBreakdown";
import izracunDohodnine from "~/utils/dohodnina";
import { getNormiraniPopoldanskiSPData } from "~/utils/taxCalculator/normiraniPopoldanskiSp";
import {
  davkiInPrispevkiItem,
  getPopoldanskiPrispevkiTreeItem,
  ostaneTiRacunItem,
  razrediItems,
  stroskiItems,
} from "~/utils/treedata";
import type { BreakdownProps } from "./types";

// »Do 12.500 € prihodkov« / »Nad 30.000 € prihodkov« za vsak pas
function getPasLabel(
  { t, fmt }: I18n,
  pasovi: IncomeTaxBrackets,
  index: number
) {
  const { maxNumber } = pasovi[index];
  if (maxNumber) {
    return t("breakdown.band.upTo", { amount: fmt.eur(maxNumber) });
  }
  return t("breakdown.band.over", {
    amount: fmt.eur(pasovi[index - 1]?.maxNumber ?? 0),
  });
}

export function NormiraniPopoldanskiSPBreakdown({
  currentSettings,
  sharedInputs,
}: BreakdownProps) {
  const i18n = useI18n();
  const { t, fmt } = i18n;
  const { normiranPopoldanskiOdhodki, normiranPopoldanskiTaxBrackets } =
    currentSettings;
  const {
    totalTax,
    normiraniTax,
    normiraniOdhodki,
    taxBase,
    prispevki,
    cistiPrihodki,
  } = getNormiraniPopoldanskiSPData(sharedInputs, currentSettings);
  const { bracket } = izracunDohodnine(taxBase, normiranPopoldanskiTaxBrackets);
  const prihodki = sharedInputs.revenue;

  const treeData: TreeItem[] = [
    davkiInPrispevkiItem(i18n, totalTax, prihodki, [
      {
        label: t("term.incomeTax"),
        tooltip: t("breakdown.incomeTax.final"),
        value: fmt.eur(normiraniTax),
        icon: <BankIcon className="size-5" />,
        color: "red",
        children: [
          {
            label: t("term.taxBase"),
            value: fmt.eur(taxBase),
            icon: <CapStraightIcon className="size-5" />,
            color: "gray",
            description: t("breakdown.taxBase.deemed"),
            children: [
              {
                label: t("term.deemedExpenses"),
                value: fmt.eur(normiraniOdhodki),
                color: "blue",
                children: normiranPopoldanskiOdhodki.map((pas, index) => ({
                  label: getPasLabel(i18n, normiranPopoldanskiOdhodki, index),
                  value: fmt.rate(pas.percentage),
                  color: "gray" as const,
                })),
              },
            ],
          },
          ...razrediItems(i18n, bracket),
        ],
      },
      getPopoldanskiPrispevkiTreeItem(i18n, prispevki),
    ]),
    ...stroskiItems(i18n, sharedInputs, t("breakdown.expenses.deemedInstead")),
    ostaneTiRacunItem(i18n, {
      ostane: cistiPrihodki,
      prihodki,
      prihodkiLabel: t("breakdown.spRevenue"),
      kakoGaDobis: t("breakdown.payout.sideSp"),
      stroski: sharedInputs.expenses,
      odbitki: [
        { label: t("breakdown.flatContributions"), znesek: prispevki.skupaj },
        { label: t("term.incomeTax"), znesek: normiraniTax },
      ],
    }),
  ];

  return <TreeBreakdown items={treeData} />;
}
