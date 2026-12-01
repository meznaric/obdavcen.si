import { BankIcon, CapStraightIcon } from "hugeicons-react";
import {
  TreeBreakdown,
  type TreeItem,
} from "~/ui/common/TreeBreakdown/TreeBreakdown";
import izracunDohodnine from "~/utils/dohodnina";
import { useI18n } from "~/i18n/react";
import { getNormiraniSPData } from "~/utils/taxCalculator/normiraniSp";
import {
  davkiInPrispevkiItem,
  normiraniPasoviItems,
  ostaneTiRacunItem,
  razrediItems,
  spPrispevkiItem,
  stroskiItems,
} from "~/utils/treedata";
import type { BreakdownProps } from "./types";

export function NormiraniSPBreakdown({
  currentSettings,
  sharedInputs,
}: BreakdownProps) {
  const i18n = useI18n();
  const { t, fmt } = i18n;
  const {
    totalTax,
    normiraniTax,
    taxBase,
    prispevki,
    lanskiPrispevki,
    zavarovalnaOsnova,
    dobicek,
    prispevkiRate,
    cistiPrihodki,
    expenses: normiraniOdhodki,
  } = getNormiraniSPData(sharedInputs, currentSettings);
  const { bracket } = izracunDohodnine(
    taxBase,
    currentSettings.normiranTaxBrackets
  );
  const prihodki = sharedInputs.revenue;

  const treeData: TreeItem[] = [
    davkiInPrispevkiItem(i18n, totalTax, prihodki, [
      {
        label: t("term.incomeTax"),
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
                tooltip:
                  prihodki > 0
                    ? t("breakdown.deemedExpenses.share", {
                        share: fmt.share(normiraniOdhodki / prihodki),
                      })
                    : undefined,
                value: fmt.eur(normiraniOdhodki),
                color: "blue",
                children: normiraniPasoviItems(i18n, currentSettings.normiranOdhodki),
              },
            ],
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
    ...stroskiItems(i18n, sharedInputs, t("breakdown.expenses.deemedInstead")),
    ostaneTiRacunItem(i18n, {
      ostane: cistiPrihodki,
      prihodki,
      kakoGaDobis: t("breakdown.payout.sp"),
      stroski: sharedInputs.expenses,
      odbitki: [
        { label: t("term.contributions"), znesek: prispevki },
        { label: t("term.incomeTax"), znesek: normiraniTax },
      ],
    }),
  ];

  return <TreeBreakdown items={treeData} />;
}
