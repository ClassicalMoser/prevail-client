import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';
import {
  armyGroupSpoken,
  armyGroupTally,
  playerSideLabel,
  unitCardDescription,
} from '@application';
import type { ArmyUnitTypeGroup } from '@application';
import { Drawer, PublishedCardThumb } from '@interface/components';
import type { DrawerState } from '@interface/components';
import { inspectGroup } from '@interface/lib';
import { createUniqueId, For, Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { cardGlow, handHit } from './handDock';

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
  groups: Accessor<ArmyUnitTypeGroup[]>;
  /** How the seat picks from it, only for its own reserve while it sets up. */
  pick?: ReservePick;
}

// One unit type in an army: its card, with its tally under it: how many the
// army holds, how many are in reserve, how many routed. While the side sets
// up, a type with none left in reserve is dimmed. Picked from while the seat
// sets up, as a hand card is; read otherwise.
function ReserveCard(props: {
  group: ArmyUnitTypeGroup;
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
  // Every unit of the type routed: its card is dulled, its colour drained a
  // little, never faded, so it stays as readable as the rest.
  const gone = (): boolean => props.group.routed === props.group.total;
  // What the card says under it, if anything.
  const tally = (): string | undefined => armyGroupTally(props.group);

  return (
    // A type with none left is dimmed but kept, so the roster stays whole;
    // this is an opacity, not a material tier (UI.md).
    <li
      {...inspectGroup}
      class={`flex flex-col gap-0.5 ${spent() ? 'opacity-[0.42]' : ''}`}
    >
      <div
        data-lit={
          props.group.selected ||
          (pickable() && pick()?.choicePending() !== true)
            ? ''
            : undefined
        }
        data-chosen={props.group.selected ? '' : undefined}
        class={`relative aspect-5/7 ${cardGlow} ${gone() ? 'saturate-[0.2]' : ''}`}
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
        </div>
        <Show
          when={pick()}
          fallback={<span class="sr-only">{armyGroupSpoken(props.group)}</span>}
        >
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
      </div>
      <span id={descriptionId} class="sr-only">
        {unitCardDescription(props.group.unitType)}
      </span>
      {/* The tally is written on the hide under the card, never over its */}
      {/* face. Figures, so Ysabeau at medium (MATERIALS.md Lettering). */}
      <Show when={tally()}>
        {(words) => (
          <p
            aria-hidden="true"
            class="text-center font-body text-xs leading-tight font-medium tabular-nums"
          >
            {words()}
          </p>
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
 * The armies: both sides' units by type, in a drawer pulled out from the
 * table's left edge over the piles and the cards in play, which have nothing
 * to show while armies are set down. While a side sets up, its counts are the
 * units not yet on the board; once it is set up, the roster stays as a
 * reference to its army. The far side's army is above and the near side's
 * below, as their piles are. A seat picks from its own while it sets up, a
 * card at a time, then places the unit on the board. It is the same drawer a
 * pinned card lies in (`Drawer`); it opens by itself while the seat has units
 * to place, and `A` works it as its pull does.
 */
// Mounted by `PlayPage` and `BotVsBotPage` through `PlayTableFrame`'s
// `reserve`, which hangs it over its edge column and the rail.
function PlayReserveDrawer(props: {
  /** The drawer's state, from `useDrawer`. */
  drawer: DrawerState;
  /** The far side's reserve, shown above. */
  far: ReserveSide;
  /** The near side's reserve, shown below, picked from while it sets up. */
  near: ReserveSide;
}): JSX.Element {
  return (
    // At the table the drawer hangs from the left edge at every width: the
    // table is laid out for a wide window, and its edge column is its own.
    <Drawer drawer={props.drawer} place="left" label="Armies" heading="Armies">
      <ReserveRoster reserve={props.far} />
      {/* The near side's army sits at the foot, by its own piles. */}
      <div class="flex-1" />
      <ReserveRoster reserve={props.near} />
    </Drawer>
  );
}

export { PlayReserveDrawer, type ReservePick, type ReserveSide };
