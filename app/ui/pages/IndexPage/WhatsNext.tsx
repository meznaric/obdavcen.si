import { Link } from "react-router";
import { Github01Icon, InformationCircleIcon, Mail02Icon } from "hugeicons-react";
import { useI18n } from "~/i18n/react";
import { Text } from "~/ui/common/Text/Text";

export default function WhatsNext() {
  const { t } = useI18n();
  return (
    <>
      <Text variant="h2" as="span" className="text-center pt-24 block">
        {t("contact.title")}
      </Text>
      <div className="alert text-sm max-w-xl mx-auto" role="alert">
        <InformationCircleIcon className="w-6 h-6 " />
        <div>
          <p className="py-2">{t("contact.body")}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Link
              className="btn-sm btn-neutral btn"
              to="mailto:vito@otivia.com"
            >
              <Mail02Icon className="w-4 h-4 mr-1" />
              vito@otivia.com
            </Link>
            <Link
              className="btn-sm btn-ghost btn"
              to="https://github.com/meznaric/obdavcen.si/issues"
            >
              <Github01Icon className="w-4 h-4 mr-1" />
              {t("contact.github")}
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
