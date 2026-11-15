import { Popover } from '@kobalte/core/popover';
import { For } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { Button, buttonVariants } from '../button';

/**
 * The bar over a list: the Filters plate first, so it never moves; the
 * filters in use beside it; and the sort at the end, its own select, since
 * a sort is not a filter. The filters' selects live in a panel so the bar
 * stays one line. The bar is a strip of controls, not something read, so it
 * lies on the folio itself, in the folio's light inks. The panel is leather;
 * a select's list opens as its own layer over it, and the panel stays open.
 */
const BrowseFilterMenu = (props: {
  /** The filters now in force, in words; empty when none narrows the list. */
  labels: Accessor<readonly string[]>;
  /** The sort's select, at the bar's end. */
  sort: JSX.Element;
  /** Opens every filter, keeping the sort. */
  onClear: () => void;
  /** The filters' controls, which fill the panel. */
  children: JSX.Element;
}): JSX.Element => (
  <div class="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2">
    {/* A popover, so the filters can be reached by keyboard and closed by */}
    {/* Escape, and the bar stays one line. */}
    <Popover>
      <Popover.Trigger
        type="button"
        class={buttonVariants({ variant: 'bronze', size: 'sm' })}
      >
        Filters
      </Popover.Trigger>
      <Popover.Portal>
        {/* The panel is pale leather because its labels are read */}
        {/* (MATERIALS); `ground-light` sets dark inks on it though the bar */}
        {/* is dark. */}
        <Popover.Content
          aria-label="Filters"
          class="lifted ground-light texture-leather-30 z-50 w-64 rounded-sm bg-leather p-4"
        >
          <div class="flex flex-col gap-4">
            {props.children}
            {/* Kept focusable while there is nothing to clear, so it does not drop focus to the page after it clears. */}
            <div>
              <Button
                type="button"
                variant="bronze"
                size="sm"
                // `aria-disabled`, not `disabled`: see the note above the
                // button. The click is ignored while there is nothing to clear.
                aria-disabled={props.labels().length === 0}
                onClick={() => {
                  if (props.labels().length > 0) {
                    props.onClear();
                  }
                }}
              >
                Clear filters
              </Button>
            </div>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover>
    {/* Named, so it reads as the filters in force, not a bare list. A fixed name, not built from domain values. */}
    <ul
      aria-label="Filters in use"
      class="text-muted-foreground flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-sm"
    >
      <For each={props.labels()}>{(label) => <li>{label}</li>}</For>
    </ul>
    <div class="ml-auto">{props.sort}</div>
  </div>
);

export { BrowseFilterMenu };
