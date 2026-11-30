import { Link, useLocation } from "react-router";
import { TranslateIcon } from "hugeicons-react";
import { twMerge } from "tailwind-merge";
import { localeNames, locales, pageFromPath, pages } from "~/i18n/config";
import { useI18n } from "~/i18n/react";

/**
 * Links to the current page in every other language, each named in its own
 * language. Pages that exist in one language only link to the home page.
 */
export function LanguageSwitcher({ className }: { className?: string }) {
  const { locale } = useI18n();
  const { pathname } = useLocation();
  const page = pageFromPath(pathname) ?? "home";

  return locales
    .filter((target) => target !== locale)
    .map((target) => (
      <Link
        key={target}
        to={pages[page][target]}
        hrefLang={target}
        lang={target}
        prefetch="intent"
        className={twMerge("btn btn-sm btn-ghost", className)}
      >
        <TranslateIcon className="size-4" aria-hidden="true" />
        {localeNames[target]}
      </Link>
    ));
}
