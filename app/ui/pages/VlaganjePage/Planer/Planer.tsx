import { Calculator01Icon, InformationCircleIcon } from "hugeicons-react";
import {
  dividendeStopnja,
  dobicekIzKapitalaStopnje,
  inr,
  normiraniStroskiDelez,
  vlaganjeLeto,
} from "~/constants/2026/vlaganje";
import { useI18n } from "~/i18n/react";
import { Card } from "~/ui/common/Card/Card";
import { Text } from "~/ui/common/Text/Text";
import { pragoviLet } from "../stopnje";
import { GrafPoLetih } from "./GrafPoLetih";
import { PlanerRezultat } from "./PlanerRezultat";
import { PlanerVnos } from "./PlanerVnos";
import { usePlaner } from "./usePlaner";

export function Planer() {
  const { t, fmt } = useI18n();
  const planer = usePlaner();
  const { vnos, navaden, inr: rezultatInr, potek, posodobi } = planer;

  return (
    <section id="kalkulator" className="space-y-4 scroll-mt-4">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        <Card className="card-body lg:col-span-2">
          <Text variant="h2" as="h2" className="text-2xl flex items-center gap-2">
            <Calculator01Icon className="size-7 text-accent" />
            {t("etf.planner.title")}
          </Text>
          {/* grow-0: daisyUI v card-body raztegne odstavke (flex-grow). */}
          <Text variant="bodySmall" className="grow-0">
            {t("etf.planner.intro")}
          </Text>
          <PlanerVnos {...planer} />
          <Predpostavke />
        </Card>
        <Card className="card-body lg:col-span-3">
          <PlanerRezultat navaden={navaden} inr={rezultatInr} leta={vnos.leta} />
        </Card>
      </div>

      <Card className="card-body">
        <Text variant="h3" as="h3" className="text-xl">
          {t("etf.planner.byYear.title")}
        </Text>
        <Text variant="bodySmall">
          {t("etf.planner.byYear.body", {
            thresholds: fmt.list(pragoviLet.map(String)),
            topRate: fmt.rate(dobicekIzKapitalaStopnje[0].stopnja),
          })}
        </Text>
        <GrafPoLetih
          potek={potek}
          izbranoLeto={vnos.leta}
          onIzberi={(leta) => posodobi({ leta })}
        />
      </Card>
    </section>
  );
}

function Predpostavke() {
  const { t, fmt } = useI18n();
  const ns = fmt.rate(normiraniStroskiDelez);
  return (
    <details className="collapse collapse-arrow bg-base-200 text-sm">
      <summary className="collapse-title min-h-0 py-3 font-medium flex items-center gap-2">
        <InformationCircleIcon className="size-5 shrink-0" />
        {t("etf.planner.assumptions.title")}
      </summary>
      <div className="collapse-content">
        <ul className="list-disc pl-5 space-y-1">
          <li>{t("etf.planner.assumptions.returns")}</li>
          <li>{t("etf.planner.assumptions.taxShare")}</li>
          <li>
            {t("etf.planner.assumptions.dividends", {
              rate: fmt.rate(dividendeStopnja),
            })}
          </li>
          <li>{t("etf.planner.assumptions.fifo", { costs: ns })}</li>
          <li>{t("etf.planner.noFees")}</li>
          <li>
            {t("etf.planner.assumptions.inrLimits", {
              firstYear: fmt.eur(inr.prvoLetoLimit),
              yearly: fmt.eur(inr.letniLimit),
              special: fmt.eur(inr.posebniPodracunLetniLimit),
            })}
          </li>
          <li>{t("etf.planner.assumptions.rates", { year: vlaganjeLeto })}</li>
        </ul>
      </div>
    </details>
  );
}
