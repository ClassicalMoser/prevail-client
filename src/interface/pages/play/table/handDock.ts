// Class strings for the parts of a hand card laid over its face: the
// control that takes the click, the still cover of a card that cannot be
// chosen, the count badge, and its glow. The dock itself is `PlayHandDock`.
const handHit =
  'absolute inset-0 z-5 m-0 cursor-pointer border-0 bg-transparent p-0 disabled:cursor-default aria-disabled:cursor-default';

const handHitStatic = 'absolute inset-0 z-5';

// TODO(wrong): the hand badge is translucent ink (`bg-ink/80`) lettered in paper, with paper used as an ink and figures in Pagella (`heading`); MATERIALS.md wants a tag or coin of a material, figures in Ysabeau, and no opacity.
const handCount =
  'pointer-events-none absolute top-1 right-1 z-2 min-w-[1.15rem] rounded-full bg-ink/80 px-1.5 py-px text-center heading text-xs leading-none text-paper shadow-sm';

// A card's glow: lit in the legal colour while it may be chosen, white under
// the pointer, woad once chosen. Set `data-lit` and `data-chosen` on the card.
const cardGlow =
  '[--glow:var(--color-legal)] hover:[--glow:var(--color-hovered)] data-chosen:[--glow:var(--color-chosen)] data-lit:[filter:drop-shadow(0_0_0.35rem_color-mix(in_oklab,var(--glow)_95%,transparent))_drop-shadow(0_0_0.9rem_color-mix(in_oklab,var(--glow)_55%,transparent))]';

export { cardGlow, handHit, handHitStatic, handCount };
