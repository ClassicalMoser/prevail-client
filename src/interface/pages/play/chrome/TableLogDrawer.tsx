import { logSliderMarks, playerSideLabel } from '@application';
import type { GameLogEntry, TableTimeline } from '@application';
import { Button, VerticalSlider } from '@interface/components';
import {
  createEffect,
  createMemo,
  createSignal,
  createUniqueId,
  For,
  on,
  onCleanup,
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
 * oldest first, each line led by the side whose choice it was. Choosing a
 * line, or moving the slider, shows the table as it stood then; the present
 * is as far as it goes, and Back to the present returns there. It is read,
 * so it is pale hide (MATERIALS.md); opening it narrows the table rather than
 * covering it. The newest line stays in view as lines arrive, unless the
 * reader has scrolled back.
 */
// Mounted by `PlayPage` and `BotVsBotPage` beside the table; the timeline is
// the table's own (`timeline`), so a seat and a watch read and move alike.
function TableLogDrawer(props: {
  /** The log's open state and id, from `useTableLog`. */
  log: TableLog;
  /** The table's log and the point it shows. */
  timeline: TableTimeline;
}): JSX.Element {
  const headingId = createUniqueId();
  let listElement: HTMLOListElement | undefined;
  // Whether the reader was at the newest line before the list grew.
  let following = true;

  const entries = (): GameLogEntry[] => props.timeline.log();
  const live = (): boolean => props.timeline.viewing() === undefined;
  // The entry shown: the one at the point viewed, or the newest at the present.
  const shownEntry = (): number => {
    const at = props.timeline.viewing();
    const list = entries();
    if (at === undefined) {
      return list.length - 1;
    }
    const index = list.findIndex((entry) => entry.at === at);
    return index === -1 ? list.length - 1 : index;
  };
  // Show the table at an entry; the newest entry is the present.
  const showEntry = (index: number): void => {
    const list = entries();
    const entry = list[index];
    const newest = index >= list.length - 1;
    props.timeline.view(entry === undefined || newest ? undefined : entry.at);
  };

  // The slider's badges and ticks: a tick per line while each has five
  // pixels of slot, else per phase. The slot is as tall as the row it sits in.
  let rowElement: HTMLDivElement | undefined;
  const [slotHeight, setSlotHeight] = createSignal(0);
  createEffect(() => {
    // The row exists only while the drawer is open and has lines, so the
    // effect runs again whenever either changes.
    const showing = props.log.open() && entries().length > 0;
    const row = rowElement;
    if (!showing || row === undefined) {
      return;
    }
    const observer = new ResizeObserver(([entry]) => {
      setSlotHeight(entry?.contentRect.height ?? 0);
    });
    observer.observe(row);
    onCleanup(() => {
      observer.disconnect();
    });
  });
  const marks = createMemo(() =>
    logSliderMarks(entries(), Math.floor(slotHeight() / 5)),
  );

  // An effect, not a memo: it scrolls the list, which lives outside Solid. The
  // line shown is kept in view as the slider moves it.
  createEffect(
    on(shownEntry, (index) => {
      // At the present the newest line follows the reader's own scrolling.
      if (live()) {
        return;
      }
      listElement
        ?.querySelector(`[data-log-line="${index}"]`)
        ?.scrollIntoView({ block: 'nearest' });
    }),
  );

  // An effect, not a memo: it scrolls the list, which lives outside Solid. A
  // new line is brought into view only for a reader at the present and
  // already at the end.
  createEffect(
    on(
      () => entries().length,
      () => {
        const list = listElement;
        if (list !== undefined && following && live()) {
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
          when={entries().length > 0}
          fallback={
            <p class="px-3 pb-3 font-body text-sm text-muted-foreground">
              Nothing has happened yet.
            </p>
          }
        >
          {/* Where the table stands is always said here, with the way back */}
          {/* beside it, so the row never comes or goes: the slot below keeps */}
          {/* its length while the knob is dragged to the present and back. */}
          <div class="flex items-center justify-between gap-2 px-3 pb-2 font-body text-xs">
            <span>{live() ? 'At the present' : 'Showing the past'}</span>
            <Button
              type="button"
              variant="bronze"
              size="xs"
              disabled={live()}
              onClick={() => {
                props.timeline.view(undefined);
              }}
            >
              Back to the present
            </Button>
          </div>
          {/* The slider runs beside the lines, oldest at the top, the */}
          {/* present at the foot: a badge where each round begins, a tick */}
          {/* per line, or per phase where lines would crowd. */}
          <div
            ref={(element) => {
              rowElement = element;
            }}
            class="flex min-h-0 flex-1 flex-row"
          >
            <VerticalSlider
              label="Show the game at"
              value={shownEntry()}
              max={Math.max(0, entries().length - 1)}
              onChange={showEntry}
              valueText={(index) => entries()[index]?.text ?? ''}
              ticks={marks().ticks}
              tags={marks().rounds.map(({ index, round }) => ({
                at: index,
                label: String(round),
              }))}
            />
            <ol
              ref={(element) => {
                listElement = element;
              }}
              aria-labelledby={headingId}
              class="min-h-0 flex-1 overflow-y-auto pr-3 pb-3 pl-1 font-body text-sm"
              onScroll={(event) => {
                const list = event.currentTarget;
                following =
                  list.scrollHeight - list.scrollTop - list.clientHeight < 8;
              }}
            >
              <For each={entries()}>
                {(entry, index) => (
                  <li class="groove-bottom" data-log-line={index()}>
                    {/* A line is a row the reader picks; the shown one is */}
                    {/* dyed weld and marked as the current step. */}
                    <button
                      type="button"
                      class={`w-full py-1 text-left ${index() === shownEntry() && !live() ? 'bg-weld' : ''}`}
                      aria-current={
                        index() === shownEntry() ? 'step' : undefined
                      }
                      onClick={() => {
                        showEntry(index());
                      }}
                    >
                      <Show when={entry.side}>
                        {(side) => (
                          <span class="heading">
                            {playerSideLabel(side())}{' '}
                          </span>
                        )}
                      </Show>
                      {entry.text}
                    </button>
                  </li>
                )}
              </For>
            </ol>
          </div>
        </Show>
      </aside>
    </Show>
  );
}

export { type TableLog, TableLogDrawer, useTableLog };
