import { cardListHeading } from '@application';
import type { CardListGroup, CardListMark } from '@application';
import { For, Show } from 'solid-js';
import type { JSX } from 'solid-js';
import {
  CardListCost,
  CardListGroupCell,
  CardListHeadingCell,
} from './card-list-marks';

/*
 * A card row has the same parts at every width: the name, the short facts (a
 * figure or an icon each), the long facts (a phrase each), the cost, and the
 * action. The two container breakpoints only move them.
 *
 * - Stacked, below split: the name and cost on the first line, the short
 *   facts side by side under them, then each long fact on its own line, led
 *   by its heading's words. The action sits under the row.
 * - Two lines, from split: a table. The first line is the name, a column per
 *   short fact, the cost, and the action; the second, under the name, splits
 *   evenly among the long facts. The list has headings for both lines. A set
 *   of short facts (a unit's stats, each with its icon) shares one column,
 *   headed by the set's name.
 * - One line, from wide: the long facts join the first line as columns, and
 *   each fact of a set takes its own column under its own name.
 *
 * Rows and headings lay their parts out with the same `CardRowParts`, so a
 * heading always sits over its column. The list's columns are custom
 * properties set by `CardRows`; each row is a subgrid of them.
 */

/** The cell classes for each part, shared by a row and the headings. */
const partClass = {
  // A two-column grid while stacked (the name and the cost); from split, a
  // subgrid of the list's columns, spanning all but the action.
  layout:
    'grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 @split:col-span-(--card-row-facts) @split:grid-cols-subgrid @split:gap-y-2',
  name: 'min-w-0 truncate',
  // While stacked the short facts share one line; from split each is a column.
  short:
    'col-span-full flex flex-wrap items-center gap-x-3 gap-y-1 @split:contents',
  // A set of short facts (a unit's stats) shares one column from split, then
  // from wide each takes its own.
  set: 'contents @split:flex @split:flex-wrap @split:items-center @split:justify-center @split:gap-x-3 @wide:contents',
  // While stacked, one line each; from split, a second line split evenly; from
  // wide, columns on the first line.
  long: 'col-span-full flex flex-col gap-1 @split:row-start-2 @split:grid @split:grid-cols-(--card-row-longs) @split:gap-x-5 @wide:contents',
  // Always the last column of the first line.
  cost: 'col-[-2/-1] row-start-1 text-right',
} as const;

/** Whether a group is one of a set, such as a unit's stats. */
const inSet = (group: CardListGroup): boolean =>
  cardListHeading(group).set !== undefined;

/** A list's groups, by where they sit. A set is contiguous in the row's order. */
const arrange = (
  groups: readonly CardListGroup[],
): {
  before: CardListGroup[];
  set: CardListGroup[];
  after: CardListGroup[];
  long: CardListGroup[];
} => {
  const short = groups.filter(
    (group) => cardListHeading(group).length === 'short',
  );
  const first = short.findIndex((group) => inSet(group));
  const at = first === -1 ? short.length : first;
  const before = short.slice(0, at).filter((group) => !inSet(group));
  const set = short.filter((group) => inSet(group));
  const after = short.slice(at).filter((group) => !inSet(group));
  const long = groups.filter(
    (group) => cardListHeading(group).length === 'long',
  );
  return { before, set, after, long };
};

/**
 * The parts of a row in their places: a row of facts, or the headings over
 * them. In the headings a set shows its own heading until the list is wide,
 * then each of its groups' headings.
 */
const CardRowParts = (props: {
  groups: readonly CardListGroup[];
  headings?: boolean;
  class?: string;
  name: JSX.Element;
  cell: (group: CardListGroup) => JSX.Element;
  cost: JSX.Element;
}): JSX.Element => {
  const parts = (): ReturnType<typeof arrange> => arrange(props.groups);
  const setTitle = (): string | undefined => {
    const first = parts().set[0];
    return first === undefined ? undefined : cardListHeading(first).set;
  };
  const setCells = (): JSX.Element => (
    <For each={parts().set}>{(group) => props.cell(group)}</For>
  );

  return (
    <span class={`${partClass.layout} ${props.class ?? ''}`}>
      <span class={partClass.name}>{props.name}</span>
      <span class={partClass.short}>
        <For each={parts().before}>{(group) => props.cell(group)}</For>
        <Show when={parts().set.length > 0}>
          <span class={partClass.set}>
            <Show when={props.headings === true} fallback={setCells()}>
              <span class="@wide:hidden">{setTitle()}</span>
              <span class="hidden @wide:contents">{setCells()}</span>
            </Show>
          </span>
        </Show>
        <For each={parts().after}>{(group) => props.cell(group)}</For>
      </span>
      <Show when={parts().long.length > 0}>
        <span class={partClass.long}>
          <For each={parts().long}>{(group) => props.cell(group)}</For>
        </span>
      </Show>
      <span class={partClass.cost}>{props.cost}</span>
    </span>
  );
};

/**
 * The rows of a card list, with its headings. From split the list is a grid
 * of the name, one column per short fact, any long facts (as columns from
 * wide), the cost, and the action; the headings and each row are subgrids of
 * it. The headings are for the eye: each fact already names itself to
 * assistive technology, so they are hidden from it.
 */
const CardRows = (props: {
  groups: readonly CardListGroup[];
  hasAction: boolean;
  listRef?: (element: HTMLUListElement) => void;
  children: JSX.Element;
}): JSX.Element => {
  // Columns from split: a set shares one. From wide: each group its own,
  // and the long facts join the line.
  const parts = (): ReturnType<typeof arrange> => arrange(props.groups);
  const plain = (): number => parts().before.length + parts().after.length;
  const shortSplit = (): number => plain() + (parts().set.length > 0 ? 1 : 0);
  const shortWide = (): number => plain() + parts().set.length;
  const columns = (short: number, long: number): string =>
    [
      'minmax(7rem, 14rem)',
      ...Array.from({ length: short }, () => 'auto'),
      ...Array.from({ length: long }, () => 'minmax(0, 1fr)'),
      'auto',
      ...(props.hasAction ? ['auto'] : []),
    ].join(' ');

  return (
    <div class="@container w-full min-w-0">
      <div
        style={{
          '--card-row-columns': columns(shortSplit(), 0),
          '--card-row-columns-wide': columns(shortWide(), parts().long.length),
          '--card-row-facts-split': String(shortSplit() + 2),
          '--card-row-facts-wide': String(
            shortWide() + parts().long.length + 2,
          ),
          '--card-row-longs': `repeat(${Math.max(parts().long.length, 1)}, minmax(0, 1fr))`,
        }}
        class="flex w-full min-w-0 flex-col gap-1.5 [--card-row-facts:var(--card-row-facts-split)] @split:grid @split:grid-cols-(--card-row-columns) @split:gap-x-4 @wide:grid-cols-(--card-row-columns-wide) @wide:[--card-row-facts:var(--card-row-facts-wide)]"
      >
        <div
          aria-hidden="true"
          class="caps hidden px-3 text-xs text-muted-foreground @split:col-span-full @split:grid @split:grid-cols-subgrid"
        >
          <CardRowParts
            groups={props.groups}
            headings
            name="Name"
            cell={(group) => <CardListHeadingCell group={group} />}
            cost={cardListHeading('cost').text}
          />
        </div>
        <ul
          ref={props.listRef}
          class="flex w-full min-w-0 flex-col gap-1.5 @split:col-span-full @split:grid @split:grid-cols-subgrid"
        >
          {props.children}
        </ul>
      </div>
    </div>
  );
};

/**
 * One card in a list: a record of pale hide, dyed weld while its card is
 * pinned. The row's padding belongs to its pin button, which shows the card
 * at full size in the panel it controls; the action, if any, stays its own
 * control at the row's end. The card browser and the army builder both list
 * cards with it, inside `CardRows`.
 */
const CardListRow = (props: {
  name: string;
  marks: readonly CardListMark[];
  groups: readonly CardListGroup[];
  pinned: boolean;
  /** The id of the panel the pin button opens. */
  controls: string;
  onPin: () => void;
  buttonId?: string;
  buttonRef?: (element: HTMLButtonElement) => void;
  rowRef?: (element: HTMLLIElement) => void;
  action?: JSX.Element;
}): JSX.Element => (
  <li
    ref={props.rowRef}
    class={`raised ground-light texture-leather-30 flex w-full min-w-0 flex-col rounded-sm hover:brightness-105 @split:col-span-full @split:grid @split:grid-cols-subgrid @split:items-center ${props.pinned ? 'bg-weld' : 'bg-leather'}`}
  >
    <button
      type="button"
      id={props.buttonId}
      ref={props.buttonRef}
      class="w-full min-w-0 p-3 text-left @split:col-span-(--card-row-facts) @split:grid @split:grid-cols-subgrid"
      aria-expanded={props.pinned}
      aria-controls={props.controls}
      onClick={() => {
        props.onPin();
      }}
    >
      <span class="sr-only">Pin this card at full size. </span>
      <CardRowParts
        groups={props.groups}
        class="text-sm"
        name={<span class="font-medium">{props.name}</span>}
        cell={(group) => (
          <CardListGroupCell marks={props.marks} group={group} />
        )}
        cost={<CardListCost marks={props.marks} />}
      />
    </button>
    <Show when={props.action !== undefined}>
      <div class="flex items-center px-3 pb-3 @split:py-3 @split:pl-0">
        {props.action}
      </div>
    </Show>
  </li>
);

export { CardListRow, CardRows };
