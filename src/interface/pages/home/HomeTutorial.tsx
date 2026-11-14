import type { BoardCellView } from '@application';
import type { Board } from '@classicalmoser/prevail-rules/domain';
import { BoardComponent } from '@interface/board';
import { Button } from '@interface/components';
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
      class="container mx-auto flex flex-col gap-6 px-[clamp(1rem,5vw,4rem)] py-[clamp(2rem,5vw,4rem)]"
      aria-labelledby="home-tutorial-heading"
    >
      <div class="record flex max-w-160 flex-col gap-3 rounded-sm p-6">
        <h2
          id="home-tutorial-heading"
          class="m-0 font-display text-[clamp(1.4rem,2.8vw,1.85rem)] tracking-wide text-minium"
        >
          Local tutorial mode
        </h2>
        <p class="m-0 font-body text-[1.05rem] leading-normal text-muted-foreground">
          Runs the rules engine in this browser with the built-in tutorial game
          mode. Not a guided lesson, and not a server match.
        </p>
        <div>
          <Button
            type="button"
            variant="silver"
            disabled={props.starting()}
            onClick={() => {
              props.onStartTutorial();
            }}
          >
            {props.starting() ? 'Starting…' : 'Start tutorial mode'}
          </Button>
        </div>
      </div>
      <Show when={props.hasGameState()}>
        <div class="raised texture-wood-15 mx-auto w-full max-w-3xl animate-rise rounded-md bg-wood p-4 motion-reduce:animate-none">
          <div class="@container-size flex h-[min(70vh,36rem)] w-full flex-col justify-center">
            <BoardComponent board={props.board} cells={props.cells} />
          </div>
        </div>
      </Show>
    </section>
  );
}
