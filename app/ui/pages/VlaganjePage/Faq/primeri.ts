// Številke za primere v odgovorih. Izračunane so iz konstant in z istimi
// funkcijami kot planer, zato se ob spremembi zakona spremenijo povsod.

import {
  dividendeStopnja,
  dobicekIzKapitalaStopnje,
  navideznaOdsvojitevDni,
  normiraniStroskiDelez,
  zdaDividendeKonvencija,
} from "~/constants/2026/vlaganje";
import {
  davekNaPosel,
  davekNaTujoDividendo,
  izracunNavadnegaRacuna,
  stopnjaZaImetnistvo,
} from "~/utils/vlaganje";
import { nastavitve2026 } from "../nastavitve";

export const st = dobicekIzKapitalaStopnje;
export const prag = (i: number) => st[i].odLet;
export const stopnjaPoLetih = (leta: number) =>
  stopnjaZaImetnistvo(leta * 12, dobicekIzKapitalaStopnje);
const posel = (nabavna: number, prodajna: number, stopnja: number) =>
  davekNaPosel({
    nabavnaVrednost: nabavna,
    prodajnaVrednost: prodajna,
    stopnja,
    normiraniStroskiDelez,
  });
export const oprostitevLet = prag(st.length - 1);

// Primer 1: osnovni izračun.
export const p1 = { nakup: 10000, prodaja: 15000, leta: 6 };
export const p1r = posel(p1.nakup, p1.prodaja, stopnjaPoLetih(p1.leta));

// Primer 2: dan pred / po 5. obletnici.
export const p2 = { nakup: 10000, prodaja: 14000 };
export const p2prej = posel(p2.nakup, p2.prodaja, st[0].stopnja);
export const p2po = posel(p2.nakup, p2.prodaja, st[1].stopnja);

// Primer 3: pobot izgube v istem letu.
export const p3 = { nakup: 6000, prodaja: 9000, izguba: 1000 };
export const p3a = posel(p3.nakup, p3.prodaja, st[0].stopnja);
export const p3izguba = p3.izguba;
export const p3osnova = p3a.davcnaOsnova - p3izguba;

// Primer 4: pravilo 30 dni (FURS ga uporablja količinsko).
export const p4 = { enot: 100, prodanih: 50, izgubaNaEnoto: 16, kupljenih: 10, osnovaDrugje: 2000 };
export const p4izguba = p4.prodanih * p4.izgubaNaEnoto;
export const p4nepriznana = Math.min(p4.kupljenih, p4.prodanih) * p4.izgubaNaEnoto;
export const p4priznana = p4izguba - p4nepriznana;
export const N = navideznaOdsvojitevDni;

// Primer 6: tečaj.
export const p6 = { usd: 1000, tecajNakup: 1.1, tecajProdaja: 1.0 };
export const p6r = posel(p6.usd / p6.tecajNakup, p6.usd / p6.tecajProdaja, st[0].stopnja);

// Primer 7: dividenda iz ZDA.
export const p7dividenda = 92;
export const p7z = davekNaTujoDividendo({
  dividenda: p7dividenda,
  odtegnjenTujiDavek: p7dividenda * zdaDividendeKonvencija,
  stopnjaKonvencije: zdaDividendeKonvencija,
  stopnjaSlo: dividendeStopnja,
});
export const p7brez = davekNaTujoDividendo({
  dividenda: p7dividenda,
  odtegnjenTujiDavek: p7dividenda * 0.3,
  stopnjaKonvencije: zdaDividendeKonvencija,
  stopnjaSlo: dividendeStopnja,
});

// Primer 8: akumulacijski proti distribucijskemu (isti model kot planer).
export const p8vnos = {
  enkratniVlozek: 10000,
  mesecniVlozek: 0,
  letniDonos: 0.07,
  leta: 10,
};
export const p8dividende = 0.02;
export const p8acc = izracunNavadnegaRacuna({ ...p8vnos, dividendniDonos: 0 }, nastavitve2026);
export const p8dist = izracunNavadnegaRacuna({ ...p8vnos, dividendniDonos: p8dividende }, nastavitve2026);

// Primer 9: obresti.
export const p9 = { ibkr: 300, n26: 800, n26vec: 1300 };

// Primer 11: INR, primer FURS (vplačila 32.000 €, vrednost 55.000 €).
export const p11 = { vplacila: 32000, vrednost: 55000, izplacilo1: 15000, izplacilo2: 25000 };
export const p11donos = p11.vrednost - p11.vplacila;
export const p11osnova1 = Math.min(p11.izplacilo1, p11donos);
export const p11osnova2 = Math.min(p11.izplacilo2, p11donos);

// Primer 12/13: kripto in CFD.
export const p12 = { nakup: 5000, prodaja: 12000 };
export const p13 = { cfd: 2000, izgubaDelnice: 2000 };

// Primer 14: zamenjava ETF.
export const p14v = { nakup: 8000, prodaja: 10000, leta: 2 };
export const p14 = posel(p14v.nakup, p14v.prodaja, stopnjaPoLetih(p14v.leta));

// Primer 16: dokončni davek.
export const p16v = { nakup: 10000, prodaja: 15000, leta: 3 };
export const p16 = posel(p16v.nakup, p16v.prodaja, stopnjaPoLetih(p16v.leta));
