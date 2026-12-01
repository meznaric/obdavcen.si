// Vsebina strani o referendumu o ZIURS (6. 12. 2026). Stran je le v
// slovenščini, ker na referendumu glasujejo državljani. Vsaka številka ima
// vir (id iz `viri`); trditve strani so pripisane tistim, ki jih trdijo.

export type VirId =
  | "dvk"
  | "ustava"
  | "iusinfo"
  | "predlog"
  | "lider"
  | "forbes"
  | "zurnal"
  | "zsss"
  | "mladipodjetnik"
  | "furs"
  | "obdavcen";

export type Vir = {
  izdajatelj: string;
  naslov: string;
  datum?: string;
  url: string;
  opomba?: string;
};

export const viri: Record<VirId, Vir> = {
  dvk: {
    izdajatelj: "Državna volilna komisija",
    naslov: "Zakonodajni referendum o ZIURS",
    url: "https://www.dvk-rs.si/volitve-in-referendumi/referendumi/volitve-referenduma/zakonodajni-referendum-o-ziurs/",
  },
  ustava: {
    izdajatelj: "Ustava Republike Slovenije",
    naslov: "90. člen (zakonodajni referendum)",
    url: "https://pisrs.si/pregledPredpisa?id=USTA1",
  },
  iusinfo: {
    izdajatelj: "IUS-INFO",
    naslov: "Zakon o interventnih ukrepih za razvoj Slovenije (ZIURS)",
    url: "https://www.iusinfo.si/medijsko-sredisce/v-srediscu/zakon-o-interventnih-ukrepih-za-razvoj-slovenije-ziurs-323083",
  },
  predlog: {
    izdajatelj: "Državni zbor",
    naslov: "Predlog zakona ZIURS (EPA 15-X)",
    datum: "10. 4. 2026",
    url: "https://imss.dz-rs.si/IMiS/ImisAdmin.nsf/ImisnetAgent?OpenAgent&2&DZ-MSS-01/e94cd6ab6f6148006a132ca811cfdd4d9a36da86719b3f46990974f28cdd3cf8",
  },
  lider: {
    izdajatelj: "Lider",
    naslov: "Interventni zakon bi gospodinjstvu pri hrani prihranil 183 evrov na leto, če bi trgovci znižali cene",
    datum: "10. 10. 2026",
    url: "https://lider.si/interventni-zakon-bi-gospodinjstvu-pri-hrani-prihranil-183-evrov-na-leto-ce-bi-trgovci-znizali-cene/",
    opomba: "povzema tudi oceno Fiskalnega sveta po ukrepih",
  },
  forbes: {
    izdajatelj: "Forbes Slovenija",
    naslov: "Kdo pridobi in kdo izgubi z interventnim zakonom, o katerem bomo glasovali na referendumu",
    datum: "9. 11. 2026",
    url: "https://forbes.n1info.si/novice/kdo-pridobi-in-kdo-izgubi-z-interventnim-zakonom-o-katerem-bomo-glasovali-na-referendumu/",
  },
  zurnal: {
    izdajatelj: "Žurnal24 (STA)",
    naslov: "Milijardni izpad v javni blagajni: »Kdo bo plačal račun za ta zakon?«",
    datum: "21. 9. 2026",
    url: "https://www.zurnal24.si/slovenija/milijardni-izpad-v-javni-blagajni-kdo-bo-placal-racun-za-ta-zakon-465477",
  },
  zsss: {
    izdajatelj: "Zveza svobodnih sindikatov Slovenije",
    naslov: "Analiza fiskalnega sveta potrjuje naša opozorila o luknji v javnih financah",
    datum: "21. 9. 2026",
    url: "https://www.zsss.si/fs-ziurs-luknja-sindikati-169/",
    opomba: "sindikalni vir",
  },
  mladipodjetnik: {
    izdajatelj: "Mladi podjetnik",
    naslov: "Referendum o interventnem zakonu 6. decembra: za in proti",
    url: "https://mladipodjetnik.si/novice-in-dogodki/novice/referendum-ziurs",
  },
  furs: {
    izdajatelj: "FURS (gov.si)",
    naslov: "Ugotavljanje davčne osnove z normiranimi odhodki v letu 2026 v povezavi z ZIURS",
    datum: "16. 10. 2026",
    url: "https://www.gov.si/novice/2026-10-16-ugotavljanje-davcne-osnove-z-normiranimi-odhodki-v-letu-2026-v-povezavi-z-interventnim-zakonom-ziurs/",
  },
  obdavcen: {
    izdajatelj: "obdavcen.si",
    naslov: "Kalkulator s stikalom »Z predlaganim zakonom ZIURS«",
    url: "/",
  },
};

// Vprašanje na glasovnici (odlok DZ z dne 16. 10. 2026)
export const referendumskoVprasanje =
  "Ali ste za to, da se uveljavi Zakon o interventnih ukrepih za razvoj Slovenije (ZIURS), ki ga je sprejel Državni zbor na seji dne 11. maja 2026?";

// Petina vseh volivcev (90. člen ustave), ob okoli 1,7 milijona volivcev
export const petinaVolivcev = 340000;

export type Blagajna = "socialne" | "proracun";

export type Ukrep = {
  id: string;
  naslov: string;
  kratko: string;
  opis: string;
  komu: string;
  // Ocena Fiskalnega sveta za leto 2027 brez odziva gospodarstva, v mio €
  cena: number;
  // Kdo izgubi prihodke: socialne blagajne (ZPIZ, ZZZS, dolgotrajna oskrba)
  // ali proračun in občine (DDV, dohodnina)
  blagajna: Blagajna;
};

// Fiskalni svet (16. 9. 2026), po Lider.si; opisi po IUS-INFO in predlogu
export const ukrepi: Ukrep[] = [
  {
    id: "kapica",
    naslov: "Kapica na prispevke",
    kratko: "Prispevki največ od 7.500 € bruto na mesec",
    opis: "Velja za vse prispevke in vse zavezance: zaposlene, s. p. in lastnike d. o. o. Danes zadeva okoli 13.000 ljudi, leta 2027 skoraj 22.000, ker meja ni vezana na rast plač.",
    komu: "Visoke plače",
    cena: 265,
    blagajna: "socialne",
  },
  {
    id: "pokojnina",
    naslov: "Polna pokojnina ob delu",
    kratko: "100 % pokojnine namesto 40 %",
    opis: "Kdor izpolni pogoje za starostno pokojnino in dela naprej, prejema celo pokojnino. Delna pokojnina se ukine.",
    komu: "Starejši zaposleni",
    cena: 257,
    blagajna: "socialne",
  },
  {
    id: "energija",
    naslov: "DDV na energijo 9,5 %",
    kratko: "Elektrika, plin, toplota in drva, do 9 mesecev",
    opis: "Namesto 22 %. Zakon vladi to dovoli za največ 9 mesecev, ne zapoveduje pa.",
    komu: "Vsa gospodinjstva",
    cena: 183,
    blagajna: "proracun",
  },
  {
    id: "hrana",
    naslov: "DDV na osnovna živila 5 %",
    kratko: "15 osnovnih živil namesto 9,5 %",
    opis: "Moka, kruh, testenine, govedina, svinjina, perutnina, mleko, jogurt, sir, maslo, jajca, sveže sadje in zelenjava, sončnično olje in beli sladkor, pa tudi semena in gnojila. Ali bodo cene res nižje, je odvisno od trgovcev.",
    komu: "Vsa gospodinjstva",
    cena: 159,
    blagajna: "proracun",
  },
  {
    id: "mikro",
    naslov: "»Mikro s. p.«",
    kratko: "Nižji prispevki pri prihodkih do minimalne plače",
    opis: "Samozaposleni in kmetje z letnimi prihodki do letne minimalne plače (17.783 €) plačujejo prispevke od 45 % minimalne plače: okoli 250 € na mesec namesto okoli 650 €.",
    komu: "S. p. z nizkimi prihodki",
    cena: 132,
    blagajna: "socialne",
  },
  {
    id: "oskrba",
    naslov: "Brez prispevka za dolgotrajno oskrbo",
    kratko: "Za upokojence in popoldanske s. p.",
    opis: "Upokojenci ne plačujejo več 1 % pokojnine za dolgotrajno oskrbo, popoldanski s. p. pa ne več 6,43 € na mesec.",
    komu: "Upokojenci, popoldanci",
    cena: 81,
    blagajna: "socialne",
  },
  {
    id: "normiranci",
    naslov: "Normiranci",
    kratko: "Več priznanih odhodkov, enoten davek 20 %",
    opis: "80 % odhodkov do 100.000 € prihodkov, 70 % do 120.000 € in 40 % do 150.000 € (zdaj 80 % le do 60.000 €). Razreda 35 % ni več. Popoldanci: 80 % do 50.000 € in 70 % do 70.000 €.",
    komu: "Normirani s. p.",
    cena: 79,
    blagajna: "proracun",
  },
  {
    id: "najem",
    naslov: "Najemnine",
    kratko: "Dohodnina 15 % namesto 25 %",
    opis: "Le 5 %, če stanovanje oddaš najemniku, mlajšemu od 30 let, ali družini z mladoletnim otrokom, ki tam stalno prebiva.",
    komu: "Najemodajalci",
    cena: 40,
    blagajna: "proracun",
  },
];

// Ukrepi brez ocenjene cene, ki pa koga neposredno zadevajo (IUS-INFO)
export const drugeSpremembe = [
  {
    naslov: "Konec zaposlitve ob upokojitvi",
    opis: "Pogodba o zaposlitvi preneha po zakonu, ko delavec izpolni pogoje za starostno pokojnino. Če želi delati naprej, mora to pisno zahtevati najmanj 90 dni prej; delodajalec odgovori v 30 dneh.",
  },
  {
    naslov: "Poškodbe pri delu",
    opis: "ZZZS lahko od delodajalca terja povračilo stroškov le še ob hudi malomarnosti ali naklepu; ob hudi malomarnosti največ 20-kratnik najnižje pokojninske osnove.",
  },
  {
    naslov: "Zdravstvo",
    opis: "Zdravstveni delavci iz javnih zavodov lahko s soglasjem delodajalca delajo tudi pri drugih izvajalcih, do 8 ur na teden.",
  },
  {
    naslov: "Gostinstvo in oddajanje",
    opis: "Novi zakon o gostinstvu se do konca leta 2026 ne uporablja. Kratkoročno oddajanje stanovanj je v letu 2027 brez omejitev.",
  },
];

// Izračuni Lider.si: ukrepi veljajo vse leto, nižji DDV se v celoti
// prenese v cene
export const gospodinjstva = [
  { kdo: "Zaposleni s povprečno plačo", zakaj: "Kapica ga ne zadeva (2.709 € bruto na mesec).", znesek: 0 },
  { kdo: "Povprečno gospodinjstvo", zakaj: "Nižji DDV na hrano, če ga trgovci prenesejo v cene.", znesek: 183, priblizno: true },
  { kdo: "Gospodinjstvo s 100 € elektrike na mesec", zakaj: "DDV 9,5 % za 9 mesecev, če ga vlada uvede.", znesek: 92, priblizno: true },
  { kdo: "Upokojenec s 1.000 € neto pokojnine", zakaj: "Ne plača več 1 % za dolgotrajno oskrbo.", znesek: 120 },
  { kdo: "Najemodajalec, 600 € najemnine na mesec", zakaj: "Dohodnina 15 % namesto 25 %.", znesek: 648 },
  { kdo: "… ki odda mlajšemu od 30 let ali družini", zakaj: "Dohodnina 5 %.", znesek: 1296 },
  { kdo: "Najemnik", zakaj: "Zakon zanj nima neposrednega ukrepa.", znesek: 0 },
];

// Lider.si; število ljudi: Fiskalni svet po Forbes Slovenija
export const visokePlace = [
  { naslov: "10.000 € bruto na mesec", znesek: "+3.465 €", opis: "neto na leto; delodajalec prihrani še 5.130 €" },
  { naslov: "15.000 € bruto na mesec", znesek: "+10.395 €", opis: "neto na leto" },
  { naslov: "Koliko jih je", znesek: "13.000", opis: "ljudi danes, leta 2027 skoraj 22.000" },
];

// Ocene izpada prihodkov na leto, v mio €
export const ocene = [
  { kdo: "Predlagatelji zakona", kako: "ob vložitvi, april 2026", znesek: 572, vir: "forbes" },
  { kdo: "Ministrstvo za finance", kako: "z odzivom gospodarstva", znesek: 647, vir: "forbes" },
  { kdo: "Ministrstvo za finance", kako: "brez odziva gospodarstva", znesek: 848, vir: "forbes" },
  { kdo: "Fiskalni svet", kako: "z odzivom gospodarstva", znesek: 900, vir: "forbes" },
  { kdo: "Fiskalni svet", kako: "brez odziva gospodarstva", znesek: 1200, vir: "zurnal" },
] as const;

export type Trditev = { besedilo: string; kdo: string; vir: VirId };

export const zagovorniki: Trditev[] = [
  {
    besedilo: "Slovenija je med davčno najbolj obremenjenimi državami OECD; nižji davki in prispevki krepijo gospodarstvo.",
    kdo: "Predlagatelji zakona",
    vir: "predlog",
  },
  {
    besedilo: "Kapica pomaga zadržati in privabiti strokovnjake; podobne meje imajo Avstrija, Nemčija in Hrvaška.",
    kdo: "Gospodarska zbornica Slovenije",
    vir: "lider",
  },
  {
    besedilo: "Trajno nižji DDV na osnovna živila, nižji prispevki za obrtnike in polna pokojnina za upokojence, ki delajo.",
    kdo: "Vlada in koalicija",
    vir: "mladipodjetnik",
  },
  {
    besedilo: "Visoki dohodki že plačujejo visoko dohodnino; del prihranka se državi vrne prek dohodnine in davka od dobička.",
    kdo: "Ivan Simič, davčni svetovalec",
    vir: "forbes",
  },
];

export const nasprotniki: Trditev[] = [
  {
    besedilo: "Zakon je v veliki meri namenjen tistim z visokimi plačami.",
    kdo: "Branimir Štrukelj, Konfederacija sindikatov javnega sektorja",
    vir: "zurnal",
  },
  {
    besedilo: "Račun bodo plačali upokojenci, mladi, zdravstvena blagajna in uporabniki dolgotrajne oskrbe.",
    kdo: "Andrej Zorko, ZSSS",
    vir: "zurnal",
  },
  {
    besedilo: "Izpad bo treba pokriti z višjim DDV ali z manj javnimi storitvami.",
    kdo: "Jakob Počivavšek, Pergam",
    vir: "zurnal",
  },
  {
    besedilo: "Zakon je bil sprejet brez socialnega dialoga, konec zaposlitve ob upokojitvi pa pritiska na starejše delavce.",
    kdo: "Sindikalne centrale",
    vir: "mladipodjetnik",
  },
];

export const negotovosti = [
  {
    naslov: "Cene hrane",
    opis: "Država zniža DDV, ne more pa zagotoviti, da trgovci za toliko znižajo cene.",
    vir: "forbes" as VirId,
  },
  {
    naslov: "DDV na energijo",
    opis: "Zakon vladi dovoli nižjo stopnjo za največ 9 mesecev, ne zapoveduje pa je.",
    vir: "iusinfo" as VirId,
  },
  {
    naslov: "Veljavnost za nazaj",
    opis: "Prispevki naj bi se po besedilu zakona spremenili od 1. 7. 2026, referendum pa je decembra. Kako bi se to poračunalo, viri ne pojasnjujejo.",
    vir: "iusinfo" as VirId,
  },
  {
    naslov: "Cena za državo",
    opis: "Ocene izpada segajo od 572 milijonov do 1,2 milijarde € na leto, odvisno od tega, kdo računa in ali upošteva odziv gospodarstva.",
    vir: "forbes" as VirId,
  },
  {
    naslov: "Če zakon pade",
    opis: "Ostanejo današnja pravila: normiranci z razredom 35 % in 80 % odhodkov le do 60.000 €, brez kapice in mikro s. p., prispevek za dolgotrajno oskrbo ostane.",
    vir: "furs" as VirId,
  },
];

export const vprasanja = [
  "Koliko zakon prinese meni in koliko ljudem okoli mene?",
  "Je zame pomembnejše nižje breme zdaj ali manjši primanjkljaj države?",
  "Ali verjamem, da bo gospodarska rast pokrila večji del izpada?",
  "Koliko mi pomenijo storitve blagajn, ki bi izgubile prihodke?",
  "Ali sprejemam, da o vseh ukrepih odločamo v enem paketu?",
];
