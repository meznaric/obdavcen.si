/**
 * Minimal gettext .po reader for key-based catalogs: each entry's msgid is a
 * stable message key and msgstr is the message for the file's locale.
 * Plural forms are written with ICU syntax inside msgstr, so msgid_plural,
 * msgstr[n] and msgctxt are rejected rather than silently ignored.
 */

export interface PoEntry {
  key: string;
  value: string;
  /** 1-based line of the msgid, for error messages. */
  line: number;
  fuzzy: boolean;
}

export interface PoFile {
  headers: Record<string, string>;
  entries: PoEntry[];
}

const ESCAPES: Record<string, string> = {
  n: "\n",
  t: "\t",
  '"': '"',
  "\\": "\\",
};

function unquote(literal: string, where: string): string {
  const match = /^"((?:[^"\\]|\\.)*)"\s*$/.exec(literal);
  if (!match) throw new Error(`${where}: expected a "quoted string"`);
  return match[1].replace(/\\(.)/g, (_, char: string) => {
    const replacement = ESCAPES[char];
    if (replacement === undefined) {
      throw new Error(`${where}: unsupported escape \\${char}`);
    }
    return replacement;
  });
}

export function parsePo(source: string, file: string): PoFile {
  const entries: PoEntry[] = [];
  const headers: Record<string, string> = {};
  const seen = new Set<string>();

  let entry: { key: string; value: string; line: number; fuzzy: boolean } | null =
    null;
  let field: "key" | "value" | null = null;
  let fuzzy = false;

  const finish = () => {
    if (!entry) return;
    if (field !== "value") {
      throw new Error(`${file}:${entry.line}: msgid without msgstr`);
    }
    if (entry.key === "") {
      for (const header of entry.value.split("\n")) {
        const colon = header.indexOf(":");
        if (colon > 0) {
          headers[header.slice(0, colon).trim()] = header.slice(colon + 1).trim();
        }
      }
    } else {
      if (seen.has(entry.key)) {
        throw new Error(`${file}:${entry.line}: duplicate key "${entry.key}"`);
      }
      seen.add(entry.key);
      entries.push(entry);
    }
    entry = null;
    field = null;
    fuzzy = false;
  };

  source.split(/\r?\n/).forEach((raw, index) => {
    const lineNo = index + 1;
    const where = `${file}:${lineNo}`;
    const line = raw.trim();

    if (line === "") return finish();
    if (line.startsWith("#~")) return; // obsolete entry
    if (line.startsWith("#")) {
      if (line.startsWith("#,") && /\bfuzzy\b/.test(line)) fuzzy = true;
      return;
    }

    const keyword = /^(msgctxt|msgid_plural|msgid|msgstr\[\d+\]|msgstr)\s+(.*)$/.exec(
      line
    );
    if (keyword) {
      const [, name, rest] = keyword;
      if (name === "msgid") {
        finish();
        entry = { key: unquote(rest, where), value: "", line: lineNo, fuzzy };
        field = "key";
      } else if (name === "msgstr") {
        if (!entry || field !== "key") throw new Error(`${where}: msgstr without msgid`);
        entry.value = unquote(rest, where);
        field = "value";
      } else {
        throw new Error(
          `${where}: ${name} is not supported. Use the message key as msgid and ICU plurals inside msgstr.`
        );
      }
      return;
    }

    if (line.startsWith('"')) {
      if (!entry || !field) throw new Error(`${where}: string outside of an entry`);
      entry[field] += unquote(line, where);
      return;
    }

    throw new Error(`${where}: unexpected line: ${line}`);
  });
  finish();

  return { headers, entries };
}
