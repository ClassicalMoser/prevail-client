# UI

What the interface must do for a player. Code shape is [`STYLE.md`](./STYLE.md). Layering is [`src/ARCHITECTURE.md`](./src/ARCHITECTURE.md). Design principles are [`DESIGN.md`](./DESIGN.md). This file covers semantics, accessibility, input, tokens, and layout.

Player-facing play surfaces are defined under [`src/ports/play/`](./src/ports/play/) and built by application (`presentPlayChoice`, seat play view memos). The interface only renders those contracts. When a rule here conflicts with `@ports/play`, the port wins.

## Targets

- Desktop browser first: Chrome, Firefox, Safari
- Tauri comes later. A feature that uses a Tauri API has a browser path first
- Floor: 1280×800 viewport. Everything works there
- Zoom: usable at 150% browser zoom
- Phone: playable. Not tuned

## Elements

Use the native element first. ARIA fills gaps. It does not replace an element.

- An action is a `<button>`. Navigation is an `<a>`
- A group of inputs is a `<fieldset>` with a `<legend>`
- An input has a `<label>`
- A set of items is a `<ul>` or `<ol>`
- Tabular data is a `<table>` with `<th>`
- Headings go in order. Do not skip a level
- One `<main>` per page. Use `<nav>`, `<aside>`, and `<section>` with a heading

Do not put a click handler on a `<div>` or `<span>`.

## Names and state

A player reads names. A screen reader reads names. Both get the same meaning.

- Accessible names and state text come from `src/application`. They are pure functions with a colocated spec
- The interface renders the string it is given. It does not build one from domain values
- A name says what the thing is and its state: "C4, Velites facing north, legal move". Not "3-4"
- Never show a player an internal value: a `choiceType`, an event number, an id, an enum key

## ARIA

- `aria-pressed` is for a toggle that is on or off. Nothing else
- `aria-label` goes on an interactive element or a landmark. It does nothing on a plain `<div>`
- A control that can't be used right now is `disabled`. Use `aria-disabled` only when it must stay focusable to explain why
- Phase changes and the result of a submitted choice are announced through one polite live region. Owned by the page, not by each component

## Input

- Nothing is reachable only by hover. Hover may add to something. It may not be the only way in
- Card previews open on hover, on focus, and on an explicit action (click, Enter, long-press)
- At the table a card opens only on command, and nothing opens by hover or focus alone: a 12×18 board leaves no room for a card that covers it uninvited
- Every action works by keyboard. Tab order follows reading order
- Focus is always visible. Do not remove an outline without a replacement
- After an action, focus goes somewhere sensible. It is never lost to `<body>`
- Escape cancels a staged selection or closes the top layer
- Shortcuts are single keys, only while focus is in the game, and never override a browser shortcut
- Hold Alt (Option) over a card, or on one in focus, and it grows where it lies until Alt is let go; a long press does the same on touch. A space shows every unit's card side by side. Alt pressed over no card is left to the browser
- In a facing picker, Q and E turn to the next legal facing anticlockwise and clockwise
- Pointer targets are at least 24×24 CSS px. Prefer 44 for primary actions

## Tokens

- Colors, radii, shadows, fonts, and spacing come from theme tokens in `src/styles/app.css`
- No raw color values in components or page CSS. No hex, `oklch()`, or `rgb()` outside the theme
- A new value is a new token in the theme. Then use the token
- No page stylesheet. Utilities on the element, tokens from `src/styles/app.css`
- Text and its background meet WCAG AA contrast: 4.5:1 for body text, 3:1 for large text and UI boundaries

## Materials

The standard is [`MATERIALS.md`](./MATERIALS.md). The rules a change must keep:

- Every surface is a material. No flat colour
- A texture is a baked tier. Pick the tier; never add an opacity
- An edge is shade, not a stroke: `raised`, `sunk`, `lifted`, `groove-*`. No `border` or `ring` for structure. Focus rings stay
- Nothing more lasting rests on something less: stone and plaster, metal, wood, leather, cloth. Metal fittings excepted
- Letters follow the tincture: metal on colour, colour on metal. No text on a mid-value ground
- No lettering on bare wood. On bare stone, only inscriptions. Anything read goes on a `record`
- Every button is a metal plate: gold, silver, bronze, or iron for what destroys

## Layout

- Intrinsic first. Flex and grid that adapt to their space
- A component sizes to its container. Use container queries, not viewport breakpoints
- There are two container breakpoints, named for what they make room for (`app.css`). Use no other container size:
  - Below `@split`, everything stacks
  - `@split` (32rem): two things side by side, such as two fields or two columns of a form
  - `@wide` (48rem): a full table, three parts side by side, or two panels that each hold a row of controls
- A layout that changes at both gives each part the same place in the source at every width, and moves it; it does not show a different part at each width
- Viewport breakpoints live only in the page shell: `lg` for a page's columns, `sm` for the banner
- Use `rem` for type and spacing. Use `px` only for hairlines
- No fixed heights on anything that holds text
- Respect `prefers-reduced-motion`

## Components

Use the primitives in `src/interface/components` first.

- Complex widgets come from Kobalte: dialog, popover, tooltip, select, combobox, tabs, number field, toggle group
- Do not hand-roll a widget Kobalte provides
- A new primitive may be copied from the Zaidan registry for its Kobalte structure, then styled with Tailwind utilities and theme tokens. Do not add a vendored stylesheet or a `.z-*` class
- A number input is Kobalte's number field (`NumberField`). Not `<input type="number">` with `onInput`
- A choice among dozens is a combobox (`Combobox`, `MultiCombobox`), found by name. Not a grid of thumbs, and not a radio group
- A section of a form is a `FormSection`: a fieldset whose legend holds its heading. A group inside one is a `Fieldset`

## Known violations

These exist in the code now. Do not copy them. Fix one only when your task already touches that file. Do not start a sweep.

- The facing-picker cell is a `<div>` with `aria-label` (`board.tsx`)
- Unit previews are hover-only (`board.tsx`). Card thumbs (`published-card-thumb.tsx`) open on hover and focus, but have no explicit action and no Escape
- Hand cards use `aria-pressed` for "legal" (`PlayHandStrip.tsx`)
- Tauri template leftovers: the `greet` command and the unused dialog plugin

## Before shipping UI

- [ ] Every interactive element is a native interactive element
- [ ] Every name and state string comes from the application layer
- [ ] No internal value is visible to a player
- [ ] Nothing depends on hover alone
- [ ] The change works by keyboard, with visible focus
- [ ] No raw color, and no new page-local variable
- [ ] Every surface is a material, every edge is shade, and every letter sits where [`MATERIALS.md`](./MATERIALS.md) lets it
- [ ] It holds at 1280×800 and at 150% zoom
