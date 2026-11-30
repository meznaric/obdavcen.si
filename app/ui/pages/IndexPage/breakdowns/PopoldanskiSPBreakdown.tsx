import {
  BankIcon,
  CalculateIcon,
  CapStraightIcon,
  Layers02Icon,
} from "hugeicons-react";
import {
  TreeBreakdown,
  type TreeItem,
} from "~/ui/common/TreeBreakdown/TreeBreakdown";
import { useI18n } from "~/i18n/react";
import { getPopoldanskiSPData } from "~/utils/taxCalculator/popoldanskiSp";
import {
  davkiInPrispevkiItem,
  getPopoldanskiPrispevkiTreeItem,
  ostaneTiRacunItem,
  stroskiItems,
} from "~/utils/treedata";
import type { BreakdownProps } from "./types";

export function PopoldanskiSPBreakdown({
  currentSettings,
  sharedInputs,
}: BreakdownProps) {
  const i18n = useI18n();
  const { t, fmt } = i18n;
  const {
    totalTax,
    dohodnina,
    davcnaOsnovaSP,
    dohodninaSamoPlaca,
    dohodninaSkupaj,
    mejnaStopnja,
    prispevki,
    cistiPrihodki,
  } = getPopoldanskiSPData(sharedInputs, currentSettings);
  const prihodki = sharedInputs.revenue;

  const treeData: TreeItem[] = [
    davkiInPrispevkiItem(i18n, totalTax, prihodki, [
      {
        label: t("breakdown.side.incomeTax"),
        tooltip: t("breakdown.side.incomeTax.tooltip"),
        value: fmt.eur(dohodnina),
        icon: <BankIcon className="size-5" />,
        color: "red",
        children: [
          {
            label: t("breakdown.side.taxBase"),
            value: fmt.eur(davcnaOsnovaSP),
            icon: <CapStraightIcon className="size-5" />,
            color: "gray",
            description: t("breakdown.side.taxBase.description"),
          },
          {
            label: t("breakdown.side.taxTotal"),
            value: fmt.eur(dohodninaSkupaj),
            icon: <Layers02Icon className="size-5" />,
            color: "gray",
          },
          {
            label: t("breakdown.side.taxSalaryOnly"),
            value: fmt.eur(dohodninaSamoPlaca),
            icon: <Layers02Icon className="size-5" />,
            color: "gray",
          },
          {
            label: t("term.marginalRate"),
            value: fmt.rate(mejnaStopnja),
            icon: <CalculateIcon className="size-5" />,
            color: "gray",
          },
        ],
      },
      getPopoldanskiPrispevkiTreeItem(i18n, prispevki),
    ]),
    ...stroskiItems(i18n, sharedInputs, t("breakdown.expenses.lowerTaxBase")),
    ostaneTiRacunItem(i18n, {
      ostane: cistiPrihodki,
      prihodki,
      prihodkiLabel: t("breakdown.spRevenue"),
      kakoGaDobis: t("breakdown.payout.sideSp"),
      stroski: sharedInputs.expenses,
      odbitki: [
        { label: t("breakdown.flatContributions"), znesek: prispevki.skupaj },
        { label: t("breakdown.side.incomeTax"), znesek: dohodnina },
      ],
    }),
  ];

  return <TreeBreakdown items={treeData} />;
}
