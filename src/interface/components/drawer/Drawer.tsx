import { ChevronRight } from 'lucide-solid';
import { createUniqueId } from 'solid-js';
import type { JSX } from 'solid-js';
import { cx } from '@interface/lib';
import type { DrawerState } from './useDrawer';

/** The side of its host a drawer hangs from while there is width for it. */
type DrawerSide = 'left' | 'right';

/** Where a drawer hangs: its side, and whether it turns to the foot when narrow. */
type DrawerPlace = `${DrawerSide}${'' | 'Foot'}`;

/**
 * How a drawer sits in each place. `box` is where it hangs and how its panel
 * and front are ordered; `shut` slides all but its front out of the host;
 * `start` is the same, for the slide when it first appears open; `front`
 * shapes the strip its pull is on; `out` and `in` turn the pull's chevron to
 * point the way the drawer will move. A place with `Foot` runs along the
 * foot below `@wide`, as a drawer under a counter, and turns to its side at
 * `@wide`. Each string is written out whole, so Tailwind finds every class.
 */
const PLACES: Readonly<
  Record<
    DrawerPlace,
    {
      box: string;
      shut: string;
      start: string;
      front: string;
      out: string;
      in: string;
    }
  >
> = {
  left: {
    box: 'inset-y-0 left-0 w-[var(--drawer-width,min(22rem,100%))] flex-row',
    shut: 'translate-x-[calc(-100%+var(--spacing-drawer-edge))]',
    start: 'starting:translate-x-[calc(-100%+var(--spacing-drawer-edge))]',
    front: 'h-full w-drawer-edge flex-col px-0.5 py-2',
    out: '',
    in: 'rotate-180',
  },
  right: {
    box: 'inset-y-0 right-0 w-[var(--drawer-width,min(22rem,100%))] flex-row-reverse',
    shut: 'translate-x-[calc(100%-var(--spacing-drawer-edge))]',
    start: 'starting:translate-x-[calc(100%-var(--spacing-drawer-edge))]',
    front: 'h-full w-drawer-edge flex-col px-0.5 py-2',
    out: 'rotate-180',
    in: '',
  },
  leftFoot: {
    box: 'inset-x-0 bottom-0 h-[var(--drawer-height,min(32rem,85%))] flex-col-reverse @wide:top-0 @wide:right-auto @wide:h-auto @wide:w-[var(--drawer-width,min(22rem,100%))] @wide:flex-row',
    shut: 'translate-y-[calc(100%-var(--spacing-drawer-edge))] @wide:translate-y-0 @wide:translate-x-[calc(-100%+var(--spacing-drawer-edge))]',
    start:
      'starting:translate-y-[calc(100%-var(--spacing-drawer-edge))] @wide:starting:translate-y-0 @wide:starting:translate-x-[calc(-100%+var(--spacing-drawer-edge))]',
    front:
      'h-drawer-edge w-full flex-row px-2 py-0.5 @wide:h-full @wide:w-drawer-edge @wide:flex-col @wide:px-0.5 @wide:py-2',
    out: '-rotate-90 @wide:rotate-0',
    in: 'rotate-90 @wide:rotate-180',
  },
  rightFoot: {
    box: 'inset-x-0 bottom-0 h-[var(--drawer-height,min(32rem,85%))] flex-col-reverse @wide:top-0 @wide:left-auto @wide:h-auto @wide:w-[var(--drawer-width,min(22rem,100%))] @wide:flex-row-reverse',
    shut: 'translate-y-[calc(100%-var(--spacing-drawer-edge))] @wide:translate-y-0 @wide:translate-x-[calc(100%-var(--spacing-drawer-edge))]',
    start:
      'starting:translate-y-[calc(100%-var(--spacing-drawer-edge))] @wide:starting:translate-y-0 @wide:starting:translate-x-[calc(100%-var(--spacing-drawer-edge))]',
    front:
      'h-drawer-edge w-full flex-row px-2 py-0.5 @wide:h-full @wide:w-drawer-edge @wide:flex-col @wide:px-0.5 @wide:py-2',
    out: '-rotate-90 @wide:rotate-180',
    in: 'rotate-90 @wide:rotate-0',
  },
};

/**
 * The room a host leaves for a drawer's front, so the shut drawer covers
 * nothing of its work. Put on the host whose edge the drawer hangs from.
 */
const DRAWER_ROOM: Readonly<Record<DrawerPlace, string>> = {
  left: 'pl-drawer-edge',
  right: 'pr-drawer-edge',
  leftFoot: 'pb-drawer-edge @wide:pb-0 @wide:pl-drawer-edge',
  rightFoot: 'pb-drawer-edge @wide:pb-0 @wide:pr-drawer-edge',
};

/**
 * A drawer: a panel of pale hide pulled out over its host's edge, the one
 * way the interface keeps something to hand beside the work, the armies at
 * the table and a pinned card in a list alike. It is read, so it is hide.
 * Shut, only its front shows, a slim bronze strip, as the table's gauge is,
 * with a silver pull whose chevron points the way the drawer will move. It slides as it is pulled, and slides out when it first appears
 * open. It hangs from the nearest positioned ancestor, which leaves room for
 * the front (`DRAWER_ROOM`); `--drawer-width` and `--drawer-height` on the
 * host size it, and a `Foot` place reads `@wide` from the nearest container.
 */
// Mounted by `CardDrawer`, and by `PlayReserveDrawer` for the armies.
function Drawer(props: {
  /** The drawer's state, from `useDrawer`. */
  drawer: DrawerState;
  /** Where it hangs. */
  place: DrawerPlace;
  /** The pull's name, the drawer's own: "Armies", "Pinned card". */
  label: string;
  /** What is lettered at the drawer's head; its h2. */
  heading: JSX.Element;
  /** What lies in the drawer. */
  children: JSX.Element;
}): JSX.Element {
  const headingId = createUniqueId();
  const place = (): (typeof PLACES)[DrawerPlace] => PLACES[props.place];

  return (
    // Classes, not an inline transform, so the starting style can slide it
    // out when it first appears open. Above its host's work, and the only
    // part of the host that takes the pointer.
    <div
      class={cx(
        'pointer-events-auto absolute z-10 flex transition-transform duration-260 ease-out motion-reduce:transition-none',
        place().box,
        place().start,
        props.drawer.open() ? 'translate-x-0 translate-y-0' : place().shut,
      )}
    >
      {/* Shut, the panel is inert, so nothing in it takes focus or is read. */}
      <aside
        ref={props.drawer.panelRef}
        id={props.drawer.id}
        aria-labelledby={headingId}
        inert={!props.drawer.open()}
        class="raised ground-light texture-leather-30 flex min-h-0 min-w-0 flex-1 flex-col gap-3 overflow-y-auto bg-leather p-3"
      >
        <h2
          id={headingId}
          class="heading min-w-0 shrink-0 truncate text-sm trim-caps-clipped"
        >
          {props.heading}
        </h2>
        {props.children}
      </aside>
      {/* The drawer's front, which it is pulled by: bronze, a fitting on */}
      {/* the hide. */}
      <div
        class={cx(
          'metal-plate metal-bronze-face flex shrink-0 items-center',
          place().front,
        )}
      >
        <button
          ref={props.drawer.pullRef}
          type="button"
          class="metal-plate metal-silver grid size-7 shrink-0 place-items-center rounded-sm"
          aria-label={props.label}
          aria-expanded={props.drawer.open()}
          aria-controls={props.drawer.id}
          aria-keyshortcuts={props.drawer.key}
          onClick={() => {
            props.drawer.toggle();
          }}
        >
          <ChevronRight
            aria-hidden="true"
            class={cx(
              'size-4 transition-transform duration-260 motion-reduce:transition-none',
              props.drawer.open() ? place().in : place().out,
            )}
          />
        </button>
      </div>
    </div>
  );
}

export { DRAWER_ROOM, Drawer, type DrawerPlace, type DrawerSide };
