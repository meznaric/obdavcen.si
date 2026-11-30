import type { ReactNode } from "react";
import { CoinsEuroIcon, InformationCircleIcon } from "hugeicons-react";
import type { SharedInputs, YearSettings } from "~/constants/types";
import { T, useI18n } from "~/i18n/react";
import CurrencyInput from "~/ui/common/Input/CurrencyInput";
import { Tabs } from "~/ui/common/Tabs/Tabs";
import { ToggleOption } from "~/ui/common/ToggleOption/ToggleOption";
import { getOlajsavaVzdrzevaniClani } from "~/utils/dohodnina";
import { getMinimalnaOsnova, getRealniPrispevek } from "~/utils/prispevki";
import { getNagradaMax } from "~/utils/taxCalculator/doo";
import { getNormiraniSPData } from "~/utils/taxCalculator/normiraniSp";
import { getSPData } from "~/utils/taxCalculator/sp";
import type {
  UpdateCurrentSettings,
  UpdateSharedInputs,
} from "./useSharedInputs";

type Props = {
  // Veljavne nastavitve (pri 16. členu brez pravic delavcev)
  currentSettings: YearSettings;
  updateCurrentSettings: UpdateCurrentSettings;
  updateSharedInputs: UpdateSharedInputs;
  sharedInputs: SharedInputs;
};

const FURS_ZAPOSLITEV =
  "https://www.fu.gov.si/fileadmin/Internet/Davki_in_druge_dajatve/Podrocja/Dohodnina/Dohodek_iz_zaposlitve/Opis/";

// Povračilo prevoza je neobdavčeno do 0,21 € na kilometer, vsak mesec pa
// najmanj do 140 € (3. člen Uredbe)
const PREVOZ_NA_KILOMETER = 0.21;
const PREVOZ_NAJMANJ_NA_MESEC = 140;

// Viri so dokumenti v slovenščini
function Vir({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      hrefLang="sl"
      className="link link-accent text-xs"
    >
      {children}
    </a>
  );
}

function RadioOption({
  name,
  checked,
  onChange,
  label,
  description,
}: {
  name: string;
  checked: boolean;
  onChange: () => void;
  label: string;
  description?: string;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-2 rounded-lg p-2 hover:bg-base-200">
      <input
        type="radio"
        name={name}
        className="radio radio-sm mt-0.5 radio-accent"
        checked={checked}
        onChange={onChange}
      />
      <span>
        <span className="block text-sm">{label}</span>
        {description && (
          <span className="block text-xs text-muted">{description}</span>
        )}
      </span>
    </label>
  );
}

export default function ExtraSettings({
  currentSettings,
  updateCurrentSettings,
  updateSharedInputs,
  sharedInputs,
}: Props) {
  const { t, fmt } = useI18n();
  const nastavi =
    <K extends keyof YearSettings>(field: K) =>
    (value: YearSettings[K]) =>
      updateCurrentSettings({ [field]: value } as Partial<YearSettings>);

  // Ocene lanskih prispevkov, kot jih brez vnosa uporabi kalkulator
  const brezLanskih = { ...sharedInputs, lanskiPrispevki: undefined };
  const { prispevki: minimalniPrispevki } = getRealniPrispevek(
    getMinimalnaOsnova(currentSettings.averageIncomeLastYear, 15),
    { revenue: 0, expenses: 0, salaryGross1: 0 },
    currentSettings
  );
  const ocene = [
    { label: t("settings.sp.lastYear.minimum"), znesek: minimalniPrispevki },
    {
      label: t("settings.sp.lastYear.normirani"),
      znesek: getNormiraniSPData(brezLanskih, currentSettings).lanskiPrispevki,
    },
    {
      label: t("settings.sp.lastYear.sp"),
      znesek: getSPData(brezLanskih, currentSettings).lanskiPrispevki,
    },
  ];
  const imaLanske =
    !!sharedInputs.lanskiPrispevki && !isNaN(sharedInputs.lanskiPrispevki);

  const znizanje = currentSettings.spZnizaniPrispevki ?? "brez";
  const spContent = (
    <div className="flex flex-col gap-3 py-2">
      <fieldset>
        <legend className="mb-2 text-sm font-medium">
          {t("settings.sp.reduced.legend")}
        </legend>
        <RadioOption
          name="sp-znizani"
          checked={znizanje === "brez"}
          onChange={() => nastavi("spZnizaniPrispevki")("brez")}
          label={t("settings.sp.reduced.none")}
        />
        <RadioOption
          name="sp-znizani"
          checked={znizanje === "prvo"}
          onChange={() => nastavi("spZnizaniPrispevki")("prvo")}
          label={t("settings.sp.reduced.first")}
          description={t("settings.sp.reduced.firstHint")}
        />
        <RadioOption
          name="sp-znizani"
          checked={znizanje === "drugo"}
          onChange={() => nastavi("spZnizaniPrispevki")("drugo")}
          label={t("settings.sp.reduced.second")}
          description={t("settings.sp.reduced.secondHint")}
        />
      </fieldset>
      <Vir href="https://pisrs.si/pregledPredpisa?id=ZAKO6280">
        {t("settings.source.zpiz")}
      </Vir>

      <div className="divider my-0" />

      <CurrencyInput
        icon={<CoinsEuroIcon className="size-5" />}
        label={t("settings.sp.lastYear.label")}
        placeholder={t("settings.sp.lastYear.placeholder")}
        value={sharedInputs.lanskiPrispevki || 0}
        onChange={(lanskiPrispevki) => updateSharedInputs({ lanskiPrispevki })}
        description={
          <table className="table-xs table-zebra mt-1">
            <tbody>
              {ocene.map(({ label, znesek }) => (
                <tr key={label}>
                  <td>{label}</td>
                  <td className="tabular-nums">{fmt.eur(znesek)}</td>
                  <td>
                    <button
                      type="button"
                      className="link link-accent"
                      onClick={() =>
                        updateSharedInputs({
                          lanskiPrispevki: Math.round(znesek),
                        })
                      }
                    >
                      {t("settings.sp.lastYear.choose")}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        }
      />
      {!imaLanske && (
        <div className="alert alert-soft text-sm">
          <InformationCircleIcon className="size-5 shrink-0 text-info" />
          <span>{t("settings.sp.lastYear.hint")}</span>
        </div>
      )}
    </div>
  );

  const malicaLetna = currentSettings.malicaDnevniZnesek * 21 * 12;
  const poslovodja = currentSettings.dooDruzbenikPoslovodja === true;
  const nagradaMax = getNagradaMax(currentSettings);
  const prevozMesecno = currentSettings.prevozniStroskiMesecniZnesek;

  const dooContent = (
    <div className="flex flex-col gap-3 py-2">
      <ToggleOption
        label={t("settings.doo.director.label")}
        description={t("settings.doo.director.hint")}
        value={poslovodja}
        onValueChange={nastavi("dooDruzbenikPoslovodja")}
      />
      <Vir href="https://www.fu.gov.si/fileadmin/Internet/Davki_in_druge_dajatve/Podrocja/Prispevki_za_socialno_varnost/Opis/Placevanje_prispevkov_za_socialno_varnost_za_zavarovance_-_druzbenike.doc">
        {t("settings.source.fursDirectors")}
      </Vir>

      <div className="divider my-0" />

      <ToggleOption
        label={t("term.meal")}
        description={t("settings.doo.meal.hint", {
          perDay: fmt.cents(currentSettings.malicaDnevniZnesek),
          perYear: fmt.eur(malicaLetna),
        })}
        value={currentSettings.malica !== false}
        onValueChange={nastavi("malica")}
      />
      <ToggleOption
        label={t("term.commute")}
        description={t("settings.doo.commute.hint", {
          perMonth: fmt.eur(prevozMesecno),
          perYear: fmt.eur(prevozMesecno * 12),
          perKm: fmt.cents(PREVOZ_NA_KILOMETER),
          minPerMonth: fmt.eur(PREVOZ_NAJMANJ_NA_MESEC),
        })}
        value={currentSettings.prevozniStroski === true}
        onValueChange={nastavi("prevozniStroski")}
      />
      {currentSettings.prevozniStroski && (
        <CurrencyInput
          icon={<CoinsEuroIcon className="size-5" />}
          label={t("settings.doo.commute.amount")}
          value={prevozMesecno}
          onChange={nastavi("prevozniStroskiMesecniZnesek")}
          description={t("settings.doo.commute.amountHint")}
        />
      )}
      <Vir href={`${FURS_ZAPOSLITEV}Povracila_stroskov_in_drugi_dohodki_iz_delovnega_razmerja.docx`}>
        {t("settings.source.fursReimbursements")}
      </Vir>

      {/* Onemogočen fieldset onemogoči tudi stikala v njem */}
      <fieldset
        disabled={poslovodja}
        className="flex flex-col gap-3 disabled:opacity-60"
      >
        {poslovodja && (
          <p className="text-sm text-muted">{t("settings.doo.employeesOnly")}</p>
        )}
        <ToggleOption
          label={t("settings.doo.holiday.label")}
          description={t("settings.doo.holiday.hint", {
            amount: fmt.eur(currentSettings.povprecnaPlacaDavcnoLeto),
          })}
          value={currentSettings.regres !== false}
          onValueChange={nastavi("regres")}
        />
        <Vir href={`${FURS_ZAPOSLITEV}Regres_za_letni_dopust.doc`}>
          {t("settings.source.fursHoliday")}
        </Vir>

        <ToggleOption
          label={t("settings.doo.christmas.label")}
          description={t(
            currentSettings.bozicnicaOprostPrispevkov
              ? "settings.doo.christmas.hintExempt"
              : "settings.doo.christmas.hintContributions",
            { amount: fmt.eur(currentSettings.minimalnaPlaca / 2) }
          )}
          value={currentSettings.bozicnica !== false}
          onValueChange={nastavi("bozicnica")}
        />
        <Vir href={`${FURS_ZAPOSLITEV}Dohodek_iz_delovnega_razmerja.doc`}>
          {t("settings.source.fursEmployment")}
        </Vir>

        <ToggleOption
          label={t("term.performanceBonus")}
          description={t(
            currentSettings.bozicnicaLocenOdNagrade
              ? "settings.doo.bonus.hintSeparate"
              : "settings.doo.bonus.hintShared",
            { amount: fmt.eur(nagradaMax) }
          )}
          value={currentSettings.nagradaPoslovnaUspesnost !== false}
          onValueChange={nastavi("nagradaPoslovnaUspesnost")}
        />
        {currentSettings.nagradaPoslovnaUspesnost !== false && (
          <CurrencyInput
            icon={<CoinsEuroIcon className="size-5" />}
            label={t("settings.doo.bonus.amount")}
            value={currentSettings.nagradaZnesek ?? nagradaMax}
            onChange={nastavi("nagradaZnesek")}
            description={t("settings.doo.bonus.amountHint", {
              amount: fmt.eur(nagradaMax),
            })}
          />
        )}
        <Vir href={`${FURS_ZAPOSLITEV}Placilo_za_poslovno_uspesnost_za_izplacila_od_1_1_2023_dalje.doc`}>
          {t("settings.source.fursBonus")}
        </Vir>
      </fieldset>
    </div>
  );

  const steviloOtrok = currentSettings.steviloOtrok ?? 0;
  const olajsavaVzdrzevaniTotal = getOlajsavaVzdrzevaniClani(currentSettings);
  const olajsavaZaOtroke =
    olajsavaVzdrzevaniTotal -
    (currentSettings.vzdrzevaniDrugiClani
      ? currentSettings.olajsavaZaDrugeClane
      : 0);
  const lestvica =
    "https://www.fu.gov.si/fileadmin/Internet/Davki_in_druge_dajatve/Podrocja/Dohodnina/Letna_odmera_dohodnine/Opis/Lestvica_za_leto_2026.docx";

  const olajsaveContent = (
    <div className="flex flex-col gap-3 py-2">
      <fieldset>
        <legend className="mb-1 text-sm font-medium">
          {t("settings.reliefs.children.legend")}
        </legend>
        <p className="mb-2 text-xs text-muted">
          {t("settings.reliefs.children.hint")}
        </p>
        <div className="flex flex-wrap gap-1">
          {[0, 1, 2, 3, 4, 5].map((n) => (
            <button
              type="button"
              key={n}
              aria-pressed={steviloOtrok === n}
              className={`btn btn-sm ${steviloOtrok === n ? "btn-accent" : "btn-ghost"}`}
              onClick={() => nastavi("steviloOtrok")(n)}
            >
              {n}
            </button>
          ))}
        </div>
        {steviloOtrok > 0 && (
          <p className="mt-1 text-xs text-muted">
            {t("settings.reliefs.children.amount", {
              amount: fmt.eur(olajsavaZaOtroke),
            })}
          </p>
        )}
      </fieldset>

      <ToggleOption
        label={t("settings.reliefs.partner.label")}
        description={t("settings.reliefs.partner.hint", {
          amount: fmt.eur(currentSettings.olajsavaZaDrugeClane),
        })}
        value={currentSettings.vzdrzevaniDrugiClani === true}
        onValueChange={nastavi("vzdrzevaniDrugiClani")}
      />
      {olajsavaVzdrzevaniTotal > 0 && (
        <p className="rounded-lg bg-base-200 p-2 text-xs">
          <T
            id="settings.reliefs.total"
            values={{ amount: fmt.eur(olajsavaVzdrzevaniTotal) }}
            tags={{ b: <span className="font-semibold" /> }}
          />
        </p>
      )}

      <div className="divider my-0" />

      <ToggleOption
        label={t("settings.reliefs.pdpz.label")}
        description={t("settings.reliefs.pdpz.hint", {
          max: fmt.eur(currentSettings.pdpzMaxZnesek),
        })}
        value={currentSettings.pdpz === true}
        onValueChange={nastavi("pdpz")}
      />
      {currentSettings.pdpz && (
        <CurrencyInput
          icon={<CoinsEuroIcon className="size-5" />}
          label={t("settings.reliefs.pdpz.amount")}
          value={currentSettings.pdpzZnesek ?? 2400}
          onChange={nastavi("pdpzZnesek")}
          description={t("settings.reliefs.pdpz.amountHint", {
            max: fmt.eur(currentSettings.pdpzMaxZnesek),
          })}
        />
      )}
      <Vir href={lestvica}>{t("settings.source.fursRates")}</Vir>
    </div>
  );

  const naprednoContent = (
    <div className="flex flex-col gap-3 py-2">
      <CurrencyInput
        icon={<CoinsEuroIcon className="size-5" />}
        label={t("settings.advanced.averageSalary")}
        value={currentSettings.averageIncomeLastYear}
        onChange={nastavi("averageIncomeLastYear")}
        description={t("settings.advanced.averageSalaryHint")}
      />
      <CurrencyInput
        icon={<CoinsEuroIcon className="size-5" />}
        label={t("settings.advanced.minimumWage")}
        value={currentSettings.minimalnaPlaca}
        onChange={nastavi("minimalnaPlaca")}
        description={t("settings.advanced.minimumWageHint", {
          mode: t("mode.DOOMinimalnaPlaca"),
        })}
      />
    </div>
  );

  return (
    <Tabs
      tabs={[
        { id: "olajsave", label: t("settings.tab.reliefs"), content: olajsaveContent },
        { id: "sp", label: t("settings.tab.sp"), content: spContent },
        { id: "doo", label: t("mode.DOO"), content: dooContent },
        { id: "napredno", label: t("settings.tab.advanced"), content: naprednoContent },
      ]}
    />
  );
}
