import { ChartDecreaseIcon } from "hugeicons-react";
import {
  TreeBreakdown,
  type TreeItem,
} from "~/ui/common/TreeBreakdown/TreeBreakdown";
import { useI18n } from "~/i18n/react";
import { getDOOObZaposlitviData } from "~/utils/taxCalculator/dooObZaposlitvi";
import {
  davkiInPrispevkiItem,
  ostaneTiRacunItem,
  stroskiItems,
} from "~/utils/treedata";
import type { BreakdownProps } from "./types";

export function DOOObZaposlitviBreakdown({
  currentSettings,
  sharedInputs,
}: BreakdownProps) {
  const i18n = useI18n();
  const { t, fmt } = i18n;
  const {
    totalTax,
    dobicek,
    dobicekTax,
    dividendsTax,
    dividendsNet,
    cistiPrihodki,
  } = getDOOObZaposlitviData(sharedInputs, currentSettings);
  const prihodki = sharedInputs.revenue;

  const treeData: TreeItem[] = [
    davkiInPrispevkiItem(i18n, totalTax, prihodki, [
      {
        label: t("term.corporateTax"),
        tooltip: t("breakdown.corporateTax.profit", { amount: fmt.eur(dobicek) }),
        value: fmt.eur(dobicekTax),
        subValue: fmt.rate(currentSettings.ddpoTaxRate),
        icon: <ChartDecreaseIcon className="size-5" />,
        color: dobicekTax > 0 ? "red" : "gray",
        muted: dobicekTax <= 0,
      },
      {
        label: t("term.dividendTax"),
        value: fmt.eur(dividendsTax),
        subValue: fmt.rate(currentSettings.dividendsTaxRate),
        icon: <ChartDecreaseIcon className="size-5" />,
        color: dividendsTax > 0 ? "red" : "gray",
        muted: dividendsTax <= 0,
      },
    ]),
    ...stroskiItems(i18n, sharedInputs, t("breakdown.expenses.lowerProfit")),
    ostaneTiRacunItem(i18n, {
      ostane: cistiPrihodki,
      prihodki,
      kakoGaDobis:
        dividendsNet < 0
          ? t("breakdown.payout.dooJobLoss")
          : t("breakdown.payout.dooJob"),
      stroski: sharedInputs.expenses,
      odbitki: [
        { label: t("term.corporateTax"), znesek: dobicekTax },
        { label: t("term.dividendTax"), znesek: dividendsTax },
      ],
    }),
  ];

  return <TreeBreakdown items={treeData} />;
}
