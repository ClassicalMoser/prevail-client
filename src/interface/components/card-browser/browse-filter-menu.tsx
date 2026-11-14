import { Popover } from '@kobalte/core/popover';
import { For } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { buttonVariants } from '../button';

/**
 * Closed bar lists the active sort and filters. It is a strip of controls,
 * not something read, so it lies on the folio itself rather than on a record,
 * lettered in the folio's light inks.
 * The selects live in a panel so the row stays one line.
 * The panel is leather. A select's list opens as its own layer over the panel, which stays open.
 */
const BrowseFilterMenu = (props: {
  labels: Accessor<readonly string[]>;
  children: JSX.Element;
}): JSX.Element => (
  <div class="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2">
    {/* Named, so it reads as the sort and filters in force, not a bare list. A fixed name, not built from domain values. */}
    <ul
      aria-label="Sort and filters in use"
      class="text-muted-foreground flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-sm"
    >
      <For each={props.labels()}>{(label) => <li>{label}</li>}</For>
    </ul>
    <Popover>
      <Popover.Trigger
        type="button"
        class={buttonVariants({ variant: 'bronze', size: 'sm' })}
      >
        Filters
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          aria-label="Sort and filter"
          class="lifted ground-light texture-leather-30 z-50 w-64 rounded-sm bg-leather p-4"
        >
          {props.children}
        </Popover.Content>
      </Popover.Portal>
    </Popover>
  </div>
);

export { BrowseFilterMenu };
