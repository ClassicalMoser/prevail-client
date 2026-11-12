import type { MovePlayback } from '@application';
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
function cellPosition(
  rows: readonly (readonly string[])[],
  coordinate: string,
): { col: number; row: number } {
  const row = Math.max(
    0,
    rows.findIndex((cells) => cells.includes(coordinate)),
  );
  const col = Math.max(0, rows[row]?.indexOf(coordinate) ?? 0);
  const position = { col, row };
  return position;
}

/** Whether the player has asked the system to cut motion. */
function prefersReducedMotion(): boolean {
  const reduced = globalThis.matchMedia(
    '(prefers-reduced-motion: reduce)',
  ).matches;
  return reduced;
}

/**
 * One token travelling its frames: it slides a space for a step and turns on
 * the spot for a turn, then tells the board it is done.
 * It sits in a layer over the grid, so the seat frame turns it with the board.
 * The frame index is the only thing that changes; the CSS transition does the
 * motion, and its duration follows the move the token is making.
 */
function TravellingToken(props: {
  playback: MovePlayback;
  rows: Accessor<readonly (readonly string[])[]>;
  onDone: () => void;
}): JSX.Element {
  const [index, setIndex] = createSignal(0);
  // One playback per token: a new move remounts this component.
  const frames = untrack(() => props.playback.frames);

  const frame = (): MovePlayback['frames'][number] => {
    const current = frames[Math.min(index(), frames.length - 1)];
    return current;
  };
  const duration = (): number => {
    const ms = frame().motion === 'turn' ? TURN_MS : STEP_MS;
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
      if (next >= frames.length) {
        // The last frame has been shown for its full transition.
        props.onDone();
        return;
      }
      setIndex(next);
      const ms = frames[next].motion === 'turn' ? TURN_MS : STEP_MS;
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
    const transform = `translate(${col * 100}%, ${row * 100}%)`;
    return transform;
  };

  return (
    <div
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
        <Show when={props.playback.token} keyed>
          {(token) =>
            token.kind === 'unit' ? (
              <UnitComponent
                facing="north"
                template={token.unit.template}
                imageUrl={token.unit.imageUrl}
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
export function BoardMoveToken(props: {
  playback: Accessor<MovePlayback | undefined>;
  rows: Accessor<readonly (readonly string[])[]>;
  onDone: () => void;
}): JSX.Element {
  return (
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
