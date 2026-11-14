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
 *   evenly among the long facts. The list has headings for both lines.
 * - One line, from wide: the long facts join the first line as columns.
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
  // While stacked, one line each; from split, a second line split evenly; from
  // wide, columns on the first line.
  long: 'col-span-full flex flex-col gap-1 @split:row-start-2 @split:grid @split:grid-cols-(--card-row-longs) @split:gap-x-5 @wide:contents',
  // Always the last column of the first line.
  cost: 'col-[-2/-1] row-start-1 text-right',
} as const;

/** The parts of a row in their places: a row of facts, or the headings over them. */
const CardRowParts = (props: {
  groups: readonly CardListGroup[];
  class?: string;
  name: JSX.Element;
  cell: (group: CardListGroup) => JSX.Element;
  cost: JSX.Element;
}): JSX.Element => {
  const short = (): CardListGroup[] =>
    props.groups.filter((group) => cardListHeading(group).length === 'short');
  const long = (): CardListGroup[] =>
    props.groups.filter((group) => cardListHeading(group).length === 'long');

  return (
    <span class={`${partClass.layout} ${props.class ?? ''}`}>
      <span class={partClass.name}>{props.name}</span>
      <span class={partClass.short}>
        <For each={short()}>{(group) => props.cell(group)}</For>
      </span>
      <Show when={long().length > 0}>
        <span class={partClass.long}>
          <For each={long()}>{(group) => props.cell(group)}</For>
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
  const count = (length: 'short' | 'long'): number =>
    props.groups.filter((group) => cardListHeading(group).length === length)
      .length;
  const columns = (longs: number): string =>
    [
      'minmax(7rem, 14rem)',
      ...Array.from({ length: count('short') }, () => 'auto'),
      ...Array.from({ length: longs }, () => 'minmax(0, 1fr)'),
      'auto',
      ...(props.hasAction ? ['auto'] : []),
    ].join(' ');

  return (
    <div class="@container w-full min-w-0">
      <div
        style={{
          '--card-row-columns': columns(0),
          '--card-row-columns-wide': columns(count('long')),
          '--card-row-facts-split': String(count('short') + 2),
          '--card-row-facts-wide': String(count('short') + count('long') + 2),
          '--card-row-longs': `repeat(${Math.max(count('long'), 1)}, minmax(0, 1fr))`,
        }}
        class="flex w-full min-w-0 flex-col gap-1.5 [--card-row-facts:var(--card-row-facts-split)] @split:grid @split:grid-cols-(--card-row-columns) @split:gap-x-4 @wide:grid-cols-(--card-row-columns-wide) @wide:[--card-row-facts:var(--card-row-facts-wide)]"
      >
        <div
          aria-hidden="true"
          class="caps hidden px-3 text-xs text-muted-foreground @split:col-span-full @split:grid @split:grid-cols-subgrid"
        >
          <CardRowParts
            groups={props.groups}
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
