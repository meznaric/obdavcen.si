import {
  dividendeStopnja,
  globe,
  inr,
  normiraniStroskiDelez,
  prijavaTujegaRacunaDni,
  rokNapovedi,
  vlaganjePreverjeno,
} from "~/constants/2026/vlaganje";
import type { I18n } from "~/i18n/i18n";
import { T } from "~/i18n/react";
import type { FaqVnos } from "./faq";
import { Primer } from "./gradniki";
import {
  N,
  oprostitevLet,
  p1,
  p1r,
  p11,
  p11donos,
  p11osnova1,
  p11osnova2,
  p14,
  p14v,
  p2,
  p2po,
  p2prej,
  p3,
  p3a,
  p3izguba,
  p3osnova,
  p4,
  p4izguba,
  p4nepriznana,
  p4priznana,
  p8acc,
  p8dist,
  p8dividende,
  p8vnos,
  prag,
  st,
  stopnjaPoLetih,
} from "./primeri";
import { viri } from "./viri";

const krepko = { b: <strong /> };

// INR, vrsta ETF, prijava računa in prodaja (prva polovica seznama).
export function vprasanjaRacunInProdaja(i18n: I18n): FaqVnos[] {
  const { t, fmt } = i18n;
  const evri = fmt.eurOrCents;
  const stopnja = fmt.rate;
  const ns = fmt.rate(normiraniStroskiDelez);

  return [
    {
      id: "inr",
      skupina: "zacetek",
      vprasanje: t("etf.faq.inr.question"),
      odgovor: t("etf.faq.inr.answer", {
        since: fmt.date(inr.veljaOd),
        rate: stopnja(inr.stopnja),
        years: inr.oprostitevPoLetih,
        firstYear: evri(inr.prvoLetoLimit),
        yearly: evri(inr.letniLimit),
        total: evri(inr.skupniLimit),
      }),
      pravilo: (
        <ul>
          <li>{t("etf.faq.inr.rule1")}</li>
          <li>{t("etf.faq.inr.rule2", { date: fmt.date(vlaganjePreverjeno) })}</li>
          <li>{t("etf.faq.inr.rule3")}</li>
          <li>
            {t("etf.faq.inr.rule4", { amount: evri(inr.posebniPodracunLetniLimit) })}
          </li>
          <li>{t("etf.faq.inr.rule5")}</li>
          <li>{t("etf.faq.inr.rule6", { years: inr.oprostitevPoLetih })}</li>
          <li>
            {t("etf.faq.inr.rule7", {
              from: prag(2),
              to: prag(3),
              rate: stopnja(st[2].stopnja),
            })}
          </li>
        </ul>
      ),
      primer: (
        <Primer
          uvod={t("etf.faq.inr.example.intro", {
            paidIn: evri(p11.vplacila),
            value: evri(p11.vrednost),
            gain: evri(p11donos),
          })}
          vrstice={[
            {
              oznaka: t("etf.faq.inr.example.allGain", {
                amount: evri(p11.izplacilo1),
                rate: stopnja(inr.stopnja),
              }),
              vrednost: evri(p11osnova1 * inr.stopnja),
              poudarek: "davek",
            },
            {
              oznaka: t("etf.faq.inr.example.partGain", {
                amount: evri(p11.izplacilo2),
                gain: evri(p11osnova2),
              }),
              vrednost: evri(p11osnova2 * inr.stopnja),
              poudarek: "davek",
            },
            {
              oznaka: t("etf.faq.inr.example.afterExemption", {
                years: inr.oprostitevPoLetih,
              }),
              vrednost: evri(0),
              poudarek: "ostane",
            },
          ]}
        />
      ),
      viri: [viri.inrPojasnila, viri.inrRegister, viri.inrZlozenka, viri.fursOpis, viri.inrZakon],
    },
    {
      id: "akumulacijski-distribucijski",
      skupina: "zacetek",
      vprasanje: t("etf.faq.akumulacijski-distribucijski.question"),
      odgovor: t("etf.faq.akumulacijski-distribucijski.answer", {
        years: oprostitevLet,
        rate: stopnja(dividendeStopnja),
      }),
      pravilo: (
        <ul>
          <li>{t("etf.faq.akumulacijski-distribucijski.rule1")}</li>
          <li>
            {t("etf.faq.akumulacijski-distribucijski.rule2", {
              rate: stopnja(dividendeStopnja),
            })}
          </li>
        </ul>
      ),
      primer: (
        <Primer
          uvod={t("etf.faq.akumulacijski-distribucijski.example.intro", {
            deposit: evri(p8vnos.enkratniVlozek),
            growth: stopnja(p8vnos.letniDonos),
            dividends: stopnja(p8dividende),
            years: p8vnos.leta,
          })}
          vrstice={[
            {
              oznaka: t("etf.faq.akumulacijski-distribucijski.example.accTax"),
              vrednost: evri(p8acc.skupajDavki),
            },
            {
              oznaka: t("etf.faq.akumulacijski-distribucijski.example.accKeep"),
              vrednost: evri(p8acc.neto),
              poudarek: "ostane",
            },
            {
              oznaka: t("etf.faq.akumulacijski-distribucijski.example.distTax"),
              vrednost: `${evri(p8dist.davekNaDividende)} + ${evri(p8dist.davekObProdaji.davek)}`,
            },
            {
              oznaka: t("etf.faq.akumulacijski-distribucijski.example.distKeep"),
              vrednost: evri(p8dist.neto),
              poudarek: "ostane",
            },
          ]}
          opomba={t("etf.faq.akumulacijski-distribucijski.example.note", {
            difference: evri(p8acc.neto - p8dist.neto),
          })}
        />
      ),
      viri: [viri.fursOpis, viri.javniPoziv, viri.revenueSkladi],
    },
    {
      id: "prijava-racuna",
      skupina: "zacetek",
      vprasanje: t("etf.faq.prijava-racuna.question"),
      odgovor: t("etf.faq.prijava-racuna.answer", { days: prijavaTujegaRacunaDni }),
      pravilo: (
        <ul>
          <li>{t("etf.faq.prijava-racuna.rule1", { days: prijavaTujegaRacunaDni })}</li>
          <li>{t("etf.faq.prijava-racuna.rule2")}</li>
          <li>{t("etf.faq.prijava-racuna.rule3")}</li>
          <li>
            {t("etf.faq.prijava-racuna.rule4", {
              from: evri(globe.prijavaRacuna.od),
              to: evri(globe.prijavaRacuna.do),
            })}
          </li>
          <li>{t("etf.faq.prijava-racuna.rule5")}</li>
          <li>{t("etf.faq.prijava-racuna.rule6")}</li>
        </ul>
      ),
      primer: (
        <Primer
          uvod={t("etf.faq.prijava-racuna.example.intro")}
          vrstice={[
            {
              oznaka: t("etf.faq.prijava-racuna.example.deadline"),
              vrednost: t("etf.faq.prijava-racuna.example.deadlineDate"),
              poudarek: "krepko",
            },
            {
              oznaka: t("etf.faq.prijava-racuna.example.closing"),
              vrednost: t("etf.faq.prijava-racuna.example.days", {
                days: prijavaTujegaRacunaDni,
              }),
            },
          ]}
        />
      ),
      viri: [viri.prijavaRacuna, viri.tujiRacuniNovica, viri.fursRacuniVprasanja, viri.zfu],
    },
    {
      id: "kdaj-nastane-davek",
      skupina: "zacetek",
      vprasanje: t("etf.faq.kdaj-nastane-davek.question"),
      odgovor: t("etf.faq.kdaj-nastane-davek.answer"),
      pravilo: (
        <ul>
          <li>{t("etf.faq.kdaj-nastane-davek.rule1")}</li>
          <li>{t("etf.faq.kdaj-nastane-davek.rule2")}</li>
          <li>
            {t("etf.faq.kdaj-nastane-davek.rule3", {
              deadline: fmt.dayMonth(rokNapovedi.dan, rokNapovedi.mesec),
            })}
          </li>
          <li>{t("etf.faq.kdaj-nastane-davek.rule4")}</li>
        </ul>
      ),
      primer: (
        <Primer
          uvod={t("etf.faq.kdaj-nastane-davek.example.intro", {
            years: p14v.leta,
            cost: evri(p14v.nakup),
            value: evri(p14v.prodaja),
          })}
          vrstice={[
            {
              oznaka: t("etf.faq.kdaj-nastane-davek.example.gain"),
              vrednost: evri(p14.dobicek),
            },
            {
              oznaka: t("etf.faq.kdaj-nastane-davek.example.base"),
              vrednost: evri(p14.davcnaOsnova),
            },
            {
              oznaka: t("etf.faq.kdaj-nastane-davek.example.tax", {
                rate: stopnja(stopnjaPoLetih(p14v.leta)),
              }),
              vrednost: evri(p14.davek),
              poudarek: "davek",
            },
          ]}
          opomba={t("etf.faq.kdaj-nastane-davek.example.note")}
        />
      ),
      viri: [viri.fursOpis],
    },
    {
      id: "koliko-davka",
      skupina: "prodaja",
      vprasanje: t("etf.faq.koliko-davka.question"),
      odgovor: t("etf.faq.koliko-davka.answer", {
        rate0: stopnja(st[0].stopnja),
        rate1: stopnja(st[1].stopnja),
        rate2: stopnja(st[2].stopnja),
        y1: prag(1),
        y2: prag(2),
        y3: prag(3),
      }),
      pravilo: (
        <>
          <p>
            <T id="etf.faq.koliko-davka.rule.base" values={{ costs: ns }} tags={krepko} />
          </p>
          <table>
            <thead>
              <tr>
                <th>{t("etf.faq.koliko-davka.table.held")}</th>
                <th>{t("etf.faq.koliko-davka.table.rate")}</th>
              </tr>
            </thead>
            <tbody>
              {st.map((s, i) => (
                <tr key={s.odLet}>
                  <td>
                    {i === 0
                      ? t("etf.faq.koliko-davka.table.under", { years: prag(1) })
                      : st[i + 1]
                        ? t("etf.faq.koliko-davka.table.range", {
                            from: s.odLet,
                            to: st[i + 1].odLet,
                          })
                        : t("etf.faq.koliko-davka.table.over", { years: s.odLet })}
                  </td>
                  <td>
                    {s.stopnja === 0
                      ? t("etf.faq.koliko-davka.table.exempt")
                      : stopnja(s.stopnja)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            <T id="etf.faq.koliko-davka.rule.final" tags={krepko} />
          </p>
        </>
      ),
      primer: (
        <Primer
          uvod={t("etf.faq.koliko-davka.example.intro", {
            cost: evri(p1.nakup),
            years: p1.leta,
            price: evri(p1.prodaja),
          })}
          vrstice={[
            { oznaka: t("etf.faq.koliko-davka.example.gain"), vrednost: evri(p1r.dobicek) },
            {
              oznaka: t("etf.faq.koliko-davka.example.costs", {
                costs: ns,
                cost: evri(p1.nakup),
                price: evri(p1.prodaja),
              }),
              vrednost: `−${evri(p1r.normiraniStroski)}`,
            },
            {
              oznaka: t("etf.faq.koliko-davka.example.base"),
              vrednost: evri(p1r.davcnaOsnova),
              poudarek: "krepko",
            },
            {
              oznaka: t("etf.faq.koliko-davka.example.tax", {
                rate: stopnja(stopnjaPoLetih(p1.leta)),
                years: p1.leta,
              }),
              vrednost: evri(p1r.davek),
              poudarek: "davek",
            },
          ]}
        />
      ),
      viri: [viri.fursOpis, viri.zdoh132, viri.fursOdsvojitev],
    },
    {
      id: "obdobje-imetnistva",
      skupina: "prodaja",
      vprasanje: t("etf.faq.obdobje-imetnistva.question", {
        y1: prag(1),
        y2: prag(2),
        y3: prag(3),
      }),
      odgovor: t("etf.faq.obdobje-imetnistva.answer"),
      pravilo: (
        <ul>
          <li>{t("etf.faq.obdobje-imetnistva.rule1")}</li>
          <li>
            <T id="etf.faq.obdobje-imetnistva.rule2" tags={krepko} />
          </li>
          <li>{t("etf.faq.obdobje-imetnistva.rule3", { years: oprostitevLet })}</li>
          <li>{t("etf.faq.obdobje-imetnistva.rule4")}</li>
        </ul>
      ),
      primer: (
        <Primer
          uvod={t("etf.faq.obdobje-imetnistva.example.intro", {
            cost: evri(p2.nakup),
            price: evri(p2.prodaja),
          })}
          vrstice={[
            {
              oznaka: t("etf.faq.obdobje-imetnistva.example.before", {
                years: prag(1),
                rate: stopnja(st[0].stopnja),
              }),
              vrednost: evri(p2prej.davek),
              poudarek: "davek",
            },
            {
              oznaka: t("etf.faq.obdobje-imetnistva.example.after", {
                years: prag(1),
                rate: stopnja(st[1].stopnja),
              }),
              vrednost: evri(p2po.davek),
              poudarek: "davek",
            },
            {
              oznaka: t("etf.faq.obdobje-imetnistva.example.saving"),
              vrednost: evri(p2prej.davek - p2po.davek),
              poudarek: "ostane",
            },
          ]}
          opomba={t("etf.faq.obdobje-imetnistva.example.note", {
            base: evri(p2po.davcnaOsnova),
            gain: evri(p2po.dobicek),
            costs: evri(p2po.normiraniStroski),
          })}
        />
      ),
      viri: [viri.fursOpis, viri.kdvpNavodilo, viri.zup],
    },
    {
      id: "izguba",
      skupina: "prodaja",
      vprasanje: t("etf.faq.izguba.question"),
      odgovor: t("etf.faq.izguba.answer"),
      pravilo: (
        <ul>
          <li>{t("etf.faq.izguba.rule1")}</li>
          <li>{t("etf.faq.izguba.rule2", { years: oprostitevLet })}</li>
          <li>{t("etf.faq.izguba.rule3")}</li>
          <li>{t("etf.faq.izguba.rule4")}</li>
          <li>{t("etf.faq.izguba.rule5")}</li>
        </ul>
      ),
      primer: (
        <Primer
          uvod={t("etf.faq.izguba.example.intro", {
            cost: evri(p3.nakup),
            price: evri(p3.prodaja),
            loss: evri(p3.izguba),
          })}
          vrstice={[
            { oznaka: t("etf.faq.izguba.example.baseA"), vrednost: evri(p3a.davcnaOsnova) },
            { oznaka: t("etf.faq.izguba.example.lossB"), vrednost: `−${evri(p3izguba)}` },
            {
              oznaka: t("etf.faq.izguba.example.total"),
              vrednost: evri(p3osnova),
              poudarek: "krepko",
            },
            {
              oznaka: t("etf.faq.izguba.example.tax", { rate: stopnja(st[0].stopnja) }),
              vrednost: evri(p3osnova * st[0].stopnja),
              poudarek: "davek",
            },
          ]}
          opomba={t("etf.faq.izguba.example.note", { tax: evri(p3a.davek) })}
        />
      ),
      viri: [viri.fursOpis, viri.kdvpNavodilo, viri.zdoh97],
    },
    {
      id: "pravilo-30-dni",
      skupina: "prodaja",
      vprasanje: t("etf.faq.pravilo-30-dni.question", { days: N }),
      odgovor: t("etf.faq.pravilo-30-dni.answer", { days: N }),
      pravilo: (
        <ul>
          <li>{t("etf.faq.pravilo-30-dni.rule1", { window: N * 2 + 1, days: N })}</li>
          <li>{t("etf.faq.pravilo-30-dni.rule2")}</li>
          <li>{t("etf.faq.pravilo-30-dni.rule3")}</li>
          <li>{t("etf.faq.pravilo-30-dni.rule4", { days: N })}</li>
          <li>{t("etf.faq.pravilo-30-dni.rule5", { days: N })}</li>
          <li>{t("etf.faq.pravilo-30-dni.rule6")}</li>
        </ul>
      ),
      primer: (
        <Primer
          uvod={t("etf.faq.pravilo-30-dni.example.intro", {
            units: p4.enot,
            sold: p4.prodanih,
            loss: evri(p4izguba),
            lossPerUnit: evri(p4.izgubaNaEnoto),
            bought: p4.kupljenih,
            otherBase: evri(p4.osnovaDrugje),
          })}
          vrstice={[
            {
              oznaka: t("etf.faq.pravilo-30-dni.example.disallowed", {
                units: p4.kupljenih,
                perUnit: evri(p4.izgubaNaEnoto),
              }),
              vrednost: evri(p4nepriznana),
            },
            {
              oznaka: t("etf.faq.pravilo-30-dni.example.allowed", {
                units: p4.prodanih - p4.kupljenih,
                perUnit: evri(p4.izgubaNaEnoto),
              }),
              vrednost: evri(p4priznana),
            },
            {
              oznaka: t("etf.faq.pravilo-30-dni.example.taxWithout", {
                rate: stopnja(st[0].stopnja),
                base: evri(p4.osnovaDrugje),
                loss: evri(p4izguba),
              }),
              vrednost: evri((p4.osnovaDrugje - p4izguba) * st[0].stopnja),
            },
            {
              oznaka: t("etf.faq.pravilo-30-dni.example.taxWith", {
                rate: stopnja(st[0].stopnja),
                base: evri(p4.osnovaDrugje),
                loss: evri(p4priznana),
              }),
              vrednost: evri((p4.osnovaDrugje - p4priznana) * st[0].stopnja),
              poudarek: "davek",
            },
          ]}
          opomba={t("etf.faq.pravilo-30-dni.example.note", { days: N })}
        />
      ),
      viri: [viri.navideznaOdsvojitev, viri.zdoh97],
    },
  ];
}
