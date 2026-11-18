import { playerSideLabel } from '@application';
import type { GameLogEntry } from '@application';
import {
  createEffect,
  createSignal,
  createUniqueId,
  For,
  on,
  Show,
} from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

/** Whether the log is open, and how a table opens and closes it. */
interface TableLog {
  /** The log is open beside the table. */
  open: Accessor<boolean>;
  /** Open it if it is closed, close it if open. */
  toggle: () => void;
  /** The drawer's element id, which the toggle controls. */
  id: string;
  /**
   * `L` opens and closes the log while focus is in the game (UI.md Input); a
   * key typed into a field is the field's.
   */
  onKeyDown: (event: KeyboardEvent) => void;
}

/**
 * The log's open state for one table, shared by its header toggle, its key
 * and its drawer. Closed to begin with; a table remembers nothing between
 * visits.
 */
function useTableLog(): TableLog {
  const [open, setOpen] = createSignal(false);
  const toggle = (): void => {
    setOpen((was) => !was);
  };
  const onKeyDown = (event: KeyboardEvent): void => {
    if (
      event.key.toLowerCase() !== 'l' ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      event.defaultPrevented
    ) {
      return;
    }
    const target = event.target;
    const typing =
      target instanceof HTMLElement &&
      (target.isContentEditable ||
        target.closest('input, textarea, select, [role="dialog"]') !== null);
    if (typing) {
      return;
    }
    event.preventDefault();
    toggle();
  };

  // The log's state, its toggle and its key.
  return { open, toggle, id: createUniqueId(), onKeyDown };
}

/**
 * The game log, a narrow drawer on the right of the table: what has happened,
 * oldest first, each line led by the side whose choice it was. It is read,
 * so it is pale hide (MATERIALS.md); opening it narrows the table rather
 * than covering it, and the table sizes itself to what is left. The newest
 * line stays in view as lines arrive, unless the reader has scrolled back.
 */
// Mounted by `PlayPage` and `BotVsBotPage` beside the table; the entries are
// the table's own projection (`log`), so a seat and a watch read alike.
function TableLogDrawer(props: {
  /** The log's open state and id, from `useTableLog`. */
  log: TableLog;
  /** The entries, oldest first. */
  entries: Accessor<GameLogEntry[]>;
}): JSX.Element {
  const headingId = createUniqueId();
  let listElement: HTMLOListElement | undefined;
  // Whether the reader was at the newest line before the list grew.
  let following = true;

  // An effect, not a memo: it scrolls the list, which lives outside Solid. A
  // new line is brought into view only for a reader already at the end.
  createEffect(
    on(
      () => props.entries().length,
      () => {
        const list = listElement;
        if (list !== undefined && following) {
          list.scrollTop = list.scrollHeight;
        }
      },
    ),
  );

  return (
    <Show when={props.log.open()}>
      <aside
        id={props.log.id}
        aria-labelledby={headingId}
        class="raised ground-light texture-leather-30 flex min-h-0 w-[clamp(14rem,18vw,22rem)] shrink-0 flex-col bg-leather"
      >
        <h2 id={headingId} class="heading px-3 pt-2 pb-1 text-sm">
          Log
        </h2>
        <Show
          when={props.entries().length > 0}
          fallback={
            <p class="px-3 pb-3 font-body text-sm text-muted-foreground">
              Nothing has happened this round yet.
            </p>
          }
        >
          {/* The list scrolls, so it is a tab stop a keyboard can scroll. */}
          <ol
            ref={(element) => {
              listElement = element;
            }}
            // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scrolling region must take focus to be scrolled by keys
            tabIndex={0}
            aria-labelledby={headingId}
            class="min-h-0 flex-1 overflow-y-auto px-3 pb-3 font-body text-sm"
            onScroll={(event) => {
              const list = event.currentTarget;
              following =
                list.scrollHeight - list.scrollTop - list.clientHeight < 8;
            }}
          >
            <For each={props.entries()}>
              {(entry) => (
                <li class="groove-bottom py-1">
                  <Show when={entry.side}>
                    {(side) => (
                      <span class="heading">{playerSideLabel(side())} </span>
                    )}
                  </Show>
                  {entry.text}
                </li>
              )}
            </For>
          </ol>
        </Show>
      </aside>
    </Show>
  );
}

export { type TableLog, TableLogDrawer, useTableLog };
