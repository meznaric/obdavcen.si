import {
  navideznaOdsvojitevDni,
  obrestiDepozitiOprostitev,
  obrestiStopnja,
} from "~/constants/2026/vlaganje";
import type { I18n } from "~/i18n/i18n";
import { lestvicaPoLetih, oprostitevPoLetih } from "../stopnje";
import { viri, type Vir } from "./viri";

export type Zmota = {
  id: string;
  zmota: string;
  resnica: string;
  viri: Vir[];
};

/** Pogoste zmote in kaj o njih pravijo FURS in zakoni, v jeziku strani. */
export function zmote(i18n: I18n): Zmota[] {
  const { t, fmt } = i18n;
  return [
    {
      id: "stare-stopnje",
      zmota: t("etf.myths.oldRates.myth"),
      resnica: t("etf.myths.oldRates.fact", { scale: lestvicaPoLetih(i18n) }),
      viri: [viri.fursOpis, viri.zdoh132],
    },
    {
      id: "akumulacijski-brez-davka",
      zmota: t("etf.myths.accumulating.myth"),
      resnica: t("etf.myths.accumulating.fact", { years: oprostitevPoLetih }),
      viri: [viri.fursOpis],
    },
    {
      id: "tuji-posrednik",
      zmota: t("etf.myths.foreignBroker.myth"),
      resnica: t("etf.myths.foreignBroker.fact"),
      viri: [viri.fursOpis, viri.tujiRacuniNovica],
    },
    {
      id: "prenos-izgube",
      zmota: t("etf.myths.carryForward.myth"),
      resnica: t("etf.myths.carryForward.fact"),
      viri: [viri.fursOpis, viri.zdoh97],
    },
    {
      id: "prodaj-kupi-nazaj",
      zmota: t("etf.myths.washSale.myth"),
      resnica: t("etf.myths.washSale.fact", { days: navideznaOdsvojitevDni }),
      viri: [viri.navideznaOdsvojitev, viri.zdoh97],
    },
    {
      id: "obresti-1000",
      zmota: t("etf.myths.interestExemption.myth", {
        amount: fmt.eurOrCents(obrestiDepozitiOprostitev),
      }),
      resnica: t("etf.myths.interestExemption.fact", { rate: fmt.rate(obrestiStopnja) }),
      viri: [viri.fursOpis, viri.zdoh133],
    },
    {
      id: "male-dividende",
      zmota: t("etf.myths.smallDividends.myth"),
      resnica: t("etf.myths.smallDividends.fact"),
      viri: [viri.divNavodilo, viri.fursDividende],
    },
  ];
}
