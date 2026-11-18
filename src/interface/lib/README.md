# Lib

Small helpers the components share. No game, no state, no application.

## Where to look

Class names and styles

- `cva`, `cx` — class variants, with Tailwind conflicts merged

Inspecting a card

- `inspectAttributes`, `inspectGroup`, `inspectTargetAt` — the marks the inspect layer (hold Alt) finds a card by

Card images

- `cardSvgUrl` — the CDN address of a published card's SVG
- `svgToDataUrl` — a preview SVG as an image source

Placing a preview

- `placeCardPreview` — where a card held up (hold Alt) goes: over what it lies on, kept inside the viewport; has a spec

Sizing the table

- `dockLayout`, `restingCentres` — where each card of a hand goes as the pointer moves along it, Dock-style; has a spec
- `handSizes`, `cardTransform`, `farHandCut`, `handReach`, `nearestCard` (`handFan.ts`) — how large a hand's cards are, how each leans and grows about its top right corner, and where the far hand is cut; has a spec
- `tableMeasure` — the size of one board square for the table's space; every part of the table is a multiple of it; has a spec

## What stays out

- Anything that reads application or the rules package.
- Solid reactivity.

## As it is now

- `compose` (exported from `cva.ts`) is used by no one outside its own file.
- `cardSvgUrl` holds a hard-coded CDN address in the interface layer.
