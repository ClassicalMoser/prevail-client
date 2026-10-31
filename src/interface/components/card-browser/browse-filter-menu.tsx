import { Popover } from '@kobalte/core/popover';
import { For } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { buttonVariants } from '../button';

/**
 * Closed bar lists the active sort and filters.
 * The selects live in a panel so the row stays one line.
 * The panel stays paper. It closes a moment later, and the select's own list is the operating system's.
 */
const BrowseFilterMenu = (props: {
  labels: Accessor<readonly string[]>;
  children: JSX.Element;
}): JSX.Element => (
  <div class="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2">
    <ul class="text-muted-foreground flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-sm">
      <For each={props.labels()}>{(label) => <li>{label}</li>}</For>
    </ul>
    <Popover>
      <Popover.Trigger
        type="button"
        class={buttonVariants({ variant: 'iron', size: 'sm' })}
      >
        Filters
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content class="z-50 w-64 rounded-xl bg-paper p-4 text-popover-foreground shadow-md ring-1 ring-foreground/10 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none">
          {props.children}
        </Popover.Content>
      </Popover.Portal>
    </Popover>
  </div>
);

export { BrowseFilterMenu };
