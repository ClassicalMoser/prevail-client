import type { CardListMark } from '@application';
import { Show } from 'solid-js';
import type { JSX } from 'solid-js';
import { CardListCost, CardListMarks } from './card-list-marks';

/**
 * One card in a list: a record of pale hide, dyed weld while its card is
 * pinned. The row's padding belongs to its pin button, which shows the card
 * at full size in the panel it controls; the action, if any, stays its own
 * control at the row's end. The card browser and the army builder both list
 * cards with it.
 */
const CardListRow = (props: {
  name: string;
  marks: readonly CardListMark[];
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
    class={`raised ground-light texture-leather-30 flex w-full min-w-0 flex-col rounded-sm hover:brightness-105 @md:flex-row @md:items-stretch ${props.pinned ? 'bg-weld' : 'bg-leather'}`}
  >
    <button
      type="button"
      id={props.buttonId}
      ref={props.buttonRef}
      class="grid min-h-full w-full min-w-0 flex-1 grid-cols-[minmax(0,12rem)_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 py-3 pr-3 pl-3 text-left"
      aria-expanded={props.pinned}
      aria-controls={props.controls}
      onClick={() => {
        props.onPin();
      }}
    >
      <span class="sr-only">Pin this card at full size. </span>
      <span class="truncate text-sm font-medium">{props.name}</span>
      <CardListMarks marks={props.marks} />
      <CardListCost marks={props.marks} />
    </button>
    <Show when={props.action !== undefined}>
      <div class="flex shrink-0 items-center px-3 pb-3 @md:py-3 @md:pl-0">
        {props.action}
      </div>
    </Show>
  </li>
);

export { CardListRow };
