import { Link } from "react-router";
import {
  dividendeStopnja,
  eOddajaObveznaNad,
  globe,
  izvedeniInstrumentiPrvoLeto2025,
  izvedeniInstrumentiStopnja2026,
  obrestiDepozitiOprostitev,
  obrestiStopnja,
  rokNapovedi,
  rokOdlocbe,
  rokPlacilaDni,
  samoprijavaObresti,
  vlaganjeLeto,
  vlaganjePreverjeno,
  zdaDividendeKonvencija,
} from "~/constants/2026/vlaganje";
import { intlLocales } from "~/i18n/format";
import type { I18n } from "~/i18n/i18n";
import { T } from "~/i18n/react";
import type { FaqVnos } from "./faq";
import { Primer } from "./gradniki";
import {
  st,
  stopnjaPoLetih,
  p6,
  p6r,
  p7dividenda,
  p7z,
  p7brez,
  p9,
  p12,
  p13,
  p16v,
  p16,
} from "./primeri";
import { viri } from "./viri";

const krepko = <strong />;

// Napoved, tečaj, zamuda, dividende, obresti, CFD in kripto (druga polovica).
export function vprasanjaNapovedInDividende(i18n: I18n): FaqVnos[] {
  const { t, fmt } = i18n;
  // Zneski v dolarjih in tečaji; valuta je v besedilu (»1.000 USD«, »$1,000«).
  const stevilo = (vrednost: number, decimalke = 0) =>
    new Intl.NumberFormat(intlLocales[i18n.locale], {
      useGrouping: "always",
      minimumFractionDigits: decimalke,
    }).format(vrednost);
  const rok = fmt.dayMonth(rokNapovedi.dan, rokNapovedi.mesec);

  return [
    {
      id: "doh-kdvp-rok",
      skupina: "prodaja",
      vprasanje: t("etf.faq.doh-kdvp-rok.question"),
      odgovor: t("etf.faq.doh-kdvp-rok.answer", {
        deadline: rok,
        transactions: eOddajaObveznaNad.kdvpPoslov,
        assessmentBy: fmt.dayMonth(rokOdlocbe.dan, rokOdlocbe.mesec),
        days: rokPlacilaDni,
      }),
      pravilo: (
        <ul>
          <li>{t("etf.faq.doh-kdvp-rok.rule1")}</li>
          <li>{t("etf.faq.doh-kdvp-rok.rule2")}</li>
          <li>{t("etf.faq.doh-kdvp-rok.rule3")}</li>
          <li>{t("etf.faq.doh-kdvp-rok.rule4")}</li>
          <li>{t("etf.faq.doh-kdvp-rok.rule5")}</li>
        </ul>
      ),
      primer: (
        <Primer
          uvod={t("etf.faq.doh-kdvp-rok.example.intro")}
          vrstice={[
            {
              oznaka: t("etf.faq.doh-kdvp-rok.example.deadline"),
              vrednost: fmt.date("2027-03-01"),
              poudarek: "krepko",
            },
            {
              oznaka: t("etf.faq.doh-kdvp-rok.example.assessment"),
              vrednost: t("etf.faq.doh-kdvp-rok.example.assessmentBy", {
                date: fmt.date("2027-04-30"),
              }),
            },
            {
              oznaka: t("etf.faq.doh-kdvp-rok.example.payment"),
              vrednost: t("etf.faq.doh-kdvp-rok.example.paymentWithin", {
                days: rokPlacilaDni,
              }),
            },
          ]}
        />
      ),
      viri: [viri.fursOdsvojitev, viri.javniPoziv, viri.kdvpEdavki, viri.evrocanje],
    },
    {
      id: "tecaj",
      skupina: "prodaja",
      vprasanje: t("etf.faq.tecaj.question"),
      odgovor: t("etf.faq.tecaj.answer"),
      pravilo: (
        <ul>
          <li>{t("etf.faq.tecaj.rule1")}</li>
          <li>{t("etf.faq.tecaj.rule2")}</li>
          <li>{t("etf.faq.tecaj.rule3")}</li>
        </ul>
      ),
      primer: (
        <Primer
          uvod={t("etf.faq.tecaj.example.intro", {
            usd: stevilo(p6.usd),
            oneEuro: fmt.eur(1),
            buyRate: stevilo(p6.tecajNakup, 2),
            sellRate: stevilo(p6.tecajProdaja, 2),
          })}
          vrstice={[
            {
              oznaka: t("etf.faq.tecaj.example.buy"),
              vrednost: fmt.eurOrCents(p6.usd / p6.tecajNakup),
            },
            {
              oznaka: t("etf.faq.tecaj.example.sell"),
              vrednost: fmt.eurOrCents(p6.usd / p6.tecajProdaja),
            },
            {
              oznaka: t("etf.faq.tecaj.example.gain"),
              vrednost: fmt.eurOrCents(p6r.dobicek),
              poudarek: "krepko",
            },
            {
              oznaka: t("etf.faq.tecaj.example.base"),
              vrednost: fmt.eurOrCents(p6r.davcnaOsnova),
            },
            {
              oznaka: t("etf.faq.tecaj.example.tax", { rate: fmt.rate(st[0].stopnja) }),
              vrednost: fmt.eurOrCents(p6r.davek),
              poudarek: "davek",
            },
          ]}
        />
      ),
      viri: [viri.kdvpNavodilo, viri.divNavodilo],
    },
    {
      id: "zamuda",
      skupina: "prodaja",
      vprasanje: t("etf.faq.zamuda.question"),
      odgovor: t("etf.faq.zamuda.answer", { interest: fmt.rate(samoprijavaObresti) }),
      pravilo: (
        <ul>
          <li>
            <T
              id="etf.faq.zamuda.rule1"
              values={{ interest: fmt.rate(samoprijavaObresti) }}
              tags={{ b: krepko }}
            />
          </li>
          <li>
            <T id="etf.faq.zamuda.rule2" tags={{ b: krepko }} />
          </li>
          <li>
            <T id="etf.faq.zamuda.rule3" tags={{ b: krepko }} />
          </li>
          <li>
            {t("etf.faq.zamuda.rule4", {
              lateFrom: fmt.eurOrCents(globe.napoved.od),
              lateTo: fmt.eurOrCents(globe.napoved.do),
              wrongFrom: fmt.eurOrCents(globe.napacniPodatki.od),
              wrongTo: fmt.eurOrCents(globe.napacniPodatki.do),
            })}
          </li>
        </ul>
      ),
      primer: (
        <Primer
          uvod={t("etf.faq.zamuda.example.intro")}
          vrstice={[
            {
              oznaka: t("etf.faq.zamuda.example.file"),
              vrednost: t("etf.faq.zamuda.example.fileValue"),
            },
            {
              oznaka: t("etf.faq.zamuda.example.interest"),
              vrednost: t("etf.faq.zamuda.example.interestValue", {
                rate: fmt.rate(samoprijavaObresti),
              }),
            },
            {
              oznaka: t("etf.faq.zamuda.example.fine"),
              vrednost: t("etf.faq.zamuda.example.fineValue"),
              poudarek: "ostane",
            },
          ]}
        />
      ),
      viri: [viri.kdvpNavodilo, viri.javniPoziv, viri.divNavodilo, viri.zdavp],
    },
    {
      id: "dohodnina",
      skupina: "prodaja",
      vprasanje: t("etf.faq.dohodnina.question"),
      odgovor: t("etf.faq.dohodnina.answer"),
      pravilo: (
        <ul>
          <li>{t("etf.faq.dohodnina.rule1")}</li>
          <li>{t("etf.faq.dohodnina.rule2")}</li>
          <li>
            <T
              id="etf.faq.dohodnina.rule3"
              tags={{ link: <Link to={i18n.href("home")} className="link" /> }}
            />
          </li>
        </ul>
      ),
      primer: (
        <Primer
          uvod={t("etf.faq.dohodnina.example.intro", {
            years: p16v.leta,
            buy: fmt.eurOrCents(p16v.nakup),
            sell: fmt.eurOrCents(p16v.prodaja),
          })}
          vrstice={[
            {
              oznaka: t("etf.faq.dohodnina.example.base"),
              vrednost: fmt.eurOrCents(p16.davcnaOsnova),
            },
            {
              oznaka: t("etf.faq.dohodnina.example.tax", {
                rate: fmt.rate(stopnjaPoLetih(p16v.leta)),
              }),
              vrednost: fmt.eurOrCents(p16.davek),
              poudarek: "davek",
            },
            {
              oznaka: t("etf.faq.dohodnina.example.incomeTax"),
              vrednost: fmt.eurOrCents(0),
            },
          ]}
        />
      ),
      viri: [viri.fursOpis],
    },
    {
      id: "dividende",
      skupina: "dividende-obresti",
      vprasanje: t("etf.faq.dividende.question"),
      odgovor: t("etf.faq.dividende.answer", {
        rate: fmt.rate(dividendeStopnja),
        usTreaty: fmt.rate(zdaDividendeKonvencija),
      }),
      pravilo: (
        <ul>
          <li>
            {t("etf.faq.dividende.rule1", {
              deadline: rok,
              payouts: eOddajaObveznaNad.divIzplacil,
            })}
          </li>
          <li>{t("etf.faq.dividende.rule2")}</li>
          <li>{t("etf.faq.dividende.rule3")}</li>
          <li>{t("etf.faq.dividende.rule4")}</li>
        </ul>
      ),
      primer: (
        <Primer
          uvod={t("etf.faq.dividende.example.intro", {
            eur: fmt.eurOrCents(p7dividenda),
          })}
          vrstice={[
            {
              oznaka: t("etf.faq.dividende.example.sloTax", {
                rate: fmt.rate(dividendeStopnja),
              }),
              vrednost: fmt.eurOrCents(p7z.davekSlo),
            },
            {
              oznaka: t("etf.faq.dividende.example.withW8", {
                usRate: fmt.rate(zdaDividendeKonvencija),
              }),
              vrednost: fmt.eurOrCents(p7z.doplacilo),
            },
            {
              oznaka: t("etf.faq.dividende.example.withW8Total"),
              vrednost: fmt.eurOrCents(p7z.skupajPlacano),
              poudarek: "davek",
            },
            {
              oznaka: t("etf.faq.dividende.example.withoutW8", {
                withheld: fmt.eurOrCents(p7brez.skupajPlacano - p7brez.doplacilo),
              }),
              vrednost: fmt.eurOrCents(p7brez.doplacilo),
            },
            {
              oznaka: t("etf.faq.dividende.example.withoutW8Total"),
              vrednost: fmt.eurOrCents(p7brez.skupajPlacano),
              poudarek: "davek",
            },
          ]}
        />
      ),
      viri: [viri.mednarodnaBrosura, viri.divNavodilo, viri.fursDividende, viri.irsKonvencija, viri.irsW8ben],
    },
    {
      id: "obresti",
      skupina: "dividende-obresti",
      vprasanje: t("etf.faq.obresti.question"),
      odgovor: t("etf.faq.obresti.answer", {
        rate: fmt.rate(obrestiStopnja),
        exempt: fmt.eurOrCents(obrestiDepozitiOprostitev),
      }),
      pravilo: (
        <ul>
          <li>
            <T
              id="etf.faq.obresti.rule1"
              values={{ exempt: fmt.eurOrCents(obrestiDepozitiOprostitev) }}
              tags={{ b: krepko }}
            />
          </li>
          <li>
            <T
              id="etf.faq.obresti.rule2"
              values={{ rate: fmt.rate(obrestiStopnja), deadline: rok }}
              tags={{ b: krepko }}
            />
          </li>
          <li>
            <T
              id="etf.faq.obresti.rule3"
              values={{ rate: fmt.rate(obrestiStopnja) }}
              tags={{ b: krepko }}
            />
          </li>
          <li>{t("etf.faq.obresti.rule4")}</li>
        </ul>
      ),
      primer: (
        <Primer
          uvod={t("etf.faq.obresti.example.intro", {
            ibkr: fmt.eurOrCents(p9.ibkr),
            n26: fmt.eurOrCents(p9.n26),
          })}
          vrstice={[
            {
              oznaka: t("etf.faq.obresti.example.ibkr", {
                rate: fmt.rate(obrestiStopnja),
                amount: fmt.eurOrCents(p9.ibkr),
              }),
              vrednost: fmt.eurOrCents(p9.ibkr * obrestiStopnja),
              poudarek: "davek",
            },
            {
              oznaka: t("etf.faq.obresti.example.n26", {
                exempt: fmt.eurOrCents(obrestiDepozitiOprostitev),
              }),
              vrednost: fmt.eurOrCents(0),
            },
            {
              oznaka: t("etf.faq.obresti.example.n26More", {
                more: fmt.eurOrCents(p9.n26vec),
                rate: fmt.rate(obrestiStopnja),
                taxable: fmt.eurOrCents(p9.n26vec - obrestiDepozitiOprostitev),
              }),
              vrednost: fmt.eurOrCents(
                (p9.n26vec - obrestiDepozitiOprostitev) * obrestiStopnja
              ),
            },
          ]}
        />
      ),
      viri: [viri.fursOpis, viri.zdoh133],
    },
    {
      id: "cfd",
      skupina: "dividende-obresti",
      vprasanje: t("etf.faq.cfd.question"),
      odgovor: t("etf.faq.cfd.answer", {
        rate: fmt.rate(izvedeniInstrumentiStopnja2026),
        firstYear2025: fmt.rate(izvedeniInstrumentiPrvoLeto2025),
      }),
      pravilo: <p>{t("etf.faq.cfd.rule1", { deadline: rok })}</p>,
      primer: (
        <Primer
          uvod={t("etf.faq.cfd.example.intro", {
            year: vlaganjeLeto,
            cfd: fmt.eurOrCents(p13.cfd),
            loss: fmt.eurOrCents(p13.izgubaDelnice),
          })}
          vrstice={[
            {
              oznaka: t("etf.faq.cfd.example.tax", {
                rate: fmt.rate(izvedeniInstrumentiStopnja2026),
              }),
              vrednost: fmt.eurOrCents(p13.cfd * izvedeniInstrumentiStopnja2026),
              poudarek: "davek",
            },
            {
              oznaka: t("etf.faq.cfd.example.noOffset"),
              vrednost: fmt.eurOrCents(0),
            },
          ]}
        />
      ),
      viri: [viri.ifi],
    },
    {
      id: "kripto",
      skupina: "dividende-obresti",
      vprasanje: t("etf.faq.kripto.question"),
      odgovor: t("etf.faq.kripto.answer", {
        year: vlaganjeLeto,
        checked: fmt.date(vlaganjePreverjeno),
      }),
      pravilo: (
        <ul>
          <li>{t("etf.faq.kripto.rule1")}</li>
          <li>
            {t("etf.faq.kripto.rule2", { rate: fmt.rate(izvedeniInstrumentiStopnja2026) })}
          </li>
          <li>{t("etf.faq.kripto.rule3")}</li>
        </ul>
      ),
      primer: (
        <Primer
          uvod={t("etf.faq.kripto.example.intro", {
            buy: fmt.eurOrCents(p12.nakup),
            year: vlaganjeLeto,
            sell: fmt.eurOrCents(p12.prodaja),
          })}
          vrstice={[
            {
              oznaka: t("etf.faq.kripto.example.private"),
              vrednost: fmt.eurOrCents(0),
              poudarek: "ostane",
            },
            {
              oznaka: t("etf.faq.kripto.example.cfd", {
                rate: fmt.rate(izvedeniInstrumentiStopnja2026),
                gain: fmt.eurOrCents(p12.prodaja - p12.nakup),
              }),
              vrednost: fmt.eurOrCents(
                (p12.prodaja - p12.nakup) * izvedeniInstrumentiStopnja2026
              ),
              poudarek: "davek",
            },
          ]}
        />
      ),
      viri: [viri.kripto, viri.kriptoPredlogVlade, viri.dac8, viri.ifi],
    },
  ];
}
