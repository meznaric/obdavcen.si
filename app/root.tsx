import { useMemo } from "react";
import {
  isRouteErrorResponse,
  Link,
  Links,
  LinksFunction,
  LoaderFunctionArgs,
  Meta,
  Outlet,
  redirect,
  Scripts,
  ScrollRestoration,
  ShouldRevalidateFunction,
  useLocation,
  useRouteError,
  useRouteLoaderData,
} from "react-router";
import { catalogs } from "~/i18n/catalogs.server";
import { localeFromPath, pages } from "~/i18n/config";
import { createI18n } from "~/i18n/i18n";
import { I18nProvider, useOptionalI18n } from "~/i18n/react";
import { Text } from "~/ui/common/Text/Text";

import "./tailwind.css";

export const links: LinksFunction = () => [
  { rel: "icon", href: "/favicon.ico", sizes: "48x48" },
  { rel: "icon", type: "image/png", href: "/favicon-32x32.png", sizes: "32x32" },
  { rel: "icon", type: "image/png", href: "/favicon-16x16.png", sizes: "16x16" },
  { rel: "apple-touch-icon", href: "/apple-touch-icon.png", sizes: "180x180" },
  { rel: "manifest", href: "/site.webmanifest" },
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
  },
];

export function loader({ request }: LoaderFunctionArgs) {
  const host = request.headers.get("host");
  if (host === "www.obdavcen.si") {
    const url = new URL(request.url);
    url.host = "obdavcen.si";
    url.protocol = "https:";
    return redirect(url.toString(), 301);
  }

  // Brskalniku pošljemo le prevode jezika strani. Pri navigaciji v brskalniku
  // pride zahteva za podatke kot /en.data oziroma /_root.data za »/«.
  const pathname = new URL(request.url).pathname.replace(/(\/_root)?\.data$/, "");
  const locale = localeFromPath(pathname || "/");
  return { locale, messages: catalogs[locale] };
}

// The catalog only changes with the language. In dev, reload it as usual so
// edits to the .po files show up.
export const shouldRevalidate: ShouldRevalidateFunction = ({
  currentUrl,
  nextUrl,
  defaultShouldRevalidate,
}) =>
  localeFromPath(currentUrl.pathname) !== localeFromPath(nextUrl.pathname) ||
  (import.meta.env.DEV && defaultShouldRevalidate);

export function Layout({ children }: { children: React.ReactNode }) {
  const data = useRouteLoaderData<typeof loader>("root");
  const { pathname } = useLocation();
  const i18n = useMemo(
    () => data && createI18n(data.locale, data.messages),
    [data]
  );
  return (
    <html lang={data?.locale ?? localeFromPath(pathname)}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {/* Brskalnik že pred nalaganjem CSS uporabi temo sistema (brez belega bliska) */}
        <meta name="color-scheme" content="light dark" />
        <script
          async
          src="https://scripts.simpleanalyticscdn.com/latest.js"
        ></script>
        <Meta />
        <Links />
      </head>
      <body>
        {i18n ? <I18nProvider value={i18n}>{children}</I18nProvider> : children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary() {
  const error = useRouteError();
  const i18n = useOptionalI18n();
  const notFound = isRouteErrorResponse(error) && error.status === 404;
  const status = isRouteErrorResponse(error) ? error.status : 500;

  return (
    <main className="mx-auto max-w-xl space-y-6 px-4 py-24 text-center">
      {/* Without the root loader's data there are no messages to show */}
      {i18n ? (
        <>
          <title>
            {notFound ? i18n.t("error.notFound.title") : i18n.t("error.title")}
          </title>
          <Text variant="h1">
            {notFound
              ? i18n.t("error.notFound.heading")
              : i18n.t("error.heading")}
          </Text>
          <Text className="text-muted">
            {notFound ? i18n.t("error.notFound.body") : i18n.t("error.body")}
          </Text>
          <Link to={i18n.href("home")} className="btn btn-accent">
            {i18n.t("error.backToCalculator")}
          </Link>
        </>
      ) : (
        <>
          <Text variant="h1">{status}</Text>
          <Link to={pages.home.sl} className="btn btn-accent">
            obdavcen.si
          </Link>
        </>
      )}
      {import.meta.env.DEV && error instanceof Error && (
        <pre className="overflow-x-auto rounded-box bg-base-200 p-4 text-left text-xs">
          {error.stack}
        </pre>
      )}
    </main>
  );
}
