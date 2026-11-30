// .po catalogs are compiled to modules by tools/i18n/vite-plugin.ts.
declare module "*.po" {
  const catalog: import("./ast").Catalog;
  export default catalog;
}
