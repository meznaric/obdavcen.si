import {
  ChartDecreaseIcon,
  BankIcon,
  CapStraightIcon,
  Layers02Icon,
  SaveMoneyEuroIcon,
  Coins01Icon,
  Coins02Icon,
  CalculateIcon,
  HealthIcon,
  Invoice01Icon,
  Alert01Icon,
} from "hugeicons-react";
import {
  IncomeTaxBrackets,
  PrispevkiSettings,
  SharedInputs,
  YearSettings,
} from "~/constants/types";
import type { Locale } from "~/i18n/config";
import { intlLocales } from "~/i18n/format";
import type { I18n } from "~/i18n/i18n";
import { TreeItem } from "~/ui/common/TreeBreakdown/TreeBreakdown";
import {
  getZavarovanecRate,
  getDelodajalecRate,
  getPopoldanskiPrispevki,
  getOZPLetno,
} from "./prispevki";
import { getDOOPrispevkiSettings, type getDOOData } from "./taxCalculator/doo";

const iconClassName = "size-5";

// Prispevek po stopnji od osnove, npr. »PIZ 2.756 € / 15,5 %«
export function prispevekItem(
  { fmt }: I18n,
  label: string,
  rate: number,
  osnova: number
): TreeItem {
  return {
    label,
    subValue: fmt.rate(rate),
    value: fmt.eur(osnova * rate),
    color: "red",
  };
}

// Datum spremembe mesečnega zneska: »1. 3.« v slovenščini, »1 March« v angleščini
const datumSpremembe: Record<Locale, Intl.DateTimeFormatOptions> = {
  sl: { day: "numeric", month: "numeric" },
  en: { day: "numeric", month: "long" },
};

// Obvezni zdravstveni prispevek (OZP) – letni znesek in mesečni pavšali
export function ozpItem(i18n: I18n, settings: PrispevkiSettings): TreeItem {
  const { t, fmt, locale } = i18n;
  const datum = new Intl.DateTimeFormat(intlLocales[locale], datumSpremembe[locale]);
  const tooltip = settings.zavarovanecOZP
    .map(({ odMeseca, znesek }, index) =>
      index === 0
        ? t("term.perMonth", { amount: fmt.cents(znesek) })
        : t("breakdown.ozp.from", {
            amount: fmt.cents(znesek),
            date: datum.format(new Date(2000, odMeseca - 1, 1)),
          })
    )
    .join(", ");
  return {
    icon: <HealthIcon className={iconClassName} />,
    label: t("term.ozp"),
    tooltip,
    value: fmt.eur(getOZPLetno(settings)),
    color: "red",
  };
}

// Pavšalni prispevki popoldanskega s. p. (zavarovan na podlagi zaposlitve)
export function getPopoldanskiPrispevkiTreeItem(
  { t, fmt }: I18n,
  prispevki: ReturnType<typeof getPopoldanskiPrispevki>
): TreeItem {
  return {
    label: t("breakdown.flatContributions"),
    value: fmt.eur(prispevki.skupaj),
    icon: <SaveMoneyEuroIcon className={iconClassName} />,
    color: "red",
    children: [
      {
        label: t("breakdown.flat.pensionInjury"),
        tooltip: t("breakdown.flat.pensionInjury.tooltip"),
        value: fmt.eur(prispevki.piz),
        color: "red",
      },
      {
        label: t("breakdown.flat.healthInjury"),
        tooltip: t("breakdown.flat.healthInjury.tooltip"),
        value: fmt.eur(prispevki.zzPoskodbe),
        color: "red",
      },
      {
        icon: <HealthIcon className={iconClassName} />,
        label: t("term.health"),
        tooltip: t("breakdown.flat.health.tooltip"),
        value: fmt.eur(prispevki.zz),
        color: "red",
      },
      ...(prispevki.dolgotrajnaOskrba > 0
        ? [
            {
              label: t("term.longTermCare"),
              tooltip: t("breakdown.flat.longTermCare.tooltip"),
              value: fmt.eur(prispevki.dolgotrajnaOskrba),
              color: "red" as const,
            },
          ]
        : []),
    ],
  };
}

/*
  Najvišja raven drevesa ima enake vrstice kot trak v primerjavi:
  »Davki in prispevki«, »Stroški« in »Ostane ti«. Deleži so od prihodkov.
*/
export function davkiInPrispevkiItem(
  { t, fmt }: I18n,
  totalTax: number,
  prihodki: number,
  children: TreeItem[]
): TreeItem {
  return {
    label: t("term.taxesAndContributions"),
    value: fmt.eurShare(totalTax, prihodki),
    icon: <ChartDecreaseIcon className={iconClassName} />,
    color: "red",
    children,
  };
}

export function stroskiItems(
  { t, fmt }: I18n,
  sharedInputs: SharedInputs,
  tooltip?: string
): TreeItem[] {
  if (sharedInputs.expenses <= 0) return [];
  return [
    {
      label: t("term.expenses"),
      value: fmt.eurShare(sharedInputs.expenses, sharedInputs.revenue),
      icon: <Invoice01Icon className={iconClassName} />,
      color: "gray",
      tooltip,
    },
  ];
}

export function ostaneTiItem(
  { t, fmt }: I18n,
  ostane: number,
  prihodki: number,
  children?: TreeItem[],
  description?: string
): TreeItem {
  return {
    label: t("term.youKeep"),
    tooltip: t("breakdown.youKeep.tooltip"),
    value: fmt.eurShare(ostane, prihodki),
    subValue:
      ostane > 0 ? t("term.perMonth", { amount: fmt.eur(ostane / 12) }) : undefined,
    icon: <Coins02Icon className={iconClassName} />,
    color: ostane >= 0 ? "green" : "yellow",
    description,
    children: children && children.length > 0 ? children : undefined,
  };
}

/*
  »Ostane ti« pri oblikah, kjer ves denar dobiš v eni obliki (dvig dobička
  s. p., izplačilo pogodbe, plača): opis, kako ga dobiš, in račun od prihodkov
  do zneska. Postavke se seštejejo v »Ostane ti«, tako kot pri d. o. o. plača,
  dividende in povračila.
*/
export function ostaneTiRacunItem(
  i18n: I18n,
  {
    ostane,
    prihodki,
    kakoGaDobis,
    prihodkiLabel = i18n.t("term.revenue"),
    odbitki,
    stroski,
  }: {
    ostane: number;
    prihodki: number;
    kakoGaDobis: string;
    prihodkiLabel?: string;
    odbitki: { label: string; znesek: number }[];
    stroski: number;
  }
): TreeItem {
  const { t, fmt } = i18n;
  const racun: TreeItem[] = [
    {
      label: prihodkiLabel,
      value: fmt.eur(prihodki),
      icon: <Coins01Icon className={iconClassName} />,
      color: "gray",
    },
    ...(stroski > 0
      ? [
          {
            label: t("term.expenses"),
            value: fmt.eur(-stroski),
            icon: <Invoice01Icon className={iconClassName} />,
            color: "gray" as const,
          },
        ]
      : []),
    ...odbitki
      .filter(({ znesek }) => znesek >= 0.5)
      .map(({ label, znesek }) => ({
        label,
        value: fmt.eur(-znesek),
        icon: <ChartDecreaseIcon className={iconClassName} />,
        color: "red" as const,
      })),
  ];
  return ostaneTiItem(i18n, ostane, prihodki, racun, kakoGaDobis);
}

// Davčni razredi: »Do 72.000 €« / »Nad 72.000 €«, stopnja in plačani znesek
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

// Pasovi normiranih odhodkov z odstotkom za vsak pas
export function normiraniPasoviItems(
  i18n: I18n,
  pasovi: IncomeTaxBrackets
): TreeItem[] {
  return pasovi.map((pas, index) => ({
    label: getPasLabel(i18n, pasovi, index),
    value: i18n.fmt.rate(pas.percentage),
    color: "gray" as const,
  }));
}

export function razrediItems(
  { t, fmt }: I18n,
  bracket: (IncomeTaxBrackets[number] & { toPay: number })[]
): TreeItem[] {
  return bracket.map(({ percentage, toPay, maxNumber }, index) => ({
    label:
      bracket.length === 1
        ? t("breakdown.bracket.flat")
        : maxNumber
          ? t("breakdown.bracket.upTo", { amount: fmt.eur(maxNumber) })
          : t("breakdown.bracket.over", {
              amount: fmt.eur(bracket[index - 1]?.maxNumber ?? 0),
            }),
    subValue: fmt.rate(percentage),
    value: fmt.eur(toPay),
    icon: <Layers02Icon className={iconClassName} />,
    color: toPay > 0 ? ("red" as const) : ("gray" as const),
    muted: toPay <= 0,
  }));
}

/*
  Prispevki s. p. in normiranega s. p. (15. člen ZPIZ-2): OZP in prispevki od
  zavarovalne osnove. PIZ je izračunan kot ostanek, da se postavke seštejejo
  v skupni znesek tudi pri znižanih prispevkih za PIZ v prvih dveh letih.
*/
export function spPrispevkiItem({
  i18n,
  prispevki,
  zavarovalnaOsnova,
  prispevkiRate,
  lanskiPrispevki,
  dobicek,
  settings,
}: {
  i18n: I18n;
  prispevki: number;
  zavarovalnaOsnova: number;
  prispevkiRate: number;
  lanskiPrispevki: number;
  dobicek: number;
  settings: YearSettings;
}): TreeItem {
  const { t, fmt } = i18n;
  const s = settings;
  const odOsnove = zavarovalnaOsnova * prispevkiRate;
  const ostali = [
    {
      label: t("term.health"),
      rate: s.zavarovanecZZZSrate + s.delodajalecZZZSrate,
    },
    {
      label: t("term.parental"),
      rate: s.zavarovanecStarsevsko + s.delodajalecStarsevsko,
    },
    {
      label: t("term.unemployment"),
      rate: s.zavarovanecBrezposelnost + s.delodajalecBrezposelnost,
    },
    { label: t("term.injury"), rate: s.delodajalecPoskodbe },
    {
      label: t("term.longTermCare"),
      rate: s.zavarovanecDOrate + s.delodajalecDOrate,
    },
  ].filter(({ rate }) => rate > 0);
  const pizRate = Math.max(
    0,
    prispevkiRate - ostali.reduce((vsota, { rate }) => vsota + rate, 0)
  );

  return {
    label: t("term.contributions"),
    value: fmt.eur(prispevki),
    icon: <SaveMoneyEuroIcon className={iconClassName} />,
    color: "red",
    children: [
      ozpItem(i18n, settings),
      {
        label: t("term.insuranceBase"),
        tooltip: t("breakdown.insuranceBase.tooltip"),
        value: fmt.eur(zavarovalnaOsnova),
        icon: <CalculateIcon className={iconClassName} />,
        color: "gray",
        children: [
          {
            label: t("breakdown.profitForContributions"),
            value: fmt.eur(dobicek),
            color: "gray",
          },
          {
            label: t("breakdown.lastYearContributions"),
            tooltip: t("breakdown.lastYearContributions.tooltip"),
            value: fmt.eur(lanskiPrispevki),
            color: "gray",
          },
        ],
      },
      {
        label: t("breakdown.contributionsOnBase"),
        value: fmt.eur(odOsnove),
        subValue: fmt.rate(prispevkiRate),
        icon: <CalculateIcon className={iconClassName} />,
        color: "red",
        children: [
          prispevekItem(i18n, t("term.pension"), pizRate, zavarovalnaOsnova),
          ...ostali.map(({ label, rate }) =>
            prispevekItem(i18n, label, rate, zavarovalnaOsnova)
          ),
        ],
      },
    ],
  };
}

type DOOResult = ReturnType<typeof getDOOData> & {
  salaryGross1: number;
  // Če jih kalkulator vrne, jih uporabimo; sicer jih izračunamo iz zneskov
  prispevkiBase?: number;
  zavarovanecBase?: number;
};

// Osnovi za prispevke iz zneskov kalkulatorja (doo.ts):
//   iz plače   = osnovaZavarovanca × stopnjaZavarovanca + OZP
//   na plačo   = osnova × stopnjaDelodajalca + (osnova − osnovaZavarovanca) × stopnjaZavarovanca
function getDOOOsnove(result: DOOResult, settings: YearSettings) {
  const zavarovanecRate = getZavarovanecRate(getDOOPrispevkiSettings(settings));
  const delodajalecRate = getDelodajalecRate(getDOOPrispevkiSettings(settings));
  const ozp = result.gross1Tax > 0 ? getOZPLetno(settings) : 0;
  const zavarovanecBase =
    result.zavarovanecBase ??
    Math.max(0, (result.gross1Tax - ozp) / zavarovanecRate);
  const prispevkiBase =
    result.prispevkiBase ??
    (result.gross2Tax + zavarovanecBase * zavarovanecRate) /
      (delodajalecRate + zavarovanecRate);
  return { zavarovanecBase, prispevkiBase, ozp };
}

// Postavke z ničelno stopnjo (npr. zaposlovanje pri poslovodji) izpustimo
function brezNicelnih(i18n: I18n, items: TreeItem[]) {
  const nic = i18n.fmt.rate(0);
  return items.filter((item) => item.subValue !== nic);
}

function prispevkiZavarovancaItems(
  i18n: I18n,
  osnova: number,
  s: PrispevkiSettings
) {
  const { t } = i18n;
  return brezNicelnih(i18n, [
    prispevekItem(i18n, t("term.pension"), s.zavarovanecPIZrate, osnova),
    prispevekItem(i18n, t("term.health"), s.zavarovanecZZZSrate, osnova),
    prispevekItem(i18n, t("term.parental"), s.zavarovanecStarsevsko, osnova),
    prispevekItem(i18n, t("term.unemployment"), s.zavarovanecBrezposelnost, osnova),
    ...(s.zavarovanecDOrate > 0
      ? [prispevekItem(i18n, t("term.longTermCare"), s.zavarovanecDOrate, osnova)]
      : []),
  ]);
}

function prispevkiDelodajalcaItems(
  i18n: I18n,
  osnova: number,
  s: PrispevkiSettings
) {
  const { t } = i18n;
  return brezNicelnih(i18n, [
    prispevekItem(i18n, t("term.pension"), s.delodajalecPIZrate, osnova),
    prispevekItem(i18n, t("term.health"), s.delodajalecZZZSrate, osnova),
    prispevekItem(i18n, t("term.parental"), s.delodajalecStarsevsko, osnova),
    prispevekItem(i18n, t("term.unemployment"), s.delodajalecBrezposelnost, osnova),
    prispevekItem(i18n, t("term.injury"), s.delodajalecPoskodbe, osnova),
    ...(s.delodajalecDOrate > 0
      ? [prispevekItem(i18n, t("term.longTermCare"), s.delodajalecDOrate, osnova)]
      : []),
  ]);
}

export function getDOOTreeData({
  i18n,
  result,
  sharedInputs,
  currentSettings,
  oblika = "doo",
}: {
  i18n: I18n;
  result: DOOResult;
  sharedInputs: SharedInputs;
  currentSettings: YearSettings;
  // »slovenskiDelodajalec«: zaposlitev v slovenskem podjetju po istem računu,
  // brez davka od dobička in dividend; stroške plačaš iz neto plače
  oblika?: "doo" | "slovenskiDelodajalec";
}): TreeItem[] {
  const { t, fmt } = i18n;
  const zaposlitev = oblika === "slovenskiDelodajalec";
  const {
    totalTax,
    dohodnina,
    dohodninaBase,
    salaryGross1,
    salaryGross2,
    gross1Tax,
    gross2Tax,
    dobicekTax,
    dividendsTax,
    dividendsNet,
    salaryNet,
    cistiPrihodki,
    totalPrispevki,
    bracket,
    taxRelief,
    malicaLetna = 0,
    prevozniStroskiLetni = 0,
    regresLetni = 0,
    pdpzLetni = 0,
    olajsavaVzdrzevani = 0,
    bozicnicaNet = 0,
    bozicnicaEmployeeContrib = 0,
    bozicnicaEmployerContrib = 0,
    nagradaNet = 0,
    nagradaEmployeeContrib = 0,
    nagradaEmployerContrib = 0,
  } = result;
  const prihodki = sharedInputs.revenue;
  const isDruzbenikPoslovodja = currentSettings.dooDruzbenikPoslovodja === true;
  // Poslovodja brez pogodbe o zaposlitvi ne plačuje prispevkov za zaposlovanje
  const prispevkiSettings = getDOOPrispevkiSettings(currentSettings);
  const { zavarovanecBase, prispevkiBase, ozp } = getDOOOsnove(
    result,
    currentSettings
  );
  const zavarovanecRate = getZavarovanecRate(prispevkiSettings);
  const razlikaDoNajnizjeOsnove =
    Math.max(0, prispevkiBase - zavarovanecBase) * zavarovanecRate;

  // Pozitiven dobiček se izplača kot dividende, izgubo pokrije lastnik
  const izguba = dividendsNet < -0.5;

  const prispevkiChildren: TreeItem[] = [
    {
      label: t("breakdown.contributionBase"),
      value: fmt.eur(prispevkiBase),
      tooltip: isDruzbenikPoslovodja
        ? t("breakdown.contributionBase.director")
        : t("breakdown.contributionBase.employee"),
      icon: <CalculateIcon className={iconClassName} />,
      color: "gray",
    },
    {
      label: t("breakdown.employeeContributions"),
      tooltip: t("breakdown.employeeContributions.tooltip", {
        rate: fmt.rate(zavarovanecRate),
      }),
      value: fmt.eur(gross1Tax),
      icon: <SaveMoneyEuroIcon className={iconClassName} />,
      color: "red",
      children: [
        ...(ozp > 0 ? [ozpItem(i18n, currentSettings)] : []),
        ...prispevkiZavarovancaItems(i18n, zavarovanecBase, prispevkiSettings),
      ],
    },
    {
      label: t("breakdown.employerContributions"),
      tooltip: fmt.rate(getDelodajalecRate(prispevkiSettings)),
      value: fmt.eur(gross2Tax),
      icon: <SaveMoneyEuroIcon className={iconClassName} />,
      color: "red",
      children: [
        ...prispevkiDelodajalcaItems(i18n, prispevkiBase, prispevkiSettings),
        ...(razlikaDoNajnizjeOsnove >= 0.5
          ? [
              {
                label: t("breakdown.minimumBaseTopUp"),
                tooltip: t("breakdown.minimumBaseTopUp.tooltip"),
                value: fmt.eur(razlikaDoNajnizjeOsnove),
                color: "red" as const,
              },
            ]
          : []),
      ],
    },
    ...(bozicnicaEmployeeContrib + bozicnicaEmployerContrib > 0
      ? [
          {
            label: t("breakdown.christmasContributions"),
            tooltip: t("breakdown.bothContributions.tooltip"),
            value: fmt.eur(bozicnicaEmployeeContrib + bozicnicaEmployerContrib),
            icon: <SaveMoneyEuroIcon className={iconClassName} />,
            color: "red" as const,
          },
        ]
      : []),
    ...(nagradaEmployeeContrib + nagradaEmployerContrib > 0
      ? [
          {
            label: t("breakdown.bonusContributions"),
            tooltip: t("breakdown.bothContributions.tooltip"),
            value: fmt.eur(nagradaEmployeeContrib + nagradaEmployerContrib),
            icon: <SaveMoneyEuroIcon className={iconClassName} />,
            color: "red" as const,
          },
        ]
      : []),
  ];

  const ostaneChildren: TreeItem[] = [
    {
      label: t("term.netSalary"),
      value: fmt.eur(salaryNet),
      icon: <Coins01Icon className={iconClassName} />,
      color: "green",
      children: [
        {
          label: t("term.gross1"),
          value: fmt.eur(salaryGross1),
          color: "gray",
        },
        {
          label: t("term.gross2"),
          tooltip: t("breakdown.gross2.tooltip"),
          value: fmt.eur(salaryGross2),
          color: "gray",
        },
      ],
    },
    ...(izguba
      ? [
          {
            label: t("breakdown.companyLoss"),
            tooltip: t("breakdown.companyLoss.tooltip"),
            value: fmt.eur(dividendsNet),
            icon: <Alert01Icon className={iconClassName} />,
            color: "yellow" as const,
          },
        ]
      : dividendsNet >= 0.5
        ? [
            {
              label: t("term.dividends"),
              tooltip: t("breakdown.dividends.tooltip"),
              value: fmt.eur(dividendsNet),
              icon: <Coins01Icon className={iconClassName} />,
              color: "green" as const,
            },
          ]
        : []),
    ...[
      {
        amount: malicaLetna,
        label: t("term.meal"),
        tooltip: t("breakdown.meal.tooltip"),
      },
      {
        amount: prevozniStroskiLetni,
        label: t("term.commute"),
        tooltip: t("breakdown.commute.tooltip"),
      },
      {
        amount: regresLetni,
        label: t("term.holidayAllowance"),
        tooltip: t("breakdown.holidayAllowance.tooltip"),
      },
      {
        amount: pdpzLetni,
        label: t("term.pdpz"),
        tooltip: t("breakdown.pdpz.tooltip", {
          max: fmt.eur(currentSettings.pdpzMaxZnesek),
        }),
      },
      {
        amount: bozicnicaNet,
        label: t("term.christmasBonus"),
        tooltip: t("breakdown.christmasBonus.tooltip"),
      },
      {
        amount: nagradaNet,
        label: t("term.performanceBonus"),
        tooltip: t("breakdown.performanceBonus.tooltip"),
      },
    ]
      .filter(({ amount }) => amount > 0)
      .map(({ amount, label, tooltip }) => ({
        label,
        tooltip,
        value: fmt.eur(amount),
        icon: <Coins01Icon className={iconClassName} />,
        color: "green" as const,
      })),
    // Pri zaposlitvi stroške plačaš iz neto plače, zato jih tu odštejemo
    ...(zaposlitev && sharedInputs.expenses > 0
      ? [
          {
            label: t("term.expenses"),
            value: fmt.eur(-sharedInputs.expenses),
            icon: <Invoice01Icon className={iconClassName} />,
            color: "gray" as const,
          },
        ]
      : []),
  ];

  return [
    davkiInPrispevkiItem(i18n, totalTax, prihodki, [
      {
        label: t("term.incomeTax"),
        color: "red",
        value: fmt.eur(dohodnina),
        icon: <BankIcon className={iconClassName} />,
        children: [
          {
            label: t("term.taxBase"),
            value: fmt.eur(dohodninaBase),
            icon: <CapStraightIcon className={iconClassName} />,
            color: "gray",
            description: t("breakdown.taxBase.salary"),
            children: [
              {
                label: t("term.generalRelief"),
                color: "blue",
                value: fmt.eur(taxRelief),
              },
              ...(olajsavaVzdrzevani > 0
                ? [
                    {
                      label: t("term.dependantsRelief"),
                      color: "blue" as const,
                      value: fmt.eur(olajsavaVzdrzevani),
                    },
                  ]
                : []),
            ],
          },
          ...razrediItems(i18n, bracket),
        ],
      },
      {
        label: t("term.contributions"),
        color: "red",
        value: fmt.eur(totalPrispevki),
        icon: <SaveMoneyEuroIcon className={iconClassName} />,
        children: prispevkiChildren,
      },
      ...(zaposlitev
        ? []
        : [
            {
              label: t("term.corporateTax"),
              tooltip: t("breakdown.corporateTax.tooltip"),
              subValue: fmt.rate(currentSettings.ddpoTaxRate),
              value: fmt.eur(dobicekTax),
              icon: <ChartDecreaseIcon className={iconClassName} />,
              color: dobicekTax > 0.5 ? ("red" as const) : ("gray" as const),
              muted: dobicekTax <= 0.5,
            },
            {
              label: t("term.dividendTax"),
              subValue: fmt.rate(currentSettings.dividendsTaxRate),
              value: fmt.eur(dividendsTax),
              icon: <ChartDecreaseIcon className={iconClassName} />,
              color:
                dividendsTax > 0.5 ? ("red" as const) : ("gray" as const),
              muted: dividendsTax <= 0.5,
            },
          ]),
    ]),
    ...stroskiItems(
      i18n,
      sharedInputs,
      zaposlitev
        ? t("breakdown.expenses.notDeductible")
        : t("breakdown.expenses.lowerProfit")
    ),
    ostaneTiItem(
      i18n,
      cistiPrihodki,
      prihodki,
      ostaneChildren,
      zaposlitev
        ? t("breakdown.payout.slovenianEmployer")
        : t("breakdown.payout.doo")
    ),
  ];
}
