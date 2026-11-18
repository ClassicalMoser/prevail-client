/**
 * Peek dock shared by the hand and the setup strip.
 * The play column is the size container. `--face` fits the row to that
 * width, up to 2.32 board squares (`--u`, set by `PlayTableFrame`): each card after the first overlaps by 0.4 of the face, and the
 * strip sets `--hand-count`. Inspection still magnifies toward a full face.
 * The near strip lifts up over the board. `handLiftDown` opens the far strip
 * down onto the board.
 */
// The `handFit`, `handLift`, `handCard`, `handHit` family is class strings for
// the strips along the bottom and top of the board. The player sees a row of
// overlapping cards that rise and grow when pointed at or focused.
// TODO(composition): the `handCard`, `handLift` and `handHit` trio is applied three times, in `PlayHandStrip` twice and in `PlaySetupUnitStrip`; a component holding the trio would replace the copies.
const handFit =
  '[--hand-count:1] [--face:min(calc(var(--u,3.875rem)*2.32),max(1.75rem,calc((100cqi_-_1.5rem)/(0.4_+_0.6_*_var(--hand-count)))))] [--peek:max(2.25rem,min(calc(var(--face)_*_7_/_12),20cqh))] [--scale:min(2.4,max(1.35,calc(var(--u,3.875rem)*2.32_/_var(--face))))] [--full:calc(var(--face)*7/5)] [--lift-x:calc((var(--face)*(1_-_var(--scale)))/2)] [--halo:calc(0.95rem*var(--scale))]';

/** Near strip. The resting peek stays; the face moves up onto the board. */
const handLiftUp =
  '[--lift-y:calc(var(--peek)-(var(--full)*var(--scale))-0.4rem)]';

/**
 * Far strip. The face scales from its top edge, so it cannot simply move by
 * the near lift negated: that dropped it most of a card below the rail and
 * clipped its lower part. `--lift-y` is still the reach, which the clip and
 * the hit area need, but the face itself only moves down by the gap
 * (`--shift-y`), so it hangs from the rail and grows down onto the board.
 */
const handLiftDown =
  '[--lift-y:calc((var(--full)*var(--scale))-var(--peek)+0.4rem)] [--shift-y:0.4rem]';

const handSection = `pointer-events-none relative z-3 m-0 flex h-(--peek) min-w-0 max-w-full flex-[0_1_auto] justify-center border-0 bg-transparent p-0 ${handFit}`;

const handRow =
  'pointer-events-none flex h-(--peek) max-w-full flex-nowrap items-start justify-center overflow-visible px-2';

// A lit card glows: gold while it is a legal choice, woad once chosen, white
// under the pointer (`--color-legal`, `--color-chosen`, `--color-hovered`).
const handCard =
  "group/hand [--glow:var(--color-legal)] data-chosen:[--glow:var(--color-chosen)] hover:[--glow:var(--color-hovered)] pointer-events-auto relative z-1 -ml-[calc(var(--face)*0.4)] h-(--peek) w-max flex-[0_0_auto] overflow-visible transition-[clip-path] duration-320 ease-[cubic-bezier(0.22,1,0.36,1)] [clip-path:inset(0)] first:ml-0 hover:z-40 hover:[clip-path:inset(calc(min(0px,var(--lift-y))-var(--halo))_calc(var(--lift-x)-var(--halo))_calc(min(0px,-1*var(--lift-y))-var(--halo))_calc(var(--lift-x)-var(--halo)))] hover:before:pointer-events-auto hover:before:absolute hover:before:inset-x-0 hover:before:top-[min(0px,var(--lift-y))] hover:before:bottom-[min(0px,calc(-1*var(--lift-y)))] hover:before:z-4 hover:before:content-[''] focus-within:z-40 focus-within:[clip-path:inset(calc(min(0px,var(--lift-y))-var(--halo))_calc(var(--lift-x)-var(--halo))_calc(min(0px,-1*var(--lift-y))-var(--halo))_calc(var(--lift-x)-var(--halo)))] focus-within:before:pointer-events-auto focus-within:before:absolute focus-within:before:inset-x-0 focus-within:before:top-[min(0px,var(--lift-y))] focus-within:before:bottom-[min(0px,calc(-1*var(--lift-y)))] focus-within:before:z-4 focus-within:before:content-[''] motion-reduce:transition-none motion-reduce:hover:[clip-path:inset(0)] motion-reduce:focus-within:[clip-path:inset(0)] [&_img]:block [&_img]:rounded-none [&_p]:hidden [&>*]:gap-0 data-lit:[clip-path:inset(calc(0px-var(--halo))_calc(0px-var(--halo))_0_calc(0px-var(--halo)))] data-lit:hover:[clip-path:inset(calc(min(0px,var(--lift-y))-var(--halo))_calc(var(--lift-x)-var(--halo))_calc(min(0px,-1*var(--lift-y))-var(--halo))_calc(var(--lift-x)-var(--halo)))] data-lit:focus-within:[clip-path:inset(calc(min(0px,var(--lift-y))-var(--halo))_calc(var(--lift-x)-var(--halo))_calc(min(0px,-1*var(--lift-y))-var(--halo))_calc(var(--lift-x)-var(--halo)))]";

const handLift =
  "pointer-events-none relative w-(--face) origin-top transition-transform duration-320 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform group-hover/hand:delay-280 group-hover/hand:[transform:translateY(var(--shift-y,var(--lift-y)))_scale(var(--scale))] group-focus-within/hand:delay-280 group-focus-within/hand:[transform:translateY(var(--shift-y,var(--lift-y)))_scale(var(--scale))] group-data-lit/hand:[filter:drop-shadow(0_0_0.35rem_color-mix(in_oklab,var(--glow)_95%,transparent))_drop-shadow(0_0_0.9rem_color-mix(in_oklab,var(--glow)_55%,transparent))] motion-reduce:transition-none motion-reduce:group-hover/hand:transform-none motion-reduce:group-hover/hand:delay-0 motion-reduce:group-focus-within/hand:transform-none [&_[class*='aspect-5']]:w-(--face) [&_[class*='aspect-5']]:max-w-none [&_[class*='aspect-5']]:rounded-none";

const handHit =
  'absolute inset-0 z-5 m-0 cursor-pointer border-0 bg-transparent p-0 group-hover/hand:top-[min(0px,var(--lift-y))] group-hover/hand:right-0 group-hover/hand:bottom-[min(0px,calc(-1*var(--lift-y)))] group-hover/hand:left-0 group-hover/hand:h-auto group-focus-within/hand:top-[min(0px,var(--lift-y))] group-focus-within/hand:right-0 group-focus-within/hand:bottom-[min(0px,calc(-1*var(--lift-y)))] group-focus-within/hand:left-0 group-focus-within/hand:h-auto disabled:cursor-default aria-disabled:cursor-default';

const handHitStatic = 'pointer-events-none absolute inset-0 z-5';

// TODO(wrong): the hand badge is translucent ink (`bg-ink/80`) lettered in paper, with paper used as an ink and figures in Pagella (`heading`); MATERIALS.md wants a tag or coin of a material, figures in Ysabeau, and no opacity.
const handCount =
  'pointer-events-none absolute top-1 right-1 z-2 min-w-[1.15rem] rounded-full bg-ink/80 px-1.5 py-px text-center heading text-xs leading-none text-paper shadow-sm';

export {
  handLiftUp,
  handLiftDown,
  handSection,
  handRow,
  handCard,
  handLift,
  handHit,
  handHitStatic,
  handCount,
};
