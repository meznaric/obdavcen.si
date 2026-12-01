import { useState } from "react";
import {
  AlertDiamondIcon,
  ChartDecreaseIcon,
} from "hugeicons-react";
import { useI18n } from "~/i18n/react";
import { Text } from "~/ui/common/Text/Text";
import { ToggleOption } from "~/ui/common/ToggleOption/ToggleOption";
import Footer from "~/ui/common/Footer/Footer";
import ExpandedNav from "~/ui/common/ExpandedNav/ExpandedNav";
import { allTaxModes } from "~/utils/taxModes";
import { Assumptions } from "./Assumptions";
import { GeneralSettings } from "./GeneralSettings";
import GraphArea from "./GraphArea";
import { Leaderboard } from "./Leaderboard/Leaderboard";
import WhatsNext from "./WhatsNext";
import { useSharedInputs } from "./useSharedInputs";

// Pod to mejo izračun predpostavlja zavarovanje za vse leto (opomba spodaj)
const NIZKI_PRIHODKI = 20000;

function Opomba({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-4">
      <AlertDiamondIcon
        className="mt-0.5 size-5 shrink-0 text-accent"
        aria-hidden="true"
      />
      <Text variant="body">{children}</Text>
    </li>
  );
}

export function IndexPage() {
  const { t, fmt } = useI18n();
  const {
    updateSharedInputs,
    sharedInputs,
    currentSettings,
    updateCurrentSettings,
    haveSettingsChanged,
    zZiurs,
    setZZiurs,
  } = useSharedInputs();
  const [showOnlyBestRate, setShowOnlyBestRate] = useState(true);

  return (
    <>
      <div className="flex flex-col gap-4 p-4">
        <ChartDecreaseIcon
          className="mx-auto size-12 text-error"
          aria-hidden="true"
        />
        <ExpandedNav />
      </div>
      {/*
        Razmik kot `space-y-4` v Tailwind CSS v3: zgornji rob vseh otrok razen
        prvega je 1rem in prevlada nad njihovimi `mt-*` razredi (npr. v nogi).
      */}
      <div className="container mx-auto max-w-5xl p-4 [&>:not([hidden])~:not([hidden])]:mt-4">
        <header className="mx-auto max-w-3xl space-y-2 pb-4 text-center sm:pb-6">
          <Text variant="h1">{t("home.title")}</Text>
          <Text className="text-lg">
            {t("home.lead", { year: currentSettings.year })}
          </Text>
          <Text variant="caption" className="hidden sm:block">
            {t("home.audience")}
          </Text>
        </header>

        <GeneralSettings
          currentSettings={currentSettings}
          updateCurrentSettings={updateCurrentSettings}
          haveSettingsChanged={haveSettingsChanged}
          updateSharedInputs={updateSharedInputs}
          sharedInputs={sharedInputs}
          zZiurs={zZiurs}
          setZZiurs={setZZiurs}
        />

        <div className="space-y-4 pt-4">
          {zZiurs && (
            <p
              role="status"
              className="alert alert-warning items-start text-left"
            >
              <AlertDiamondIcon className="size-5 shrink-0" aria-hidden="true" />
              {t("home.ziurs.active")}
            </p>
          )}
          <Leaderboard
            imaZaposlitev={sharedInputs.imaZaposlitev}
            modes={allTaxModes}
            sharedInputs={sharedInputs}
            currentSettings={currentSettings}
            updateSharedInputs={updateSharedInputs}
            updateCurrentSettings={updateCurrentSettings}
          />
        </div>

        <section aria-labelledby="graf" className="pt-16">
          <Text variant="h2" id="graf" className="block text-center">
            {t("home.chart.title")}
          </Text>
          <Text variant="caption" className="mt-2 block text-center">
            {t("home.chart.caption")}
          </Text>
          <ToggleOption
            className="mx-auto mt-2"
            label={t("home.chart.onlyBest")}
            value={showOnlyBestRate}
            onValueChange={setShowOnlyBestRate}
          />
          <GraphArea
            showOnlyBestRate={showOnlyBestRate}
            currentRevenue={sharedInputs.revenue}
            sharedInputs={sharedInputs}
            currentSettings={currentSettings}
          />
        </section>

        <section aria-labelledby="kaj-upostevamo" className="space-y-4 pt-16">
          <Text variant="h2" id="kaj-upostevamo" className="block text-center">
            {t("home.assumptions.title")}
          </Text>
          <Assumptions />
          <ul className="space-y-4 rounded-md bg-base-100 p-4 shadow-xl">
            <Opomba>{t("home.note.beta")}</Opomba>
            <Opomba>
              {t("home.note.lowRevenue", {
                threshold: fmt.eur(NIZKI_PRIHODKI),
              })}
            </Opomba>
            <Opomba>{t("home.note.accounting")}</Opomba>
          </ul>
        </section>

        <WhatsNext />
        <Footer />
      </div>
    </>
  );
}
