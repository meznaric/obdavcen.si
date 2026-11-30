import { route, type RouteConfig } from "@react-router/dev/routes";
import { flatRoutes } from "@react-router/fs-routes";
import {
  defaultLocale,
  locales,
  pageRouteFiles,
  pages,
  type Page,
} from "./i18n/config";

// Pages in other languages reuse the Slovenian route modules under their own
// paths (/en, /en/whats-new); the root loader picks the language from the URL.
const localizedRoutes = locales
  .filter((locale) => locale !== defaultLocale)
  .flatMap((locale) =>
    (Object.keys(pages) as Page[]).map((page) =>
      route(pages[page][locale].slice(1), pageRouteFiles[page], {
        id: `${locale}/${page}`,
      })
    )
  );

export default flatRoutes({
  ignoredRouteFiles: ["**/.*", "**/*.template.mdx"],
}).then((routes) => [...routes, ...localizedRoutes]) satisfies RouteConfig;
