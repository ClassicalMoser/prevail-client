# Lib

Small helpers the components share. No game, no state, no application.

## Where to look

Class names and styles

- `cva`, `cx` — class variants, with Tailwind conflicts merged
- `combineStyle` — merge two style values, as strings or objects

Card images

- `cardSvgUrl` — the CDN address of a published card's SVG
- `svgToDataUrl` — a preview SVG as an image source

Placing a preview

- `placeCardPreview` — where an enlarged card goes beside an anchor, kept inside the viewport; has a spec

## What stays out

- Anything that reads application or the rules package.
- Solid reactivity.

## As it is now

- `callHandler` is not exported from `index.ts` and nothing calls it.
- `compose` (exported from `cva.ts`) and `stringStyleToObject` are used by no one outside their own files.
- `cardSvgUrl` holds a hard-coded CDN address in the interface layer.
