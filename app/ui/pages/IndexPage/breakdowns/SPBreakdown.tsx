import { BankIcon, CapStraightIcon } from "hugeicons-react";
import {
  TreeBreakdown,
  type TreeItem,
} from "~/ui/common/TreeBreakdown/TreeBreakdown";
import { useI18n } from "~/i18n/react";
import { getSPData } from "~/utils/taxCalculator/sp";
import {
  davkiInPrispevkiItem,
  ostaneTiRacunItem,
  razrediItems,
  spPrispevkiItem,
  stroskiItems,
} from "~/utils/treedata";
import type { BreakdownProps } from "./types";

export function SPBreakdown({ currentSettings, sharedInputs }: BreakdownProps) {
  const i18n = useI18n();
  const { t, fmt } = i18n;
  const {
    totalTax,
    taxBase,
    dohodnina,
    prispevki,
    lanskiPrispevki,
    zavarovalnaOsnova,
    dobicek,
    bracket,
    prispevkiRate,
    cistiPrihodki,
    taxRelief,
    olajsavaVzdrzevani,
    pdpzOlajsava,
  } = getSPData(sharedInputs, currentSettings);
  const prihodki = sharedInputs.revenue;

  const odbitki: TreeItem[] = [
    { label: t("term.expenses"), value: fmt.eur(sharedInputs.expenses) },
    { label: t("term.contributions"), value: fmt.eur(prispevki) },
    { label: t("term.generalRelief"), value: fmt.eur(taxRelief) },
    {
      label: t("term.dependantsRelief"),
      value: fmt.eur(olajsavaVzdrzevani),
      hidden: olajsavaVzdrzevani <= 0,
    },
    {
      label: t("breakdown.pdpzRelief"),
      value: fmt.eur(pdpzOlajsava),
      hidden: pdpzOlajsava <= 0,
    },
  ]
    .filter((item) => !("hidden" in item && item.hidden))
    .map(({ label, value }) => ({ label, value, color: "blue" as const }));

  const treeData: TreeItem[] = [
    davkiInPrispevkiItem(i18n, totalTax, prihodki, [
      {
        label: t("term.incomeTax"),
        color: "red",
        value: fmt.eur(dohodnina),
        icon: <BankIcon className="size-5" />,
        children: [
          {
            label: t("term.taxBase"),
            value: fmt.eur(taxBase),
            icon: <CapStraightIcon className="size-5" />,
            color: "gray",
            description: t("breakdown.taxBase.sp"),
            children: odbitki,
          },
          ...razrediItems(i18n, bracket),
        ],
      },
      spPrispevkiItem({
        i18n,
        prispevki,
        zavarovalnaOsnova,
        prispevkiRate,
        lanskiPrispevki,
        dobicek,
        settings: currentSettings,
      }),
    ]),
    ...stroskiItems(i18n, sharedInputs, t("breakdown.expenses.lowerTaxBase")),
    ostaneTiRacunItem(i18n, {
      ostane: cistiPrihodki,
      prihodki,
      kakoGaDobis: t("breakdown.payout.sp"),
      stroski: sharedInputs.expenses,
      odbitki: [
        { label: t("term.contributions"), znesek: prispevki },
        { label: t("term.incomeTax"), znesek: dohodnina },
      ],
    }),
  ];

  return <TreeBreakdown items={treeData} />;
}
