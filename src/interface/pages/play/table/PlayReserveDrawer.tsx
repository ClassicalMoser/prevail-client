import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';
import { playerSideLabel, unitCardDescription } from '@application';
import type { SetupUnitTypeGroup } from '@application';
import { PublishedCardThumb } from '@interface/components';
import { inspectGroup } from '@interface/lib';
import { ChevronLeft, ChevronRight } from 'lucide-solid';
import { createUniqueId, For, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import type { TableDrawer } from '../chrome/useTableDrawer';
import { cardGlow, handCount, handHit } from './handDock';

/** A seat's own pick of a unit type to place, while it sets up (§3.5). */
interface ReservePick {
  /** The seat is setting up now; otherwise its reserve is only read. */
  active: Accessor<boolean>;
  /** A choice is with the server; a pick would race it. */
  choicePending: Accessor<boolean>;
  /** The player picked this unit type to place next. */
  onSelect: (typeId: string) => void;
}

/** One side's reserve, as the drawer shows it. */
interface ReserveSide {
  /** Whose reserve it is. */
  side: Accessor<PlayerSide>;
  /** Its unit types, each with how many are left. */
  groups: Accessor<SetupUnitTypeGroup[]>;
  /** How the seat picks from it, only for its own reserve while it sets up. */
  pick?: ReservePick;
}

// One unit type in an army: its card, with a count for more than one. While
// the side sets up, the count is what is left in reserve and a type with none
// left is dimmed; once it is set up, the count is the army's. Picked from
// while the seat sets up, as a hand card is; read otherwise.
function ReserveCard(props: {
  group: SetupUnitTypeGroup;
  pick: ReservePick | undefined;
  placing: boolean;
}): JSX.Element {
  const descriptionId = createUniqueId();
  // The seat's pick, while it is setting up.
  const pick = (): ReservePick | undefined =>
    props.pick?.active() === true ? props.pick : undefined;
  const pickable = (): boolean =>
    pick() !== undefined && props.group.remaining > 0;
  const spent = (): boolean => props.placing && props.group.remaining === 0;
  // Read, not picked: while setting up, what is left; after, the army's count.
  const readLabel = (): string =>
    props.placing || props.group.total === 1
      ? props.group.selectLabel
      : `${props.group.unitType.name}, ${String(props.group.total)} in the army`;

  return (
    <li
      {...inspectGroup}
      data-lit={
        props.group.selected || (pickable() && pick()?.choicePending() !== true)
          ? ''
          : undefined
      }
      data-chosen={props.group.selected ? '' : undefined}
      // A type with none left is dimmed but kept, so the roster stays whole;
      // this is an opacity, not a material tier (UI.md).
      class={`relative aspect-5/7 ${cardGlow} ${spent() ? 'opacity-[0.42]' : ''}`}
    >
      <div aria-hidden="true" class="h-full w-full">
        <PublishedCardThumb
          kind="unit"
          id={props.group.unitType.id}
          version={props.group.unitType.version}
          name={props.group.unitType.name}
          size="inPlay"
          hideCaption
          frame="bare"
        />
        {/* A count only for more than one copy (§3.1.4). */}
        <Show when={props.group.total > 1}>
          <span class={handCount}>
            {props.placing ? props.group.remaining : props.group.total}
          </span>
        </Show>
      </div>
      <span id={descriptionId} class="sr-only">
        {unitCardDescription(props.group.unitType)}
      </span>
      <Show when={pick()} fallback={<span class="sr-only">{readLabel()}</span>}>
        {(seat) => (
          <button
            type="button"
            class={handHit}
            aria-label={props.group.selectLabel}
            aria-describedby={descriptionId}
            // `aria-pressed` is right here: picking a type is on or off.
            aria-pressed={props.group.selected}
            disabled={seat().choicePending() || props.group.remaining === 0}
            onClick={() => {
              seat().onSelect(props.group.unitType.id);
            }}
          />
        )}
      </Show>
    </li>
  );
}

// One side's army under its side's name; nothing for a side with none.
function ReserveRoster(props: { reserve: ReserveSide }): JSX.Element {
  const headingId = createUniqueId();
  // The side still has units to set down.
  const placing = (): boolean =>
    props.reserve.groups().some((group) => group.remaining > 0);

  return (
    <Show when={props.reserve.groups().length > 0}>
      <section aria-labelledby={headingId} class="flex flex-col gap-1.5">
        <h3 id={headingId} class="heading text-xs">
          {playerSideLabel(props.reserve.side())}
        </h3>
        <ul class="grid grid-cols-3 gap-2">
          <For each={props.reserve.groups()}>
            {(group) => (
              <ReserveCard
                group={group}
                pick={props.reserve.pick}
                placing={placing()}
              />
            )}
          </For>
        </ul>
      </section>
    </Show>
  );
}

/**
 * The reserve: both sides' armies by unit type, pulled out from the table's
 * left edge over the piles and the cards in play, which have nothing to show
 * while armies are set down. While a side sets up, its counts are the units
 * not yet on the board; once it is set up, the roster stays as a reference to
 * its army. The far side's army is above and the near side's below, as their
 * piles are. A seat picks from its own while it sets up, a card at a time,
 * then places the unit on the board. It slides out from behind the reserve's
 * edge (`ReserveEdge`), whose pull opens and shuts it (`R` does too); it
 * opens by itself while the seat has units to place. It slides, as it is pulled, and slides
 * out when it first appears open. It is read, so it is pale hide, as the log
 * is.
 */
// Mounted by `PlayPage` and `BotVsBotPage` through `PlayTableFrame`'s
// `reserve`, which lays it over the rail.
function PlayReserveDrawer(props: {
  /** The drawer's open state and id, from `useTableDrawer`. */
  drawer: TableDrawer;
  /** The far side's reserve, shown above. */
  far: ReserveSide;
  /** The near side's reserve, shown below, picked from while it sets up. */
  near: ReserveSide;
}): JSX.Element {
  const headingId = createUniqueId();
  // Nothing to show before the game arrives.
  const any = (): boolean =>
    props.far.groups().length > 0 || props.near.groups().length > 0;

  return (
    <Show when={any()}>
      {/* Classes, not an inline transform, so the starting style can slide
          it out from the edge when it first appears open. */}
      <div
        class={`pointer-events-auto absolute inset-y-0 left-0 w-full transition-transform duration-260 ease-out starting:-translate-x-full motion-reduce:transition-none ${props.drawer.open() ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <aside
          id={props.drawer.id}
          aria-labelledby={headingId}
          inert={!props.drawer.open()}
          class="raised ground-light texture-leather-30 flex h-full flex-col gap-3 overflow-y-auto bg-leather p-3"
        >
          <h2 id={headingId} class="heading text-sm">
            Reserve
          </h2>
          <ReserveRoster reserve={props.far} />
          <div class="flex-1" />
          <ReserveRoster reserve={props.near} />
        </aside>
      </div>
    </Show>
  );
}

/**
 * The reserve's edge: a slim bronze strip the full height of the table's left
 * edge, always there, as the gauge is on the right, and with less on it: only
 * the reserve's pull at its head, a silver plate whose chevron points the way
 * the drawer will move (`R` does too). The drawer slides out from behind it.
 */
// Mounted by `PlayPage` and `BotVsBotPage` left of the table.
function ReserveEdge(props: {
  /** The reserve's open state and id, from `useTableDrawer`. */
  drawer: TableDrawer;
}): JSX.Element {
  return (
    <div class="metal-plate metal-bronze-face flex h-full w-8 shrink-0 flex-col items-center px-0.5 py-2">
      <button
        type="button"
        class="metal-plate metal-silver grid size-7 shrink-0 place-items-center rounded-sm"
        aria-label="Reserve"
        aria-expanded={props.drawer.open()}
        aria-controls={props.drawer.id}
        aria-keyshortcuts="R"
        onClick={() => {
          props.drawer.toggle();
        }}
      >
        <Show
          when={props.drawer.open()}
          fallback={<ChevronRight aria-hidden="true" class="size-4" />}
        >
          <ChevronLeft aria-hidden="true" class="size-4" />
        </Show>
      </button>
    </div>
  );
}

export { PlayReserveDrawer, ReserveEdge, type ReservePick, type ReserveSide };
