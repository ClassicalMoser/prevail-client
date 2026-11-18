import type { Coordinate } from '@classicalmoser/prevail-rules/domain';
import type { MovePlayback, MovePlaybackFrame } from '@application';
import { createSignal, onCleanup, onMount, Show, untrack } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';
import { UnitComponent } from '@interface/unit';
import { commanderIconSrc } from './commanderIcon';

/** How long a slide of one space takes, in milliseconds. */
const STEP_MS = 280;
/** How long a turn takes, in milliseconds. */
const TURN_MS = 200;
/** A beat before the first move, so the token is painted at its start first. */
const LEAD_MS = 40;

/** The column and row of a coordinate in the grid, from its sorted rows. */
// Only `TravellingToken` calls it, to turn a frame's coordinate into the
// translation that puts the token over that cell.
function cellPosition(
  rows: readonly (readonly string[])[],
  coordinate: Coordinate,
): { col: number; row: number } {
  // A coordinate not in the grid is placed at the corner rather than thrown
  // on: the token is only a replay and the board underneath is already right.
  const row = Math.max(
    0,
    rows.findIndex((cells) => cells.includes(coordinate)),
  );
  const col = Math.max(0, rows[row]?.indexOf(coordinate) ?? 0);
  const position = { col, row };

  // The caller gets the cell's column and row, counted from the top left.
  return position;
}

/** Whether the player has asked the system to cut motion. */
// Read when a replay mounts, so a player who cuts motion never sees a slide.
function prefersReducedMotion(): boolean {
  const reduced = globalThis.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches;

  // The caller gets whether to skip the animation.
  return reduced;
}

/**
 * One token travelling its frames: it slides a space for a step and turns on
 * the spot for a turn, then tells the board it is done.
 * It sits in a layer over the grid, so the seat frame turns it with the board.
 * The frame index is the only thing that changes; the CSS transition does the
 * motion, and its duration follows the move the token is making.
 */
// The layer is `aria-hidden`: the moving token is a picture of a move the page
// announces in its live region, and the cell already names the unit.
function TravellingToken(props: {
  /** The move to replay: the token and its frames, step by step. */
  playback: MovePlayback;
  /** The grid's sorted rows, to place a coordinate. */
  rows: Accessor<readonly (readonly string[])[]>;
  /** The last frame has been shown; the board may drop the layer. */
  onDone: () => void;
}): JSX.Element {
  const [index, setIndex] = createSignal(0);
  // One playback per token: a new move remounts this component.
  const frames = untrack(() => props.playback.frames);
  // A playback always begins with its start frame (`framesForPath` answers
  // undefined, and the board plays nothing, for a path that does not exist),
  // so an empty list is a fault in whoever built it, not a replay to skip.
  if (frames.length === 0) {
    throw new Error('A move playback needs at least its start frame');
  }

  const frame = (): MovePlaybackFrame => {
    const current = frames[Math.min(index(), frames.length - 1)];
    // The playback was checked for its start frame above, so a frame is always
    // showing.
    if (current === undefined) {
      throw new Error('A move playback needs at least its start frame');
    }

    // The caller gets the frame now showing: where the token is and its angle.
    return current;
  };
  const duration = (): number => {
    // A turn on the spot is given a shorter beat than a slide across a space.
    const ms = frame().motion === 'turn' ? TURN_MS : STEP_MS;

    // The caller gets how long the token takes to reach this frame.
    return ms;
  };

  onMount(() => {
    // With motion cut, the finished board is the whole answer.
    if (prefersReducedMotion()) {
      props.onDone();
      return;
    }
    // Every timer started is kept, so a replaced or finished token clears them all.
    const timers: number[] = [];
    const advance = (next: number): void => {
      const nextFrame = frames[next];
      if (nextFrame === undefined) {
        // The last frame has been shown for its full transition.
        props.onDone();
        return;
      }
      setIndex(next);
      const ms = nextFrame.motion === 'turn' ? TURN_MS : STEP_MS;
      timers.push(
        globalThis.setTimeout(() => {
          advance(next + 1);
        }, ms),
      );
    };
    timers.push(
      globalThis.setTimeout(() => {
        advance(1);
      }, LEAD_MS),
    );
    onCleanup(() => {
      for (const timer of timers) {
        globalThis.clearTimeout(timer);
      }
    });
  });

  const slot = (): string => {
    const { col, row } = cellPosition(props.rows(), frame().coordinate);
    // The layer is one cell wide, so whole percentages land on a cell.
    const transform = `translate(${col * 100}%, ${row * 100}%)`;

    // The caller gets the translation that puts the token over its cell.
    return transform;
  };

  return (
    // The layer takes no pointer events, so the cells beneath stay clickable.
    <div
      aria-hidden="true"
      class="pointer-events-none absolute top-0 left-0 z-130 transition-transform ease-in-out"
      style={{
        width: 'calc(100% / var(--board-cols))',
        height: 'calc(100% / var(--board-rows))',
        transform: slot(),
        'transition-duration': `${duration()}ms`,
      }}
    >
      <div
        class="absolute inset-0 transition-transform ease-in-out"
        style={{
          transform: `rotate(${frame().angle}deg)`,
          'transition-duration': `${duration()}ms`,
        }}
      >
        {/* A unit slides as itself; a commander as its icon. */}
        <Show when={props.playback.token} keyed>
          {(token) =>
            token.kind === 'unit' ? (
              <UnitComponent
                facing="north"
                template={token.unit.template}
                imageUrl={token.unit.unit.unitType.imageUrl}
                label={token.unit.label}
              />
            ) : (
              <img
                class="absolute top-[3%] right-[3%] block aspect-855/899 h-auto w-full max-w-5 object-contain in-[.half-turn]:rotate-180"
                src={commanderIconSrc(token.side)}
                alt=""
              />
            )
          }
        </Show>
      </div>
    </div>
  );
}

/**
 * The layer that replays a move over the grid. It draws nothing when no move
 * is being replayed. A new move replaces the one in progress.
 */
// The player sees the unit or commander that just moved glide and turn along
// its path before the board settles. Mounted by `BoardComponent` inside the
// grid, so the seat frame turns it with the board.
export function BoardMoveToken(props: {
  /** The move being replayed, or nothing when the board is at rest. */
  playback: Accessor<MovePlayback | undefined>;
  /** The grid's sorted rows, to place a coordinate. */
  rows: Accessor<readonly (readonly string[])[]>;
  /** The replay ran its course. */
  onDone: () => void;
}): JSX.Element {
  return (
    // `keyed` remounts the token for each new move, so a replaced move starts
    // from its own first frame and the old timers are cleared.
    <Show when={props.playback()} keyed>
      {(playback) => (
        <TravellingToken
          playback={playback}
          rows={props.rows}
          onDone={props.onDone}
        />
      )}
    </Show>
  );
}
