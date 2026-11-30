import React from "react";
import { parseAmount } from "~/i18n/format";
import { useI18n } from "~/i18n/react";
import { Input, InputProps } from "./Input";

type Props = Omit<InputProps, "onChange" | "value"> & {
  onChange?: (value: number) => void;
  value: number;
};

// Največ 999.999.999 €
const MAX_DIGITS = 9;

const onlyDigits = (text: string) => text.replace(/\D/g, "");

// Položaj kazalca takoj za `count`-to števko. Brez števk pred njim gre kazalec
// pred prvo števko, torej za predpono »€« v angleščini.
function caretAfterDigits(text: string, count: number) {
  let seen = 0;
  for (let i = 0; i < text.length; i++) {
    if (!/\d/.test(text[i])) continue;
    if (count === 0) return i;
    if (++seen === count) return i + 1;
  }
  // Manj števk, kot jih iščemo (npr. omejen znesek): za zadnjo števko
  const lastDigit = text.search(/\d\D*$/);
  return lastDigit === -1 ? 0 : lastDigit + 1;
}

/*
  Znesek v celih evrih, ki se oblikuje že med tipkanjem (»75.000 €« oziroma
  »€75,000« v angleščini).

  Urejanje deluje na števkah, zato oblikovanje ne moti:
  - Vračalka ali Delete ob ločilu tisočic ali znaku € izbriše sosednjo števko
    (sicer bi izbrisala znak, ki se takoj vrne, in pritisk bi se izgubil).
  - Črke in drugi znaki se ne upoštevajo, namesto da bi izbrisali znesek.
  - Prilepljen znesek se prebere v obeh zapisih (»65.000,50 €«, »65,000.50«)
    in zaokroži na cele evre.
  - Kazalec ostane za isto števko, tudi ko se besedilo preoblikuje.

  Vrednost vedno preberemo iz polja, ne iz čakajoče posodobitve, zato se
  noben pritisk ne izgubi, medtem ko stran računa.
*/
export default function CurrencyInput({
  onChange,
  onPaste,
  value,
  ...props
}: Props) {
  const { fmt } = useI18n();
  const text = value ? fmt.eur(value) : "";
  const digitsShown = onlyDigits(text);

  function commit(input: HTMLInputElement, digits: string, caretDigits: number) {
    const significant = digits.replace(/^0+/, "");
    if (significant.length > MAX_DIGITS) {
      // Predolgo: ostane trenutna vrednost (React polje povrne) in kazalec
      caretDigits = onlyDigits(text.slice(0, input.selectionStart ?? 0)).length;
    } else {
      const next = Number(significant || "0");
      caretDigits = Math.max(0, caretDigits - (digits.length - significant.length));
      if (next !== value) onChange?.(next);
    }
    // React po dogodku nastavi oblikovano vrednost in kazalec premakne na
    // konec; vrnemo ga za isto števko.
    queueMicrotask(() => {
      if (document.activeElement !== input) return;
      const position = caretAfterDigits(input.value, caretDigits);
      input.setSelectionRange(position, position);
    });
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    const typed = input.value;
    const caret = input.selectionStart ?? typed.length;
    const inputType = (e.nativeEvent as InputEvent).inputType ?? "";
    let digits = onlyDigits(typed);
    let caretDigits = onlyDigits(typed.slice(0, caret)).length;

    if (digits === digitsShown) {
      // Izbrisano je bilo le ločilo ali znak €, ali pa vtipkan znak, ki ni
      // števka. Brisanje namesto tega izbriše sosednjo števko.
      if (inputType === "deleteContentBackward" && caretDigits > 0) {
        digits = digits.slice(0, caretDigits - 1) + digits.slice(caretDigits);
        caretDigits -= 1;
      } else if (inputType === "deleteContentForward") {
        digits = digits.slice(0, caretDigits) + digits.slice(caretDigits + 1);
      }
    } else if (digits === "" && inputType.startsWith("insert")) {
      // Črka čez izbrano besedilo znesek ohrani
      digits = digitsShown;
      caretDigits = digitsShown.length;
    }
    commit(input, digits, caretDigits);
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    onPaste?.(e);
    if (e.defaultPrevented) return;
    e.preventDefault();
    const amount = parseAmount(e.clipboardData.getData("text"));
    if (amount === undefined) return;
    const input = e.currentTarget;
    const start = input.selectionStart ?? text.length;
    const end = input.selectionEnd ?? start;
    const before = onlyDigits(text.slice(0, start));
    const pasted = String(Math.round(amount));
    commit(
      input,
      before + pasted + onlyDigits(text.slice(end)),
      before.length + pasted.length
    );
  };

  return (
    <Input
      inputMode="numeric"
      autoComplete="off"
      spellCheck={false}
      onChange={handleChange}
      onPaste={handlePaste}
      value={text}
      {...props}
    />
  );
}
