import { Link } from "react-router";
import { settingsByYear } from "~/constants";
import { ziurs } from "~/constants/2026/ziurs";
import { defaultLocale } from "~/i18n/config";
import { T, useI18n } from "~/i18n/react";
import { ToggleOption } from "~/ui/common/ToggleOption/ToggleOption";
import { REFERENDUM_ZIURS } from "~/ui/common/ExpandedNav/ExpandedNav";
import { ZunanjaPovezava } from "~/ui/pages/VlaganjePage/Faq/gradniki";
import { getMaksimalnaOsnova, getMinimalnaOsnova } from "~/utils/prispevki";

const DVK_URL =
  "https://www.dvk-rs.si/volitve-in-referendumi/referendumi/volitve-referenduma/zakonodajni-referendum-o-ziurs/";

// Veljavna pravila za primerjavo (»zdaj …«)
const zdaj = settingsByYear[2026];

/**
 * Stikalo, ki izračun preklopi na pravila predlaganega zakona ZIURS, in
 * seznam sprememb, ki jih izračun takrat upošteva. Zneski so iz istih
 * konstant kot izračun.
 */
export function ZiursToggle({
  value,
  onChange,
}: {
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  const { t } = useI18n();
  return (
    <div className="mt-3 rounded-box border border-base-300 px-2 py-1">
      <ToggleOption
        className="w-full"
        label={t("inputs.ziurs.label")}
        description={t("inputs.ziurs.description")}
        value={value}
        onValueChange={onChange}
      />
      <details className="px-2 pb-2 text-sm">
        <summary className="link link-hover w-fit">
          {t("inputs.ziurs.whatChanges")}
        </summary>
        <ZiursSpremembe />
      </details>
    </div>
  );
}

function ZiursSpremembe() {
  const { t, fmt, locale } = useI18n();
  const b = { b: <strong /> };
  const meja = (pas: { maxNumber?: number }) => fmt.eur(pas.maxNumber ?? 0);
  const [n1, n2, n3] = ziurs.normiranOdhodki;
  const [p1, p2] = ziurs.normiranPopoldanskiOdhodki;
  const visjiRazred = zdaj.normiranTaxBrackets.at(-1)?.percentage ?? 0;
  const link = (
    <ZunanjaPovezava
      href={DVK_URL}
      hrefLang={locale === defaultLocale ? undefined : defaultLocale}
    />
  );

  return (
    <div className="mt-2 space-y-2">
      <ul className="list-disc space-y-1 pl-5">
        <li>
          <T
            id="inputs.ziurs.change.flatRate"
            tags={b}
            values={{
              r1: fmt.rate(n1.percentage),
              l1: meja(n1),
              r2: fmt.rate(n2.percentage),
              l2: meja(n2),
              r3: fmt.rate(n3.percentage),
              l3: meja(n3),
              nowRate: fmt.rate(zdaj.normiranOdhodki[0].percentage),
              nowLimit: meja(zdaj.normiranOdhodki[0]),
              tax: fmt.rate(ziurs.normiranTaxBrackets[0].percentage),
              highRate: fmt.rate(visjiRazred),
              limit: fmt.eur(ziurs.normiranMaxRevenue),
            }}
          />
        </li>
        <li>
          <T
            id="inputs.ziurs.change.sideFlatRate"
            tags={b}
            values={{
              r1: fmt.rate(p1.percentage),
              l1: meja(p1),
              r2: fmt.rate(p2.percentage),
              l2: meja(p2),
              nowRate: fmt.rate(zdaj.normiranPopoldanskiOdhodki[0].percentage),
              nowLimit: meja(zdaj.normiranPopoldanskiOdhodki[0]),
              tax: fmt.rate(ziurs.normiranPopoldanskiTaxBrackets[0].percentage),
              limit: fmt.eur(ziurs.normiranPopoldanskiMaxRevenue),
            }}
          />
        </li>
        <li>
          <T
            id="inputs.ziurs.change.cap"
            tags={b}
            values={{
              cap: fmt.eur(ziurs.najvisjaOsnovaPrispevkov.znesek),
              nowMax: fmt.eur(getMaksimalnaOsnova(zdaj.averageIncomeLastYear)),
            }}
          />
        </li>
        <li>
          <T
            id="inputs.ziurs.change.lowIncome"
            tags={b}
            values={{
              threshold: fmt.eur(zdaj.minimalnaPlaca * 12),
              base: fmt.eur(
                ziurs.znizanaOsnovaSamozaposleni.delezMinimalnePlace *
                  zdaj.minimalnaPlaca
              ),
              share: fmt.rate(ziurs.znizanaOsnovaSamozaposleni.delezMinimalnePlace),
              nowBase: fmt.eur(getMinimalnaOsnova(zdaj.averageIncomeLastYear)),
            }}
          />
        </li>
        <li>
          <T
            id="inputs.ziurs.change.longTermCare"
            tags={b}
            values={{ amount: fmt.cents(zdaj.popoldanskiDO.at(-1)?.znesek ?? 0) }}
          />
        </li>
      </ul>
      <p className="font-medium">
        <T
          id="inputs.ziurs.explainer"
          tags={{
            link: (
              <Link
                to={REFERENDUM_ZIURS}
                className="link"
                hrefLang={locale === defaultLocale ? undefined : defaultLocale}
                prefetch="intent"
              />
            ),
          }}
        />
      </p>
      <p>{t("inputs.ziurs.timing")}</p>
      <p>
        <T id="inputs.ziurs.notIncluded" tags={{ link }} />
      </p>
    </div>
  );
}
