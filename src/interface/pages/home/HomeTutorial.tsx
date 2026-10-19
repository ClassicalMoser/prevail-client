import type { BoardCellView } from '@application';
import type { Board } from '@classicalmoser/prevail-rules/domain';
import { BoardComponent } from '@interface/board';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

export function HomeTutorial(props: {
  hasGameState: Accessor<boolean>;
  board: Accessor<Board | undefined>;
  cells: Accessor<Readonly<Partial<Record<string, BoardCellView>>>>;
  onStartTutorial: () => void;
  starting: Accessor<boolean>;
}): JSX.Element {
  return (
    <section
      class="texture-limestone texture-pale flex flex-col gap-6 border-t border-ink/10 bg-paper-deep px-[clamp(2rem,5vw,4rem)] py-[clamp(2rem,5vw,4rem)] text-ink"
      aria-labelledby="home-tutorial-heading"
    >
      <div class="flex max-w-160 flex-col gap-3">
        <h2
          id="home-tutorial-heading"
          class="m-0 font-display text-[clamp(1.4rem,2.8vw,1.85rem)] tracking-wide"
        >
          Local tutorial mode
        </h2>
        <p class="m-0 font-body text-[1.05rem] leading-normal text-ink-muted">
          Runs the rules engine in this browser with the built-in tutorial game
          mode. Not a guided lesson, and not a server match.
        </p>
        <div>
          <button
            type="button"
            class="inline-flex min-h-10 cursor-pointer items-center justify-center rounded-sm border border-ink/10 bg-paper px-4 py-2 font-display text-xs tracking-widest text-ink uppercase transition hover:border-ink/30 disabled:cursor-not-allowed disabled:opacity-55"
            disabled={props.starting()}
            onClick={() => {
              props.onStartTutorial();
            }}
          >
            {props.starting() ? 'Starting…' : 'Start tutorial mode'}
          </button>
        </div>
      </div>
      <Show when={props.hasGameState()}>
        <div class="@container-size mx-auto flex h-[min(70vh,36rem)] w-full max-w-3xl animate-rise flex-col justify-center motion-reduce:animate-none">
          <BoardComponent board={props.board} cells={props.cells} />
        </div>
      </Show>
    </section>
  );
}
