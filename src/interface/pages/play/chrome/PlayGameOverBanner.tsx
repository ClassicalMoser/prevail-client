import { gameOutcomeDetail, gameOutcomeHeadline } from '@application';
import type { GameOutcome } from '@application';
import { Show } from 'solid-js';
import type { Accessor, JSX } from 'solid-js';

/** Endgame banner. Names the winning side. It does not say victory or defeat. */
export function PlayGameOverBanner(props: {
  outcome: Accessor<GameOutcome>;
}): JSX.Element {
  const headline = (): string | undefined =>
    gameOutcomeHeadline(props.outcome());
  const detail = (): string | undefined => gameOutcomeDetail(props.outcome());

  return (
    <Show when={headline()}>
      {(title) => (
        <output class="raised ground-light texture-leather-30 flex flex-col gap-1 rounded-md bg-leather px-3 py-3">
          <p class="font-display text-lg tracking-wide text-side-black">
            {title()}
          </p>
          <Show when={detail()}>
            {(body) => <p class="text-muted-foreground text-xs">{body()}</p>}
          </Show>
        </output>
      )}
    </Show>
  );
}
