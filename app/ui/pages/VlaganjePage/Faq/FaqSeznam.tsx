import { HelpCircleIcon, LinkSquare02Icon } from "hugeicons-react";
import { useI18n } from "~/i18n/react";
import { Card } from "~/ui/common/Card/Card";
import { Text } from "~/ui/common/Text/Text";
import { faqSkupine, type FaqVnos } from "./faq";
import { VirPovezava } from "./gradniki";
import type { Vir } from "./viri";

export function FaqSeznam({ vnosi }: { vnosi: FaqVnos[] }) {
  const { t } = useI18n();
  return (
    <section id="vprasanja" className="space-y-6 scroll-mt-4">
      <Text variant="h2" as="h2" className="text-2xl flex items-center gap-2">
        <HelpCircleIcon className="size-7 text-accent" />
        {t("etf.faqList.title")}
      </Text>
      <Kazalo vnosi={vnosi} />
      {faqSkupine.map((skupina) => (
        <div
          key={skupina.id}
          id={skupina.id}
          className="space-y-4 scroll-mt-4"
        >
          <h3 className="text-xl font-semibold">{t(skupina.naslov)}</h3>
          {vnosi
            .filter((v) => v.skupina === skupina.id)
            .map((v) => (
              <FaqKartica key={v.id} vnos={v} />
            ))}
        </div>
      ))}
    </section>
  );
}

function Kazalo({ vnosi }: { vnosi: FaqVnos[] }) {
  const { t } = useI18n();
  return (
    <nav aria-label={t("etf.faqList.index")} className="grid gap-4 sm:grid-cols-3 text-sm">
      {faqSkupine.map((skupina) => (
        <div key={skupina.id}>
          <p className="font-semibold mb-1">
            <a href={`#${skupina.id}`} className="link link-hover">
              {t(skupina.naslov)}
            </a>
          </p>
          <ul className="space-y-1">
            {vnosi
              .filter((v) => v.skupina === skupina.id)
              .map((v) => (
                <li key={v.id}>
                  <a href={`#${v.id}`} className="link link-hover">
                    {v.vprasanje}
                  </a>
                </li>
              ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function FaqKartica({ vnos }: { vnos: FaqVnos }) {
  const { t } = useI18n();
  return (
    <div id={vnos.id} className="scroll-mt-4">
      <Card className="card-body gap-3">
        <h4 className="text-lg font-semibold">{vnos.vprasanje}</h4>
        <p>{vnos.odgovor}</p>
        <details className="collapse collapse-arrow bg-base-200">
          <summary className="collapse-title font-medium">
            {t("etf.faqList.details")}
          </summary>
          <div className="collapse-content space-y-5">
            <div>
              <h5 className="font-semibold mb-1">{t("etf.faqList.rule")}</h5>
              <div className="prose prose-sm max-w-none">{vnos.pravilo}</div>
            </div>
            <div>
              <h5 className="font-semibold mb-2">{t("etf.faqList.example")}</h5>
              {vnos.primer}
            </div>
            <SeznamVirov viri={vnos.viri} />
          </div>
        </details>
      </Card>
    </div>
  );
}

/** Seznam virov; `brezNaslova` za seznam, ki ima naslov že nad sabo. */
export function SeznamVirov({
  viri,
  brezNaslova = false,
}: {
  viri: Vir[];
  brezNaslova?: boolean;
}) {
  const { t } = useI18n();
  return (
    <div>
      {!brezNaslova && (
        <h5 className="font-semibold mb-1">{t("etf.faqList.sources")}</h5>
      )}
      <ul className="space-y-1 text-sm">
        {viri.map((vir) => (
          <li key={vir.naslov} className="flex gap-2 items-start">
            <LinkSquare02Icon className="size-4 shrink-0 mt-0.5 opacity-70" />
            <VirPovezava vir={vir} />
          </li>
        ))}
      </ul>
    </div>
  );
}
