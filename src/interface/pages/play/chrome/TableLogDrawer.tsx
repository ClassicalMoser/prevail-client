import { logSliderMarks, playerSideLabel } from '@application';
import type { GameLogEntry, TableTimeline } from '@application';
import { useDrawer, VerticalSlider } from '@interface/components';
import type { DrawerState } from '@interface/components';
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
  createUniqueId,
  For,
  on,
  Show,
} from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

/**
 * The log's open state for one table: closed to begin with, and `L` opens
 * and closes it (UI.md Input).
 */
function useTableLog(): DrawerState {
  // The log's drawer, on its key.
  const log = useDrawer({ key: 'l' });
  return log;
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
// line the record could not be replayed to is listed but cannot be shown, so the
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
  log: DrawerState;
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
      {/* It is the log's pull, so Escape inside the log returns focus here. */}
      <button
        ref={props.log.pullRef}
        type="button"
        class={`${gaugeControl} size-7`}
        aria-label="Log"
        aria-expanded={props.log.open()}
        aria-controls={props.log.id}
        aria-keyshortcuts={props.log.key}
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

// The log's width, narrow beside the table at any window.
const logWidth = 'w-[clamp(14rem,18vw,22rem)]';

/**
 * The game log, a narrow panel opening right of the table's gauge: what has
 * happened, oldest first, each line led by the side whose choice it was.
 * Choosing a line shows the table as it stood then, as the gauge does. It is
 * read, so it is pale hide (MATERIALS.md), as every drawer is, with the gauge
 * for its front. Opening it narrows the table rather than covering it, and it
 * slides, widening from the gauge as the table gives way. Escape inside it
 * closes it, as it does any drawer (`useDrawer`). The newest line stays in
 * view as lines arrive, unless the reader has scrolled back.
 */
// Mounted by `PlayPage` and `BotVsBotPage` right of the gauge.
function TableLogDrawer(props: {
  /** The log's open state and id, from `useTableLog`. */
  log: DrawerState;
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
    // Always mounted, so it can slide: the opening widens from nothing and
    // the panel inside keeps its width, cut by the opening until it is out.
    // Closed, it is inert, so nothing in it takes focus or is read.
    <div
      class={`flex min-h-0 shrink-0 justify-end overflow-hidden transition-[width] duration-260 ease-out motion-reduce:transition-none ${props.log.open() ? logWidth : 'w-0'}`}
      inert={!props.log.open()}
    >
      <aside
        ref={props.log.panelRef}
        id={props.log.id}
        aria-labelledby={headingId}
        class={`raised ground-light texture-leather-30 flex min-h-0 shrink-0 flex-col bg-leather ${logWidth}`}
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
                  {/* step. One the record could not replay to is only read. */}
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
    </div>
  );
}

export { TableGauge, TableLogDrawer, useTableLog };
