import { AlertDiamondIcon } from "hugeicons-react";
import { T, useI18n } from "~/i18n/react";
import { Card } from "~/ui/common/Card/Card";
import { Text } from "~/ui/common/Text/Text";

function Assumption({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-4">
      <AlertDiamondIcon className="w-5 h-5 size-5 shrink-0 text-accent" />
      <Text variant="body">{children}</Text>
    </div>
  );
}

const poudarek = <span className="font-bold text-accent" />;

export function Assumptions() {
  const { t } = useI18n();
  return (
    <Card className="flex flex-col gap-4 p-4 justify-center">
      <Assumption>{t("home.assumption.audience")}</Assumption>
      <Assumption>{t("home.assumption.informative")}</Assumption>
      <Assumption>
        <T id="home.assumption.year" tags={{ em: poudarek }} />
      </Assumption>
      <Assumption>
        <T id="home.assumption.doo" tags={{ em: poudarek }} />
      </Assumption>
    </Card>
  );
}
