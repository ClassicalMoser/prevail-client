// https://github.com/solidjs-community/solid-primitives/blob/main/packages/props/src/combineProps.ts

import type { JSX } from 'solid-js';

/**
 * Reads one `property: value` pair at a time out of a CSS declaration string.
 */
const extractCSSregex =
  /(?<property>(?:--)?\w+(?:-\w+)*)\s*:\s*(?<value>[^;]*)/gu;

/** A style string as the object Solid's `style` prop takes. */
// TODO(composition): used only by `combineStyle` in this file, which nothing calls. What would settle it: remove both with `callHandler`.
function stringStyleToObject(style: string): JSX.CSSProperties {
  const object: Record<string, string> = {};
  let match = extractCSSregex.exec(style);

  // Each pair found becomes a property; the loop runs until none is left.
  while (match) {
    object[match[1]] = match[2];
    match = extractCSSregex.exec(style);
  }

  // The caller gets the declarations as an object.
  return object;
}

/**
 * Merge two style values, each a string or an object; the second wins where
 * both name a property. Two strings join as strings.
 */
// TODO(composition): nothing calls `combineStyle` (searched src/); it was taken from solid-primitives with `combineProps`. What would settle it: remove it.
function combineStyle(a: string, b: string): string;
function combineStyle(
  a: JSX.CSSProperties | undefined,
  b: JSX.CSSProperties | undefined,
): JSX.CSSProperties;
function combineStyle(
  a: JSX.CSSProperties | string | undefined,
  b: JSX.CSSProperties | string | undefined,
): JSX.CSSProperties;
function combineStyle(
  a: JSX.CSSProperties | string | undefined,
  b: JSX.CSSProperties | string | undefined,
): JSX.CSSProperties | string {
  let aString = a;
  let bString = b;

  // Two strings can be joined as they are, with no parse.
  if (typeof aString === 'string') {
    if (typeof bString === 'string') {
      return `${aString};${bString}`;
    }

    // Mixed: the string is read into an object so the two can merge.
    aString = stringStyleToObject(aString);
  } else if (typeof bString === 'string') {
    bString = stringStyleToObject(bString);
  }

  // The caller gets one object; the second value overrides the first.
  return { ...aString, ...bString };
}

export { stringStyleToObject, combineStyle };
