import { NavLink } from "react-router";
import { AlertCircleIcon, ChartIncreaseIcon, Home11Icon } from "hugeicons-react";
import { twMerge } from "tailwind-merge";
import { useI18n } from "~/i18n/react";
import { LanguageSwitcher } from "../LanguageSwitcher/LanguageSwitcher";

export default function ExpandedNav() {
  const { t, href } = useI18n();
  return (
    <div className="flex justify-center sm:mx-auto gap-4 p-2 rounded-lg bg-base-100 shadow-lg flex-col sm:flex-row">
      <CustomNavLink to={href("home")} icon={Home11Icon}>
        {t("nav.compare")}
      </CustomNavLink>
      <CustomNavLink to={href("news")} icon={AlertCircleIcon} iconClassName="text-info">
        {t("nav.news")}
      </CustomNavLink>
      <CustomNavLink to={href("etf")} icon={ChartIncreaseIcon} iconClassName="text-success">
        {t("nav.investing")}
      </CustomNavLink>
      {/* <CustomNavLink to="/izplacilo/normirani-sp">Normirani s. p.</CustomNavLink> */}
      {/* <CustomNavLink to="/izplacilo/sp">S. p.</CustomNavLink> */}
      {/* <CustomNavLink to="/izplacilo/doo">D. o. o.</CustomNavLink> */}
      <LanguageSwitcher />
    </div>
  );
}

function CustomNavLink({
  children,
  to,
  icon: Icon,
  iconClassName,
}: {
  children: React.ReactNode;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  // Barva ikone, ko povezava ni aktivna (na aktivnem gumbu ima barvo besedila)
  iconClassName?: string;
}) {
  return (
    <NavLink
      className={({ isActive }) => twMerge("btn btn-sm", isActive && "btn-accent")}
      to={to}
      prefetch="intent"
      // Brez `end` bi bila /en aktivna tudi na /en/whats-new
      end
    >
      {({ isActive }) => (
        <>
          <Icon className={twMerge("size-4", !isActive && iconClassName)} />
          {children}
        </>
      )}
    </NavLink>
  );
}
