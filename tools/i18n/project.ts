/**
 * Compiles every <locale>.po catalog in a directory, cross-checks them, and
 * renders the TypeScript schema the app's `t()` / `<T>` are typed against.
 *
 * Checks (all problems are reported together):
 *  - syntax of the .po files and of each ICU message, no empty messages
 *  - every locale defines exactly the same keys
 *  - every locale uses the same {arguments} and plural arguments for a key, so
 *    no number is silently dropped. Rich-text tags may differ: emphasis is a
 *    stylistic choice of each language.
 *  - plurals cover every CLDR category of their locale (Slovenian needs one,
 *    two, few and other) and no category the locale doesn't have
 *
 * Messages get their language's typography (see typography.ts) on the way.
 */
import { readdirSync, readFileSync, existsSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import type { Catalog } from "../../app/i18n/ast.ts";
import { compileMessage, type MessageInfo } from "./icu.ts";
import { parsePo } from "./po.ts";
import { applyTypography } from "./typography.ts";

export interface CompiledProject {
  catalogs: Record<string, Catalog>;
  schema: string;
  warnings: string[];
  files: string[];
}

export function poFiles(dir: string): string[] {
  return readdirSync(dir)
    .filter((name) => name.endsWith(".po"))
    .sort()
    .map((name) => join(dir, name));
}

const sameSet = (a: Set<string>, b: Set<string>) =>
  a.size === b.size && [...a].every((item) => b.has(item));
const list = (items: Iterable<string>) => [...items].sort().join(", ") || "none";

export function compileProject(dir: string): CompiledProject {
  const files = poFiles(dir);
  const errors: string[] = [];
  const warnings: string[] = [];
  const catalogs: Record<string, Catalog> = {};
  const infos: Record<string, Map<string, MessageInfo>> = {};
  // Keys whose message failed to parse: already reported, so they are not
  // reported again as missing or mismatched.
  const broken = new Set<string>();

  if (files.length === 0) errors.push(`No .po catalogs found in ${dir}`);

  for (const file of files) {
    const locale = basename(file, ".po");
    const catalog: Catalog = {};
    const localeInfos = new Map<string, MessageInfo>();
    catalogs[locale] = catalog;
    infos[locale] = localeInfos;

    let po;
    try {
      po = parsePo(readFileSync(file, "utf8"), file);
    } catch (error) {
      errors.push((error as Error).message);
      continue;
    }
    if (po.headers.Language !== locale) {
      errors.push(`${file}: header "Language: ${po.headers.Language ?? ""}" should be "${locale}"`);
    }

    const categories = new Set(
      new Intl.PluralRules(locale).resolvedOptions().pluralCategories
    );
    for (const entry of po.entries) {
      const where = `${file}:${entry.line} "${entry.key}"`;
      if (entry.fuzzy) warnings.push(`${where}: marked fuzzy, review the translation`);
      if (entry.value.trim() === "") {
        errors.push(`${where}: empty message`);
        broken.add(entry.key);
        continue;
      }
      try {
        const { message, info } = compileMessage(
          applyTypography(locale, entry.value)
        );
        catalog[entry.key] = message;
        localeInfos.set(entry.key, info);
        for (const [name, selectors] of info.plurals) {
          const used = [...selectors].filter((selector) => !selector.startsWith("="));
          const missing = [...categories].filter((category) => !selectors.has(category));
          const unknown = used.filter((category) => !categories.has(category as Intl.LDMLPluralRule));
          if (missing.length) {
            errors.push(`${where}: plural {${name}} is missing ${list(missing)} (${locale} uses ${list(categories)})`);
          }
          if (unknown.length) {
            errors.push(`${where}: plural {${name}} uses ${list(unknown)}, which ${locale} does not have`);
          }
        }
      } catch (error) {
        errors.push(`${where}: ${(error as Error).message}`);
        broken.add(entry.key);
      }
    }
  }

  const locales = Object.keys(infos);
  const allKeys = new Set(locales.flatMap((locale) => [...infos[locale].keys()]));
  const schema = new Map<string, MessageInfo>();

  for (const key of [...allKeys].sort()) {
    if (broken.has(key)) continue;
    const present = locales.filter((locale) => infos[locale].has(key));
    const missingIn = locales.filter((locale) => !infos[locale].has(key));
    if (missingIn.length) errors.push(`"${key}" is missing in ${list(missingIn)}`);
    if (present.length === 0) continue;

    const [reference, ...others] = present;
    const base = infos[reference].get(key)!;
    const merged: MessageInfo = {
      args: new Set(base.args),
      plurals: new Map(base.plurals),
      tags: new Set(base.tags),
    };
    for (const locale of others) {
      const info = infos[locale].get(key)!;
      if (!sameSet(base.args, info.args)) {
        errors.push(`"${key}": ${reference} uses {${list(base.args)}} but ${locale} uses {${list(info.args)}}`);
      }
      const basePlurals = new Set(base.plurals.keys());
      const plurals = new Set(info.plurals.keys());
      if (!sameSet(basePlurals, plurals)) {
        errors.push(`"${key}": ${reference} pluralizes {${list(basePlurals)}} but ${locale} pluralizes {${list(plurals)}}`);
      }
      info.args.forEach((arg) => merged.args.add(arg));
      info.plurals.forEach((selectors, name) => merged.plurals.set(name, selectors));
      info.tags.forEach((tag) => merged.tags.add(tag));
    }
    schema.set(key, merged);
  }

  if (errors.length) {
    throw new Error(`Invalid translation catalogs:\n  - ${errors.join("\n  - ")}`);
  }
  return { catalogs, schema: renderSchema(schema), warnings, files };
}

const union = (names: Iterable<string>) =>
  [...names].sort().map((name) => JSON.stringify(name)).join(" | ");

function renderSchema(schema: Map<string, MessageInfo>): string {
  const lines = [...schema].map(([key, info]) => {
    const args = [...info.args].filter((arg) => !info.plurals.has(arg));
    const fields = [
      args.length && `args: ${union(args)}`,
      info.plurals.size && `plurals: ${union(info.plurals.keys())}`,
      info.tags.size && `tags: ${union(info.tags)}`,
    ].filter(Boolean);
    return `  ${JSON.stringify(key)}: ${fields.length ? `{ ${fields.join("; ")} }` : "Plain"};`;
  });
  return [
    "// Generated from app/i18n/locales/*.po by tools/i18n. Do not edit:",
    "// run `yarn i18n` (or keep `yarn dev` running) after changing a catalog.",
    "",
    "/** A message without values or tags. */",
    "type Plain = Record<never, never>;",
    "",
    "export interface MessageSchema {",
    ...lines,
    "}",
    "",
  ].join("\n");
}

/** Writes the file only when its content changes, to avoid needless rebuilds. */
export function writeIfChanged(file: string, content: string): boolean {
  if (existsSync(file) && readFileSync(file, "utf8") === content) return false;
  writeFileSync(file, content);
  return true;
}
