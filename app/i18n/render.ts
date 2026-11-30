import {
  cloneElement,
  createElement,
  Fragment,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react";
import type { Message, Part } from "./ast";
import type { Locale } from "./config";
import { formatNumber, pluralCategory } from "./format";

type Values<V> = Readonly<Record<string, V>> | undefined;

function pluralBranch(
  part: Extract<Part, { p: string }>,
  count: number,
  locale: Locale
) {
  return (
    part.o[`=${count}`] ?? part.o[pluralCategory(locale, count)] ?? part.o.other
  );
}

function toNumber(value: unknown) {
  return typeof value === "number" ? value : Number(value);
}

export function renderToString(
  message: Message,
  values: Values<string | number>,
  locale: Locale
): string {
  if (typeof message === "string") return message;
  let out = "";
  for (const part of message) {
    if (typeof part === "string") out += part;
    else if ("a" in part) out += values?.[part.a] ?? "";
    else if ("n" in part) out += formatNumber(locale, toNumber(values?.[part.n]));
    else if ("p" in part) {
      const branch = pluralBranch(part, toNumber(values?.[part.p]), locale);
      out += renderToString(branch, values, locale);
    }
    // Tags only make sense in rich text; render their content as plain text.
    else if (part.c) out += renderToString(part.c, values, locale);
  }
  return out;
}

function keyed(node: ReactNode, key: number): ReactNode {
  return isValidElement(node) || Array.isArray(node)
    ? createElement(Fragment, { key }, node)
    : node;
}

export function renderToNodes(
  message: Message,
  values: Values<ReactNode>,
  tags: Values<ReactElement>,
  locale: Locale
): ReactNode {
  if (typeof message === "string") return message;
  return message.map((part, key): ReactNode => {
    if (typeof part === "string") return part;
    if ("a" in part) return keyed(values?.[part.a], key);
    if ("n" in part) return formatNumber(locale, toNumber(values?.[part.n]));
    if ("p" in part) {
      const branch = pluralBranch(part, toNumber(values?.[part.p]), locale);
      return keyed(renderToNodes(branch, values, tags, locale), key);
    }
    const element = tags?.[part.t];
    const children = part.c && renderToNodes(part.c, values, tags, locale);
    if (!element) return keyed(children, key);
    return children === undefined
      ? cloneElement(element, { key })
      : cloneElement(element, { key }, children);
  });
}
