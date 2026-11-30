/**
 * Compiles the ICU MessageFormat subset used in the catalogs:
 *
 *   {name}                                   value inserted as-is
 *   {count, plural, one {…} other {…}}       CLDR plural categories or =N
 *   #                                        the plural's number (in a branch)
 *   <tag>…</tag>, <tag/>                     rich-text elements
 *
 * A "<" that does not start a tag is literal text. Literal braces are not
 * supported.
 */
import type { Message, Part } from "../../app/i18n/ast.ts";

export interface MessageInfo {
  args: Set<string>;
  /** Plural argument → selectors used across all of its occurrences. */
  plurals: Map<string, Set<string>>;
  tags: Set<string>;
}

const IDENT = /[A-Za-z_][\w]*/y;
const OPEN_TAG = /<([A-Za-z][\w-]*)>/y;
const CLOSE_TAG = /<\/([A-Za-z][\w-]*)\s*>/y;
const SELF_CLOSING_TAG = /<([A-Za-z][\w-]*)\s*\/>/y;
const SELECTOR = /=\d+|[a-z]+/y;

interface Context {
  /** Tag whose closing element ends this sequence. */
  tag?: string;
  /** Inside a plural branch: a "}" ends this sequence. */
  inBranch?: boolean;
  /** Nearest enclosing plural argument, for "#". */
  plural?: string;
}

export function compileMessage(source: string): {
  message: Message;
  info: MessageInfo;
} {
  const info: MessageInfo = { args: new Set(), plurals: new Map(), tags: new Set() };
  let pos = 0;

  const fail = (reason: string): never => {
    throw new Error(`${reason} at offset ${pos} in: ${source}`);
  };

  const match = (pattern: RegExp) => {
    pattern.lastIndex = pos;
    const result = pattern.exec(source);
    if (result) pos = pattern.lastIndex;
    return result;
  };

  const skipSpace = () => {
    while (pos < source.length && /\s/.test(source[pos])) pos++;
  };

  const expect = (char: string) => {
    if (source[pos] !== char) fail(`Expected "${char}"`);
    pos++;
  };

  const ident = () => match(IDENT)?.[0] ?? fail("Expected a name");

  function parseArgument(context: Context): Part {
    expect("{");
    skipSpace();
    const name = ident();
    skipSpace();
    if (source[pos] === "}") {
      pos++;
      info.args.add(name);
      return { a: name };
    }
    expect(",");
    skipSpace();
    const type = ident();
    if (type !== "plural") fail(`Unsupported argument type "${type}"`);
    skipSpace();
    expect(",");

    const options: Record<string, Part[]> = {};
    const selectors = info.plurals.get(name) ?? new Set<string>();
    info.plurals.set(name, selectors);
    skipSpace();
    while (source[pos] !== "}") {
      if (pos >= source.length) fail(`Unterminated plural "${name}"`);
      const selector = match(SELECTOR)?.[0] ?? fail("Expected a plural selector");
      if (selector in options) fail(`Duplicate plural selector "${selector}"`);
      skipSpace();
      expect("{");
      options[selector] = parseParts({ ...context, tag: undefined, inBranch: true, plural: name });
      expect("}");
      selectors.add(selector);
      skipSpace();
    }
    pos++;
    if (!options.other) fail(`Plural "${name}" needs an "other" branch`);
    return { p: name, o: options };
  }

  function parseParts(context: Context): Part[] {
    const parts: Part[] = [];
    let text = "";
    const flush = () => {
      if (text) parts.push(text);
      text = "";
    };

    while (pos < source.length) {
      const char = source[pos];
      if (char === "{") {
        flush();
        parts.push(parseArgument(context));
      } else if (char === "}") {
        if (context.inBranch && context.tag === undefined) break;
        fail('Unexpected "}"');
      } else if (char === "#" && context.plural) {
        flush();
        parts.push({ n: context.plural });
        pos++;
      } else if (char === "<") {
        const close = match(CLOSE_TAG);
        if (close) {
          if (close[1] === context.tag) {
            pos -= close[0].length;
            break;
          }
          fail(`Unexpected </${close[1]}>`);
        }
        const selfClosing = match(SELF_CLOSING_TAG);
        const open = selfClosing ? null : match(OPEN_TAG);
        if (selfClosing) {
          flush();
          info.tags.add(selfClosing[1]);
          parts.push({ t: selfClosing[1] });
        } else if (open) {
          flush();
          const tag = open[1];
          info.tags.add(tag);
          const children = parseParts({ ...context, tag, inBranch: false });
          if (!match(CLOSE_TAG)) fail(`Unclosed <${tag}>`);
          parts.push({ t: tag, c: children });
        } else {
          text += char;
          pos++;
        }
      } else {
        text += char;
        pos++;
      }
    }
    if (context.tag !== undefined && pos >= source.length) fail(`Unclosed <${context.tag}>`);
    flush();
    return parts;
  }

  const parts = parseParts({});
  const message: Message =
    parts.length === 0 ? "" : parts.length === 1 && typeof parts[0] === "string" ? parts[0] : parts;
  return { message, info };
}
