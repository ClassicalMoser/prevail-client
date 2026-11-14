import type { CardListGroup, CardListMark } from '@application';
import { For, Show } from 'solid-js';
import type { JSX } from 'solid-js';
import {
  CardListGroupCell,
  CardListHeadingCell,
  nameClass,
} from './card-list-marks';

/*
 * A card row is its name, its groups of facts, and its cost, wrapping like
 * words in a line, then its action in a column of its own. Each part takes a
 * size from the spacing scale by what it holds, never from its content, so
 * every row of a list, and the headings over them, wrap at the same points:
 * one line where there is room, then a group at a time onto the next, down
 * to a stack. Nothing switches layout at a breakpoint. The one container
 * query hides the headings where a list is too narrow for them to help
 * (below split); there, a phrase that needs it carries its lead word.
 */
const partsClass = 'flex flex-wrap items-center gap-x-5 gap-y-2';

/** The parts of a row in order: the name, each group, and the cost. */
const CardRowParts = (props: {
  groups: readonly CardListGroup[];
  name: JSX.Element;
  cell: (group: CardListGroup) => JSX.Element;
}): JSX.Element => (
  <>
    <span class={nameClass}>{props.name}</span>
    <For each={props.groups}>{(group) => props.cell(group)}</For>
    {props.cell('cost')}
  </>
);

/**
 * The rows of a card list, under their headings. The list is two columns:
 * the rows' parts, and their actions, so every action lines up whatever its
 * width. The headings are for the eye: each fact already names itself to
 * assistive technology, so they are hidden from it.
 */
const CardRows = (props: {
  groups: readonly CardListGroup[];
  listRef?: (element: HTMLUListElement) => void;
  children: JSX.Element;
}): JSX.Element => (
  <div class="@container w-full min-w-0">
    <div class="grid w-full min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-y-1.5">
      <div
        aria-hidden="true"
        class={`caps hidden px-3 text-xs text-muted-foreground @split:col-span-full @split:grid @split:grid-cols-subgrid`}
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
 * control in the list's last column. The card browser and the army builder
 * both list cards with it, inside `CardRows`.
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
      class={`${partsClass} min-w-0 p-3 text-left text-sm`}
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
    <Show when={props.action !== undefined}>
      <div class="flex items-center py-3 pr-3">{props.action}</div>
    </Show>
  </li>
);

export { CardListRow, CardRows };
