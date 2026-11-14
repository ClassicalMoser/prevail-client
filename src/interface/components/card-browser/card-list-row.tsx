import type { CardListGroup, CardListMark } from '@application';
import { For } from 'solid-js';
import type { JSX } from 'solid-js';
import { CardListGroupCell, CardListHeadingCell } from './card-list-marks';

/*
 * A card list is a table of four columns: the name, the facts, the cost,
 * and the action. The name has a set width; the cost and the action take the
 * width of their widest; the facts have the rest. Every row and the headings
 * are subgrids of those columns, so the columns never move.
 *
 * Only the facts wrap, inside their own column. Each group of facts has a
 * size by what it holds, never its content (`groupClass`), and every row has
 * the same groups, so every row's facts and the headings over them wrap at
 * the same points: one line where there is room, a group at a time onto the
 * next, always to the right of the name.
 *
 * Below split the name, the cost, and the action share the first line and
 * the facts take the full width under them. That is the one breakpoint; the
 * headings are hidden there, and a phrase that needs it carries its lead word.
 */
const listColumns =
  'grid-cols-[minmax(0,1fr)_auto_auto] @split:grid-cols-[--spacing(40)_minmax(0,1fr)_auto_auto]';

/** The row's parts in their columns: the name, the facts, the cost. */
const partsClass =
  'col-span-2 grid grid-cols-subgrid items-center gap-y-2 @split:col-span-3';
const nameClass = 'col-start-1 row-start-1 min-w-0';
const factsClass =
  'col-span-full row-start-2 flex min-w-0 flex-wrap items-center gap-x-5 gap-y-2 @split:col-span-1 @split:col-start-2 @split:row-start-1';
const costClass = 'col-[-2/-1] row-start-1 flex justify-end';

/** The parts of a row, or the headings over them. */
const CardRowParts = (props: {
  groups: readonly CardListGroup[];
  name: JSX.Element;
  cell: (group: CardListGroup) => JSX.Element;
}): JSX.Element => (
  <>
    <span class={nameClass}>{props.name}</span>
    <span class={factsClass}>
      <For each={props.groups}>{(group) => props.cell(group)}</For>
    </span>
    <span class={costClass}>{props.cell('cost')}</span>
  </>
);

/**
 * The rows of a card list, under their headings. The headings are for the
 * eye: each fact already names itself to assistive technology, so they are
 * hidden from it.
 */
const CardRows = (props: {
  groups: readonly CardListGroup[];
  listRef?: (element: HTMLUListElement) => void;
  children: JSX.Element;
}): JSX.Element => (
  <div class="@container w-full min-w-0">
    <div class={`grid w-full min-w-0 gap-x-5 gap-y-1.5 ${listColumns}`}>
      <div
        aria-hidden="true"
        class="caps hidden px-3 text-xs text-muted-foreground @split:col-span-full @split:grid @split:grid-cols-subgrid"
      >
        <span class={partsClass}>
          <CardRowParts
            groups={props.groups}
            name="Name"
            cell={(group) => <CardListHeadingCell group={group} />}
          />
        </span>
      </div>
      <ul
        ref={props.listRef}
        class="col-span-full grid grid-cols-subgrid gap-y-1.5"
      >
        {props.children}
      </ul>
    </div>
  </div>
);

/**
 * One card in a list: a record of pale hide, dyed weld while its card is
 * pinned. The row's padding belongs to its pin button, which shows the card
 * at full size in the panel it controls; the action, if any, stays its own
 * control in the last column. The card browser and the army builder both
 * list cards with it, inside `CardRows`.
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
    class={`raised ground-light texture-leather-30 col-span-full grid grid-cols-subgrid items-center rounded-sm hover:brightness-105 ${props.pinned ? 'bg-weld' : 'bg-leather'}`}
  >
    <button
      type="button"
      id={props.buttonId}
      ref={props.buttonRef}
      class={`${partsClass} min-w-0 py-3 pl-3 text-left text-sm`}
      aria-expanded={props.pinned}
      aria-controls={props.controls}
      onClick={() => {
        props.onPin();
      }}
    >
      <span class="sr-only">Pin this card at full size. </span>
      <CardRowParts
        groups={props.groups}
        name={<span class="block truncate font-medium">{props.name}</span>}
        cell={(group) => (
          <CardListGroupCell marks={props.marks} group={group} />
        )}
      />
    </button>
    <div class="flex items-center justify-end py-3 pr-3">{props.action}</div>
  </li>
);

export { CardListRow, CardRows };
