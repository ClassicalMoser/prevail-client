import { logSliderMarks, playerSideLabel } from '@application';
import type { GameLogEntry, TableTimeline } from '@application';
import { VerticalSlider } from '@interface/components';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsDown,
  ChevronsUp,
  ChevronUp,
} from 'lucide-solid';
import {
  createEffect,
  createMemo,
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

// One line's words, led by the side whose choice it was.
function LineWords(props: { entry: GameLogEntry }): JSX.Element {
  return (
    <>
      <Show when={props.entry.side}>
        {(side) => <span class="heading">{playerSideLabel(side())} </span>}
      </Show>
      {props.entry.text}
    </>
  );
}

/** Where a table stands in its timeline, as the gauge and the log read it. */
interface TimelineStops {
  /** Every log line, oldest first. */
  entries: Accessor<GameLogEntry[]>;
  /** The lines the table can show, which the slider steps through. */
  stops: Accessor<GameLogEntry[]>;
  /** The table shows the present. */
  live: Accessor<boolean>;
  /** The point shown: the one looked back to, or the newest showable. */
  shownAt: Accessor<number | undefined>;
  /** The slider's place: the stop shown. */
  shownStop: Accessor<number>;
  /** Show the table at a stop; the newest stop is the present. */
  showStop: (index: number) => void;
}

// The arithmetic of a table's timeline, shared by its gauge and its log: a
// line from before the table opened is listed but cannot be shown, so the
// slider steps through the showable lines alone.
function timelineStops(timeline: TableTimeline): TimelineStops {
  const entries = (): GameLogEntry[] => timeline.log();
  const stops = (): GameLogEntry[] =>
    entries().filter((entry) => entry.viewable);
  const live = (): boolean => timeline.viewing() === undefined;
  const shownAt = (): number | undefined =>
    timeline.viewing() ?? stops().at(-1)?.at;
  const shownStop = (): number => {
    const list = stops();
    const index = list.findIndex((entry) => entry.at === shownAt());
    return index === -1 ? list.length - 1 : index;
  };
  const showStop = (index: number): void => {
    const list = stops();
    const entry = list[index];
    const newest = index >= list.length - 1;
    timeline.view(entry === undefined || newest ? undefined : entry.at);
  };

  // The table's place in its timeline, and the way to move it.
  return { entries, stops, live, shownAt, shownStop, showStop };
}

// A control on the gauge: a small silver plate, raised, catching the light
// under the pointer and dulled when it has nothing to do, as every metal
// control is (MATERIALS.md Controls). Silver, as the knob is: they are the
// gauge's own actions, and bronze on the bronze gauge would not read.
const gaugeControl =
  'metal-plate metal-silver grid shrink-0 place-items-center rounded-sm';

/**
 * The table's gauge: a bronze instrument the full height of the table's right
 * edge, always there, and the inner edge of the log when it opens. Its
 * slider moves the table through the game, oldest at the top, the present at
 * the foot: a number engraved where each round begins, a graduation per line,
 * phase or round as the game runs long. Its silver controls are few and each
 * sits where it acts: the log's chevron at its head (`L` does too); a stop
 * capping each end of the channel, which jumps to that end, the beginning
 * above and the present below; and at its foot a rocker, one plate in two
 * halves, that steps a line back or forward.
 */
// Mounted by `PlayPage` and `BotVsBotPage` between the table and its log.
function TableGauge(props: {
  /** The log's open state and id, from `useTableLog`. */
  log: TableLog;
  /** The table's log and the point it shows. */
  timeline: TableTimeline;
}): JSX.Element {
  const place = timelineStops(props.timeline);

  // The slider's marks: a graduation per line, phase or round, by how much
  // the game has run.
  const marks = createMemo(() => logSliderMarks(place.stops()));
  const atStart = (): boolean => place.shownStop() <= 0;

  return (
    <div class="metal-plate metal-bronze-face flex h-full w-12 shrink-0 flex-col items-center gap-2 px-1.5 py-2">
      {/* The log's control: its chevron points the way the gauge moves, */}
      {/* left to open the log, right to close it. */}
      <button
        type="button"
        class={`${gaugeControl} size-7`}
        aria-label="Log"
        aria-expanded={props.log.open()}
        aria-controls={props.log.id}
        aria-keyshortcuts="L"
        onClick={() => {
          props.log.toggle();
        }}
      >
        <Show
          when={props.log.open()}
          fallback={<ChevronLeft aria-hidden="true" class="size-4" />}
        >
          <ChevronRight aria-hidden="true" class="size-4" />
        </Show>
      </button>
      <div class="flex min-h-0 w-full flex-1 flex-col">
        <VerticalSlider
          label="Show the game at"
          value={place.shownStop()}
          max={Math.max(0, place.stops().length - 1)}
          onChange={place.showStop}
          valueText={(index) => place.stops()[index]?.text ?? ''}
          ticks={marks().ticks}
          tags={marks().rounds.map(({ index, round }) => ({
            at: index,
            label: String(round),
          }))}
          atStart={
            // The stop at the oldest end: the beginning.
            <button
              type="button"
              class={`${gaugeControl} h-4 w-5`}
              aria-label="To the beginning"
              disabled={atStart()}
              onClick={() => {
                place.showStop(0);
              }}
            >
              <ChevronsUp aria-hidden="true" class="size-3.5" />
            </button>
          }
          atEnd={
            // The stop at the newest end: the present.
            <button
              type="button"
              class={`${gaugeControl} h-4 w-5`}
              aria-label="Back to the present"
              disabled={place.live()}
              onClick={() => {
                props.timeline.view(undefined);
              }}
            >
              <ChevronsDown aria-hidden="true" class="size-3.5" />
            </button>
          }
        />
      </div>
      {/* The rocker: two halves of one plate, back above and forward */}
      {/* below, as the slider runs. */}
      <fieldset aria-label="Step" class="flex flex-col">
        <button
          type="button"
          class={`${gaugeControl} h-5 w-7 rounded-b-none`}
          aria-label="Step back"
          disabled={atStart()}
          onClick={() => {
            place.showStop(place.shownStop() - 1);
          }}
        >
          <ChevronUp aria-hidden="true" class="size-4" />
        </button>
        <button
          type="button"
          class={`${gaugeControl} h-5 w-7 rounded-t-none`}
          aria-label="Step forward"
          disabled={place.live()}
          onClick={() => {
            place.showStop(place.shownStop() + 1);
          }}
        >
          <ChevronDown aria-hidden="true" class="size-4" />
        </button>
      </fieldset>
    </div>
  );
}

/**
 * The game log, a narrow panel opening right of the table's gauge: what has
 * happened, oldest first, each line led by the side whose choice it was.
 * Choosing a line shows the table as it stood then, as the gauge does. It is
 * read, so it is pale hide (MATERIALS.md); opening it narrows the table rather
 * than covering it. The newest line stays in view as lines arrive, unless
 * the reader has scrolled back.
 */
// Mounted by `PlayPage` and `BotVsBotPage` right of the gauge.
function TableLogDrawer(props: {
  /** The log's open state and id, from `useTableLog`. */
  log: TableLog;
  /** The table's log and the point it shows. */
  timeline: TableTimeline;
}): JSX.Element {
  const headingId = createUniqueId();
  const place = timelineStops(props.timeline);
  let listElement: HTMLOListElement | undefined;
  // Whether the reader was at the newest line before the list grew.
  let following = true;

  // An effect, not a memo: it scrolls the list, which lives outside Solid. The
  // line shown is kept in view as the gauge moves it.
  createEffect(
    on(place.shownAt, (at) => {
      // At the present the newest line follows the reader's own scrolling.
      if (place.live()) {
        return;
      }
      listElement
        ?.querySelector(`[data-log-line="${at}"]`)
        ?.scrollIntoView({ block: 'nearest' });
    }),
  );

  // An effect, not a memo: it scrolls the list, which lives outside Solid. A
  // new line is brought into view only for a reader at the present and
  // already at the end.
  createEffect(
    on(
      () => place.entries().length,
      () => {
        const list = listElement;
        if (list !== undefined && following && place.live()) {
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
        {/* The heading says where the table stands, so the panel never */}
        {/* changes shape as the gauge moves. */}
        <h2
          id={headingId}
          class="flex items-baseline justify-between gap-2 px-3 pt-2 pb-1"
        >
          <span class="heading text-sm">Log</span>
          <span class="font-body text-xs text-muted-foreground">
            {place.live() ? 'At the present' : 'Showing the past'}
          </span>
        </h2>
        <Show
          when={place.entries().length > 0}
          fallback={
            <p class="px-3 pb-3 font-body text-sm text-muted-foreground">
              Nothing has happened yet.
            </p>
          }
        >
          <ol
            ref={(element) => {
              listElement = element;
            }}
            aria-labelledby={headingId}
            class="min-h-0 flex-1 overflow-y-auto px-3 pb-3 font-body text-sm"
            onScroll={(event) => {
              const list = event.currentTarget;
              following =
                list.scrollHeight - list.scrollTop - list.clientHeight < 8;
            }}
          >
            <For each={place.entries()}>
              {(entry) => (
                <li class="groove-bottom" data-log-line={entry.at}>
                  {/* A line the table can show is a row the reader picks; */}
                  {/* the shown one is dyed weld and marked as the current */}
                  {/* step. One from before the table opened is only read. */}
                  <Show
                    when={entry.viewable}
                    fallback={
                      <p class="py-1 text-muted-foreground">
                        <LineWords entry={entry} />
                      </p>
                    }
                  >
                    <button
                      type="button"
                      class={`w-full py-1 text-left ${entry.at === place.shownAt() && !place.live() ? 'bg-weld' : ''}`}
                      aria-current={
                        entry.at === place.shownAt() ? 'step' : undefined
                      }
                      onClick={() => {
                        place.showStop(
                          place
                            .stops()
                            .findIndex((stop) => stop.at === entry.at),
                        );
                      }}
                    >
                      <LineWords entry={entry} />
                    </button>
                  </Show>
                </li>
              )}
            </For>
          </ol>
        </Show>
      </aside>
    </Show>
  );
}

export { type TableLog, TableGauge, TableLogDrawer, useTableLog };
