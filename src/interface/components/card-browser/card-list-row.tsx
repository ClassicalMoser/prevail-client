import type { CardListGroup, CardListMark } from '@application';
import { Show } from 'solid-js';
import type { JSX } from 'solid-js';
import {
  CardListCost,
  CardListFacts,
  CardListHeadings,
} from './card-list-marks';

/**
 * The rows of a card list, set as a table where there is room: one column
 * for the name, one per group of facts (`groups`), one for cost, and one for
 * the action if the rows have one. Each row is a subgrid of those columns,
 * so the same fact lines up down the list, under a row of headings. Where
 * the list is narrow there are no headings, and a row's groups wrap as units,
 * each carrying its own icon or lead word.
 */
const CardRows = (props: {
  groups: readonly CardListGroup[];
  hasAction: boolean;
  listRef?: (element: HTMLUListElement) => void;
  children: JSX.Element;
}): JSX.Element => {
  const columns = (): string =>
    [
      'minmax(7rem, 14rem)',
      ...props.groups.map(() => 'auto'),
      'auto',
      ...(props.hasAction ? ['auto'] : []),
    ].join(' ');

  return (
    <div class="@container w-full min-w-0">
      <div
        style={{
          '--card-row-columns': columns(),
          '--card-row-facts': String(props.groups.length + 2),
        }}
        class="flex w-full min-w-0 flex-col gap-1.5 @3xl:grid @3xl:grid-cols-(--card-row-columns) @3xl:gap-x-5"
      >
        <CardListHeadings groups={props.groups} hasAction={props.hasAction} />
        <ul
          ref={props.listRef}
          class="flex w-full min-w-0 flex-col gap-1.5 @3xl:col-span-full @3xl:grid @3xl:grid-cols-subgrid"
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
    class={`raised ground-light texture-leather-30 flex w-full min-w-0 flex-col rounded-sm hover:brightness-105 @md:flex-row @md:items-center @3xl:col-span-full @3xl:grid @3xl:grid-cols-subgrid ${props.pinned ? 'bg-weld' : 'bg-leather'}`}
  >
    <button
      type="button"
      id={props.buttonId}
      ref={props.buttonRef}
      class="flex w-full min-w-0 flex-1 flex-wrap items-center gap-x-6 gap-y-1.5 p-3 text-left @3xl:col-span-(--card-row-facts) @3xl:grid @3xl:grid-cols-subgrid"
      aria-expanded={props.pinned}
      aria-controls={props.controls}
      onClick={() => {
        props.onPin();
      }}
    >
      <span class="sr-only">Pin this card at full size. </span>
      <span class="w-full truncate text-sm font-medium @md:w-auto">
        {props.name}
      </span>
      <CardListFacts marks={props.marks} groups={props.groups} />
      <CardListCost marks={props.marks} />
    </button>
    <Show when={props.action !== undefined}>
      <div class="flex shrink-0 items-center px-3 pb-3 @md:py-3 @md:pl-0">
        {props.action}
      </div>
    </Show>
  </li>
);

export { CardListRow, CardRows };
