import type { Locale } from "~/i18n/config";
import type { TextKey } from "~/i18n/i18n";

export type Vir = {
  /** Naslov vira v jeziku strani (ključ etf.source.*). */
  naslov: TextKey;
  url: string;
  /** Jezik dokumenta, kadar ni slovenščina. */
  jezik?: Locale;
};

// Samo uradni viri (zakoni na PISRS, FURS, Ministrstvo za finance, ATVP, Vlada RS
// ter uradne strani tujih davčnih uprav), preverjeni 18. 11. 2026.
// PISRS nima povezav na posamezne člene, zato člen navedemo v naslovu.
const ZDOH2 = "https://pisrs.si/pregledPredpisa?id=ZAKO4697";

export const viri = {
  fursOpis: {
    naslov: "etf.source.fursOpis",
    url: "https://www.fu.gov.si/fileadmin/Internet/Davki_in_druge_dajatve/Podrocja/Dohodnina/Dohodek_iz_kapitala/Opis/Obresti_dividende_in_dobicek_iz_kapitala.doc",
  },
  fursOdsvojitev: {
    naslov: "etf.source.fursOdsvojitev",
    url: "https://www.fu.gov.si/zivljenjski_dogodki_prebivalci/odsvojil_sem_vrednostne_papirje_druge_deleze_ali_investicijske_kupone/",
  },
  zdohPisrs: {
    naslov: "etf.source.zdohPisrs",
    url: ZDOH2,
  },
  zdoh132: {
    naslov: "etf.source.zdoh132",
    url: ZDOH2,
  },
  zdoh97: {
    naslov: "etf.source.zdoh97",
    url: ZDOH2,
  },
  zdoh133: {
    naslov: "etf.source.zdoh133",
    url: ZDOH2,
  },
  zdavp: {
    naslov: "etf.source.zdavp",
    url: "https://pisrs.si/pregledPredpisa?id=ZAKO4703",
  },
  zfu: {
    naslov: "etf.source.zfu",
    url: "https://pisrs.si/pregledPredpisa?id=ZAKO6792",
  },
  zup: {
    naslov: "etf.source.zup",
    url: "https://pisrs.si/pregledPredpisa?id=ZAKO1603",
  },
  navideznaOdsvojitev: {
    naslov: "etf.source.navideznaOdsvojitev",
    url: "https://www.fu.gov.si/fileadmin/Internet/Davki_in_druge_dajatve/Podrocja/Dohodnina/Dohodek_iz_kapitala/Opis/Dobicek_iz_kapitala_-_pravilo_navidezne_odsvojitve_kapitala.docx",
  },
  kdvpNavodilo: {
    naslov: "etf.source.kdvpNavodilo",
    url: "https://edavki.durs.si/OpenPortal/Dokumenti/doh_odm_kdvp_26.n.sl.pdf",
  },
  kdvpEdavki: {
    naslov: "etf.source.kdvpEdavki",
    url: "https://edavki.durs.si/EdavkiPortal/OpenPortal/CommonPages/Opdynp/PageD.aspx?category=vrednostni_papirji_drugi_delezi_investicijski_kuponi",
  },
  evrocanje: {
    naslov: "etf.source.evrocanje",
    url: "https://www.gov.si/novice/2023-02-10-elektronska-napoved-dobicka-iz-kapitala-in-obvezna-prijava-v-storitev-evrocanje/",
  },
  divNavodilo: {
    naslov: "etf.source.divNavodilo",
    url: "https://edavki.durs.si/OpenPortal/Dokumenti/doh_odm_div22.n.sl.pdf",
  },
  fursDividende: {
    naslov: "etf.source.fursDividende",
    url: "https://www.fu.gov.si/zivljenjski_dogodki_prebivalci/prejel_sem_dividende/",
  },
  mednarodnaBrosura: {
    naslov: "etf.source.mednarodnaBrosura",
    url: "https://www.fu.gov.si/fileadmin/Internet/Davki_in_druge_dajatve/Podrocja/Mednarodno_obdavcenje/Opis/Brosura_Mednarodna_obdavcitev_posameznikov.docx",
  },
  irsKonvencija: {
    naslov: "etf.source.irsKonvencija",
    jezik: "en",
    url: "https://www.irs.gov/businesses/international-businesses/slovenia-treasury-explanation",
  },
  irsW8ben: {
    naslov: "etf.source.irsW8ben",
    jezik: "en",
    url: "https://www.irs.gov/forms-pubs/about-form-w-8-ben",
  },
  revenueSkladi: {
    naslov: "etf.source.revenueSkladi",
    jezik: "en",
    url: "https://www.revenue.ie/en/companies-and-charities/financial-services/collective-investment-vehicles/funds.aspx",
  },
  javniPoziv: {
    naslov: "etf.source.javniPoziv",
    url: "https://www.gov.si/assets/organi-v-sestavi/FURS/Novice-2026/Javni-poziv-rok-je-2.3.2026.pdf",
  },
  prijavaRacuna: {
    naslov: "etf.source.prijavaRacuna",
    url: "https://www.fu.gov.si/zivljenjski_dogodki_prebivalci/prijava_racuna_v_tujini",
  },
  fursRacuniVprasanja: {
    naslov: "etf.source.fursRacuniVprasanja",
    url: "https://www.fu.gov.si/fileadmin/Internet/Davki_in_druge_dajatve/Poslovanje_z_nami/Vpis_v_davcni_register_in_davcna_stevilka/Opis/Financni_racuni_iz_tujine.doc",
  },
  tujiRacuniNovica: {
    naslov: "etf.source.tujiRacuniNovica",
    url: "https://www.gov.si/novice/2026-03-16-v-edavkih-omogocen-vpogled-v-podatke-o-tujih-financnih-racunih-z-moznostjo-prijave-placilnega-racuna/",
  },
  inrZakon: {
    naslov: "etf.source.inrZakon",
    url: "https://pisrs.si/pregledPredpisa?id=ZAKO9154",
  },
  inrPojasnila: {
    naslov: "etf.source.inrPojasnila",
    url: "https://www.gov.si/assets/ministrstva/MF/Financni-sistem/DOKUMENTI/Dodatna-pojasnila-o-Zakonu-o-individualnih-nalozbenih-racunih.pdf",
  },
  inrZlozenka: {
    naslov: "etf.source.inrZlozenka",
    url: "https://www.gov.si/assets/ministrstva/MF/Financni-sistem/DOKUMENTI/Financno-izobrazevanje/Zlozenka-Individualni-nalozbeni-racuni.pdf",
  },
  inrRegister: {
    naslov: "etf.source.inrRegister",
    url: "https://www.a-tvp.si/seznami-in-registri/registri/register-ponudnikov-individualnih-nalozbenih-racunov-inr/",
  },
  inrNovica: {
    naslov: "etf.source.inrNovica",
    url: "https://www.gov.si/novice/2026-05-26-odprtih-ze-10-000-individualnih-nalozbenih-racunov-inr/",
  },
  kripto: {
    naslov: "etf.source.kripto",
    url: "https://www.fu.gov.si/zivljenjski_dogodki_prebivalci/trgujem_z_virtualnimi_valutami/",
  },
  kriptoPredlogVlade: {
    naslov: "etf.source.kriptoPredlogVlade",
    url: "https://e-uprava.gov.si/si/drzava-in-druzba/e-demokracija/predlogi-predpisov/predlog-predpisa.html?id=17803&lang=si",
  },
  dac8: {
    naslov: "etf.source.dac8",
    jezik: "en",
    url: "https://www.fu.gov.si/en/supervision/areas_of_work/international_exchange/automatic_exchange_of_information_reported_by_crypto_asset_service_providers_dac8_and_carf",
  },
  ifi: {
    naslov: "etf.source.ifi",
    url: "https://www.fu.gov.si/zivljenjski_dogodki_prebivalci/odsvojil_sem_izvedene_financne_instrumente/",
  },
} satisfies Record<string, Vir>;
